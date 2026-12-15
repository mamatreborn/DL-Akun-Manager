// Bridge WireGuard userspace per akun (tanpa slot VPN Android):
// boringtun (Noise WireGuard) + smoltcp (TCP/IP userspace) + server
// SOCKS5 lokal. Aplikasi cukup memakai socks5://127.0.0.1:<port> sebagai
// proxy efektif akun, sehingga jalur protokol + WebView yang sudah ada
// otomatis melewati tunnel. Hanya TCP (CONNECT) yang diteruskan; DNS
// nama tujuan diselesaikan lewat tunnel.

use std::collections::{HashMap, VecDeque};
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr, SocketAddr};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant as StdInstant};

use base64::Engine as _;
use boringtun::noise::{Tunn, TunnResult};
use boringtun::x25519::{PublicKey, StaticSecret};
use smoltcp::iface::{Config as IfaceConfig, Interface, SocketHandle, SocketSet};
use smoltcp::phy::{Device, DeviceCapabilities, Medium, RxToken, TxToken};
use smoltcp::socket::{tcp, udp};
use smoltcp::time::Instant as SmolInstant;
use smoltcp::wire::{HardwareAddress, IpAddress, IpCidr, IpEndpoint, Ipv4Address, Ipv6Address};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream, UdpSocket};
use tokio::sync::{mpsc, oneshot};

const MAX_PACKET: usize = 65536;

// ---------------------------------------------------------------- parser

#[derive(Debug, Clone)]
pub struct WgConfig {
  pub private_key: [u8; 32],
  pub addresses: Vec<(IpAddr, u8)>,
  pub dns: Vec<IpAddr>,
  pub mtu: u16,
  pub peer_public_key: [u8; 32],
  pub preshared_key: Option<[u8; 32]>,
  pub endpoint: String,
  pub allowed_ips: Vec<String>,
  pub persistent_keepalive: Option<u16>,
}

impl WgConfig {
  pub fn summary(&self) -> (String, String) {
    let addr = self
      .addresses
      .first()
      .map(|(ip, prefix)| format!("{ip}/{prefix}"))
      .unwrap_or_default();
    (self.endpoint.clone(), addr)
  }
  fn local_ipv4(&self) -> Option<Ipv4Addr> {
    self.addresses.iter().find_map(|(ip, _)| match ip {
      IpAddr::V4(v4) => Some(*v4),
      _ => None,
    })
  }
  fn local_ipv6(&self) -> Option<Ipv6Addr> {
    self.addresses.iter().find_map(|(ip, _)| match ip {
      IpAddr::V6(v6) => Some(*v6),
      _ => None,
    })
  }
  fn dns_resolver(&self) -> IpAddr {
    self
      .dns
      .iter()
      .find(|ip| ip.is_ipv4())
      .copied()
      .unwrap_or(IpAddr::V4(Ipv4Addr::new(1, 1, 1, 1)))
  }
}

fn decode_key(value: &str, label: &str) -> Result<[u8; 32], String> {
  let bytes = base64::engine::general_purpose::STANDARD
    .decode(value.trim())
    .map_err(|_| format!("{label} bukan base64 yang valid"))?;
  if bytes.len() != 32 {
    return Err(format!("{label} harus 32 byte (hasil decode {} byte)", bytes.len()));
  }
  let mut key = [0u8; 32];
  key.copy_from_slice(&bytes);
  Ok(key)
}

pub fn parse_wireguard_config(text: &str) -> Result<WgConfig, String> {
  let mut section = String::new();
  let mut private_key: Option<[u8; 32]> = None;
  let mut addresses: Vec<(IpAddr, u8)> = Vec::new();
  let mut dns: Vec<IpAddr> = Vec::new();
  let mut mtu: u16 = 1280;
  let mut peer_public_key: Option<[u8; 32]> = None;
  let mut preshared_key: Option<[u8; 32]> = None;
  let mut endpoint: Option<String> = None;
  let mut allowed_ips: Vec<String> = Vec::new();
  let mut persistent_keepalive: Option<u16> = None;
  let mut peer_count = 0usize;

  for raw_line in text.lines() {
    let line = raw_line
      .split('#')
      .next()
      .unwrap_or("")
      .split(';')
      .next()
      .unwrap_or("")
      .trim();
    if line.is_empty() {
      continue;
    }
    if line.starts_with('[') && line.ends_with(']') {
      section = line[1..line.len() - 1].trim().to_ascii_lowercase();
      if section == "peer" {
        peer_count += 1;
      }
      continue;
    }
    let Some((key, value)) = line.split_once('=') else {
      return Err(format!("Baris config tidak dikenal: {line}"));
    };
    let key = key.trim().to_ascii_lowercase();
    let value = value.trim().to_string();
    match (section.as_str(), key.as_str()) {
      ("interface", "privatekey") => private_key = Some(decode_key(&value, "PrivateKey")?),
      ("interface", "address") => {
        for part in value.split(',') {
          let part = part.trim();
          if part.is_empty() {
            continue;
          }
          let (ip_str, prefix) = match part.split_once('/') {
            Some((ip, p)) => (
              ip.trim(),
              p.trim().parse::<u8>().map_err(|_| format!("Prefix alamat tidak valid: {part}"))?,
            ),
            None => (part, 32),
          };
          let ip: IpAddr = ip_str
            .parse()
            .map_err(|_| format!("Alamat interface tidak valid: {part}"))?;
          addresses.push((ip, prefix));
        }
      }
      ("interface", "dns") => {
        for part in value.split(',') {
          let part = part.trim();
          if let Ok(ip) = part.parse::<IpAddr>() {
            dns.push(ip);
          }
        }
      }
      ("interface", "mtu") => {
        mtu = value.parse::<u16>().map_err(|_| "MTU tidak valid".to_string())?;
      }
      ("peer", "publickey") => peer_public_key = Some(decode_key(&value, "PublicKey")?),
      ("peer", "presharedkey") => preshared_key = Some(decode_key(&value, "PresharedKey")?),
      ("peer", "endpoint") => endpoint = Some(value),
      ("peer", "allowedips") => {
        allowed_ips = value
          .split(',')
          .map(|p| p.trim().to_string())
          .filter(|p| !p.is_empty())
          .collect();
      }
      ("peer", "persistentkeepalive") => {
        persistent_keepalive = value.parse::<u16>().ok().filter(|v| *v > 0);
      }
      _ => {}
    }
  }

  if peer_count > 1 {
    return Err("Config dengan lebih dari satu [Peer] belum didukung".to_string());
  }
  let private_key = private_key.ok_or("PrivateKey tidak ditemukan di [Interface]")?;
  let peer_public_key = peer_public_key.ok_or("PublicKey tidak ditemukan di [Peer]")?;
  let endpoint = endpoint.ok_or("Endpoint tidak ditemukan di [Peer]")?;
  if addresses.is_empty() {
    return Err("Address tidak ditemukan di [Interface]".to_string());
  }
  if endpoint.rsplit(':').next().and_then(|p| p.parse::<u16>().ok()).is_none() {
    return Err(format!("Endpoint harus berbentuk host:port, diterima: {endpoint}"));
  }
  Ok(WgConfig {
    private_key,
    addresses,
    dns,
    mtu: mtu.clamp(576, 1500),
    peer_public_key,
    preshared_key,
    endpoint,
    allowed_ips,
    persistent_keepalive,
  })
}

// ---------------------------------------------------------------- device

struct WgDevice {
  rx: VecDeque<Vec<u8>>,
  tx: Vec<Vec<u8>>,
  mtu: usize,
}

struct WgRxToken(Vec<u8>);
struct WgTxToken<'a>(&'a mut Vec<Vec<u8>>);

impl RxToken for WgRxToken {
  fn consume<R, F>(self, f: F) -> R
  where
    F: FnOnce(&[u8]) -> R,
  {
    f(&self.0)
  }
}
impl TxToken for WgTxToken<'_> {
  fn consume<R, F>(self, len: usize, f: F) -> R
  where
    F: FnOnce(&mut [u8]) -> R,
  {
    let mut buf = vec![0u8; len];
    let result = f(&mut buf);
    self.0.push(buf);
    result
  }
}
impl Device for WgDevice {
  type RxToken<'a> = WgRxToken;
  type TxToken<'a> = WgTxToken<'a>;
  fn receive(&mut self, _timestamp: SmolInstant) -> Option<(Self::RxToken<'_>, Self::TxToken<'_>)> {
    let packet = self.rx.pop_front()?;
    Some((WgRxToken(packet), WgTxToken(&mut self.tx)))
  }
  fn transmit(&mut self, _timestamp: SmolInstant) -> Option<Self::TxToken<'_>> {
    Some(WgTxToken(&mut self.tx))
  }
  fn capabilities(&self) -> DeviceCapabilities {
    let mut caps = DeviceCapabilities::default();
    caps.medium = Medium::Ip;
    caps.max_transmission_unit = self.mtu;
    caps.max_burst_size = Some(64);
    caps
  }
}

// ---------------------------------------------------------------- engine

struct ConnChannels {
  to_client: mpsc::Sender<Vec<u8>>,
  from_client: mpsc::Receiver<Vec<u8>>,
  pending_out: VecDeque<Vec<u8>>,
  client_closed: bool,
}

/// Sisi klien SOCKS5 dari satu koneksi tunnel.
struct ClientConn {
  to_engine: mpsc::Sender<Vec<u8>>,
  from_engine: mpsc::Receiver<Vec<u8>>,
}

enum EngineCmd {
  Connect {
    target: SocketAddr,
    reply: oneshot::Sender<Result<ClientConn, String>>,
  },
  Resolve {
    host: String,
    reply: oneshot::Sender<Result<IpAddr, String>>,
  },
}

struct PendingDns {
  reply: oneshot::Sender<Result<IpAddr, String>>,
  deadline: StdInstant,
}

fn build_dns_query(id: u16, host: &str) -> Vec<u8> {
  let mut q = Vec::with_capacity(64);
  q.extend_from_slice(&id.to_be_bytes());
  q.extend_from_slice(&[0x01, 0x00]); // RD
  q.extend_from_slice(&[0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
  for label in host.trim_end_matches('.').split('.') {
    q.push(label.len().min(63) as u8);
    q.extend_from_slice(label.as_bytes());
  }
  q.push(0);
  q.extend_from_slice(&[0x00, 0x01, 0x00, 0x01]); // A, IN
  q
}

fn parse_dns_answer(data: &[u8], expect_id: u16) -> Option<Ipv4Addr> {
  if data.len() < 12 || u16::from_be_bytes([data[0], data[1]]) != expect_id {
    return None;
  }
  let qd = u16::from_be_bytes([data[4], data[5]]) as usize;
  let an = u16::from_be_bytes([data[6], data[7]]) as usize;
  let mut pos = 12usize;
  let skip_name = |mut p: usize| -> Option<usize> {
    loop {
      let len = *data.get(p)? as usize;
      if len == 0 {
        return Some(p + 1);
      }
      if len & 0xC0 == 0xC0 {
        return Some(p + 2);
      }
      p += 1 + len;
    }
  };
  for _ in 0..qd {
    pos = skip_name(pos)? + 4;
  }
  for _ in 0..an {
    pos = skip_name(pos)?;
    let rtype = u16::from_be_bytes([*data.get(pos)?, *data.get(pos + 1)?]);
    let rdlen = u16::from_be_bytes([*data.get(pos + 8)?, *data.get(pos + 9)?]) as usize;
    let rdata = pos + 10;
    if rtype == 1 && rdlen == 4 {
      return Some(Ipv4Addr::new(
        *data.get(rdata)?,
        *data.get(rdata + 1)?,
        *data.get(rdata + 2)?,
        *data.get(rdata + 3)?,
      ));
    }
    pos = rdata + rdlen;
  }
  None
}

async fn run_engine(
  cfg: WgConfig,
  endpoint_addr: SocketAddr,
  mut cmd_rx: mpsc::Receiver<EngineCmd>,
) {
  let udp = match UdpSocket::bind(if endpoint_addr.is_ipv6() {
    "[::]:0"
  } else {
    "0.0.0.0:0"
  })
  .await
  {
    Ok(s) => s,
    Err(e) => {
      eprintln!("[wireguard] gagal bind UDP: {e}");
      return;
    }
  };
  if let Err(e) = udp.connect(endpoint_addr).await {
    eprintln!("[wireguard] gagal connect endpoint {endpoint_addr}: {e}");
    return;
  }

  let mut tunn = match Tunn::new(
    StaticSecret::from(cfg.private_key),
    PublicKey::from(cfg.peer_public_key),
    cfg.preshared_key,
    cfg.persistent_keepalive.or(Some(25)),
    0,
    None,
  ) {
    Ok(t) => t,
    Err(e) => {
      eprintln!("[wireguard] gagal membuat tunnel: {e}");
      return;
    }
  };

  let mut device = WgDevice {
    rx: VecDeque::new(),
    tx: Vec::new(),
    mtu: cfg.mtu as usize,
  };
  let mut iface_cfg = IfaceConfig::new(HardwareAddress::Ip);
  iface_cfg.random_seed = (std::process::id() as u64) ^ 0x9e3779b97f4a7c15;
  let start = StdInstant::now();
  let now = |start: StdInstant| SmolInstant::from_millis(start.elapsed().as_millis() as i64);
  let mut iface = Interface::new(iface_cfg, &mut device, now(start));
  iface.update_ip_addrs(|addrs| {
    // Prefix /0: semua tujuan dianggap on-link di medium IP, paket
    // langsung masuk tunnel (AllowedIPs peer yang menentukan di server).
    if let Some(v4) = cfg.local_ipv4() {
      let _ = addrs.push(IpCidr::new(IpAddress::Ipv4(Ipv4Address::from(v4)), 0));
    }
    if let Some(v6) = cfg.local_ipv6() {
      let _ = addrs.push(IpCidr::new(IpAddress::Ipv6(Ipv6Address::from(v6)), 0));
    }
  });

  let mut sockets = SocketSet::new(Vec::new());
  let dns_handle = {
    let rx = udp::PacketBuffer::new(vec![udp::PacketMetadata::EMPTY; 16], vec![0u8; 4096]);
    let tx = udp::PacketBuffer::new(vec![udp::PacketMetadata::EMPTY; 16], vec![0u8; 4096]);
    let mut sock = udp::Socket::new(rx, tx);
    let _ = sock.bind(53000);
    sockets.add(sock)
  };

  let mut conns: HashMap<SocketHandle, ConnChannels> = HashMap::new();
  let mut pending_dns: HashMap<u16, PendingDns> = HashMap::new();
  let mut dns_seq: u16 = 1;
  let mut next_port: u16 = 49152;
  let mut enc_buf = vec![0u8; MAX_PACKET];
  let mut dec_buf = vec![0u8; MAX_PACKET];
  let mut udp_buf = vec![0u8; MAX_PACKET];
  let mut last_timer = StdInstant::now();

  // Mulai handshake segera.
  if let TunnResult::WriteToNetwork(packet) = tunn.encapsulate(&[], &mut enc_buf) {
    let _ = udp.send(packet).await;
  }

  loop {
    tokio::select! {
      recv = udp.recv(&mut udp_buf) => {
        match recv {
          Ok(n) => {
            let mut datagram: Option<Vec<u8>> = Some(udp_buf[..n].to_vec());
            loop {
              let input: &[u8] = datagram.as_deref().unwrap_or(&[]);
              match tunn.decapsulate(None, input, &mut dec_buf) {
                TunnResult::WriteToNetwork(packet) => {
                  let owned = packet.to_vec();
                  let _ = udp.send(&owned).await;
                }
                TunnResult::WriteToTunnelV4(packet, _) | TunnResult::WriteToTunnelV6(packet, _) => {
                  device.rx.push_back(packet.to_vec());
                }
                TunnResult::Done | TunnResult::Err(_) => break,
              }
              if datagram.is_none() { break; }
              datagram = None;
            }
          }
          Err(_) => tokio::time::sleep(Duration::from_millis(100)).await,
        }
      }
      cmd = cmd_rx.recv() => {
        match cmd {
          None => break,
          Some(EngineCmd::Connect { target, reply }) => {
            let rx_buf = tcp::SocketBuffer::new(vec![0u8; 65536]);
            let tx_buf = tcp::SocketBuffer::new(vec![0u8; 65536]);
            let mut sock = tcp::Socket::new(rx_buf, tx_buf);
            let local_port = next_port;
            next_port = if next_port >= 65535 { 49152 } else { next_port + 1 };
            let remote = IpEndpoint::new(
              match target.ip() {
                IpAddr::V4(v4) => IpAddress::Ipv4(Ipv4Address::from(v4)),
                IpAddr::V6(v6) => IpAddress::Ipv6(Ipv6Address::from(v6)),
              },
              target.port(),
            );
            match sock.connect(iface.context(), remote, local_port) {
              Ok(()) => {
                let handle = sockets.add(sock);
                let (to_client_tx, to_client_rx) = mpsc::channel::<Vec<u8>>(64);
                let (from_client_tx, from_client_rx) = mpsc::channel::<Vec<u8>>(64);
                conns.insert(handle, ConnChannels {
                  to_client: to_client_tx,
                  from_client: from_client_rx,
                  pending_out: VecDeque::new(),
                  client_closed: false,
                });
                let _ = reply.send(Ok(ClientConn {
                  to_engine: from_client_tx,
                  from_engine: to_client_rx,
                }));
              }
              Err(e) => {
                let _ = reply.send(Err(format!("Gagal membuka koneksi tunnel: {e:?}")));
              }
            }
          }
          Some(EngineCmd::Resolve { host, reply }) => {
            let id = dns_seq;
            dns_seq = dns_seq.wrapping_add(1).max(1);
            let query = build_dns_query(id, &host);
            let resolver = cfg.dns_resolver();
            let dest = IpEndpoint::new(
              match resolver {
                IpAddr::V4(v4) => IpAddress::Ipv4(Ipv4Address::from(v4)),
                IpAddr::V6(v6) => IpAddress::Ipv6(Ipv6Address::from(v6)),
              },
              53,
            );
            let sock = sockets.get_mut::<udp::Socket>(dns_handle);
            match sock.send_slice(&query, dest) {
              Ok(()) => {
                pending_dns.insert(id, PendingDns {
                  reply,
                  deadline: StdInstant::now() + Duration::from_secs(6),
                });
              }
              Err(e) => {
                let _ = reply.send(Err(format!("Gagal mengirim query DNS lewat tunnel: {e:?}")));
              }
            }
          }
        }
      }
      _ = tokio::time::sleep(Duration::from_millis(5)) => {}
    }

    if last_timer.elapsed() >= Duration::from_millis(250) {
      last_timer = StdInstant::now();
      if let TunnResult::WriteToNetwork(packet) = tunn.update_timers(&mut enc_buf) {
        let owned = packet.to_vec();
        let _ = udp.send(&owned).await;
      }
      let now_std = StdInstant::now();
      let expired: Vec<u16> = pending_dns
        .iter()
        .filter(|(_, p)| p.deadline <= now_std)
        .map(|(id, _)| *id)
        .collect();
      for id in expired {
        if let Some(p) = pending_dns.remove(&id) {
          let _ = p.reply.send(Err(
            "DNS lewat tunnel tidak menjawab (periksa config/endpoint WireGuard)".to_string(),
          ));
        }
      }
    }

    iface.poll(now(start), &mut device, &mut sockets);

    // Paket keluar dari smoltcp -> enkripsi -> UDP.
    for packet in device.tx.drain(..) {
      match tunn.encapsulate(&packet, &mut enc_buf) {
        TunnResult::WriteToNetwork(out) => {
          let owned = out.to_vec();
          let _ = udp.send(&owned).await;
        }
        _ => {}
      }
    }

    // Jawaban DNS.
    {
      let sock = sockets.get_mut::<udp::Socket>(dns_handle);
      while sock.can_recv() {
        match sock.recv_slice(&mut udp_buf) {
          Ok((n, _meta)) => {
            if n >= 2 {
              let id = u16::from_be_bytes([udp_buf[0], udp_buf[1]]);
              if let Some(p) = pending_dns.remove(&id) {
                match parse_dns_answer(&udp_buf[..n], id) {
                  Some(ip) => {
                    let _ = p.reply.send(Ok(IpAddr::V4(ip)));
                  }
                  None => {
                    let _ = p.reply.send(Err("Jawaban DNS lewat tunnel tidak berisi alamat A".to_string()));
                  }
                }
              }
            }
          }
          Err(_) => break,
        }
      }
    }

    // Pompa data koneksi TCP.
    let mut dead: Vec<SocketHandle> = Vec::new();
    for (handle, conn) in conns.iter_mut() {
      while let Ok(chunk) = conn.from_client.try_recv() {
        conn.pending_out.push_back(chunk);
      }
      if conn.from_client.is_closed() {
        conn.client_closed = true;
      }
      let sock = sockets.get_mut::<tcp::Socket>(*handle);
      while sock.can_send() {
        let Some(front) = conn.pending_out.front() else { break };
        match sock.send_slice(front) {
          Ok(sent) => {
            if sent >= front.len() {
              conn.pending_out.pop_front();
            } else {
              let rest = front[sent..].to_vec();
              conn.pending_out[0] = rest;
              break;
            }
          }
          Err(_) => break,
        }
      }
      if conn.client_closed && conn.pending_out.is_empty() && sock.may_send() {
        sock.close();
      }
      let mut buf = [0u8; 16384];
      while sock.can_recv() {
        match sock.recv_slice(&mut buf) {
          Ok(0) => break,
          Ok(n) => {
            if conn.to_client.try_send(buf[..n].to_vec()).is_err() {
              break;
            }
          }
          Err(_) => break,
        }
      }
      if !sock.may_recv() && !sock.may_send() {
        dead.push(*handle);
      }
    }
    for handle in dead {
      conns.remove(&handle);
      sockets.remove(handle);
    }
  }
}

// ---------------------------------------------------------------- SOCKS5

async fn handle_socks_client(mut stream: TcpStream, cmd_tx: mpsc::Sender<EngineCmd>) {
  let mut head = [0u8; 2];
  if stream.read_exact(&mut head).await.is_err() || head[0] != 5 {
    return;
  }
  let nmethods = head[1] as usize;
  let mut methods = vec![0u8; nmethods];
  if stream.read_exact(&mut methods).await.is_err() {
    return;
  }
  if stream.write_all(&[5, 0]).await.is_err() {
    return;
  }
  let mut req = [0u8; 4];
  if stream.read_exact(&mut req).await.is_err() || req[0] != 5 {
    return;
  }
  if req[1] != 1 {
    let _ = stream.write_all(&[5, 7, 0, 1, 0, 0, 0, 0, 0, 0]).await;
    return;
  }
  let target: SocketAddr = match req[3] {
    1 => {
      let mut b = [0u8; 6];
      if stream.read_exact(&mut b).await.is_err() {
        return;
      }
      SocketAddr::from((Ipv4Addr::new(b[0], b[1], b[2], b[3]), u16::from_be_bytes([b[4], b[5]])))
    }
    4 => {
      let mut b = [0u8; 18];
      if stream.read_exact(&mut b).await.is_err() {
        return;
      }
      let mut ip = [0u8; 16];
      ip.copy_from_slice(&b[..16]);
      SocketAddr::from((Ipv6Addr::from(ip), u16::from_be_bytes([b[16], b[17]])))
    }
    3 => {
      let mut len = [0u8; 1];
      if stream.read_exact(&mut len).await.is_err() {
        return;
      }
      let mut name = vec![0u8; len[0] as usize + 2];
      if stream.read_exact(&mut name).await.is_err() {
        return;
      }
      let port = u16::from_be_bytes([name[name.len() - 2], name[name.len() - 1]]);
      let host = String::from_utf8_lossy(&name[..name.len() - 2]).to_string();
      if let Ok(ip) = host.parse::<IpAddr>() {
        SocketAddr::new(ip, port)
      } else {
        let (reply_tx, reply_rx) = oneshot::channel();
        if cmd_tx.send(EngineCmd::Resolve { host, reply: reply_tx }).await.is_err() {
          return;
        }
        match reply_rx.await {
          Ok(Ok(ip)) => SocketAddr::new(ip, port),
          _ => {
            let _ = stream.write_all(&[5, 4, 0, 1, 0, 0, 0, 0, 0, 0]).await;
            return;
          }
        }
      }
    }
    _ => {
      let _ = stream.write_all(&[5, 8, 0, 1, 0, 0, 0, 0, 0, 0]).await;
      return;
    }
  };

  let (reply_tx, reply_rx) = oneshot::channel();
  if cmd_tx.send(EngineCmd::Connect { target, reply: reply_tx }).await.is_err() {
    return;
  }
  let mut conn = match reply_rx.await {
    Ok(Ok(c)) => c,
    _ => {
      let _ = stream.write_all(&[5, 5, 0, 1, 0, 0, 0, 0, 0, 0]).await;
      return;
    }
  };
  if stream.write_all(&[5, 0, 0, 1, 0, 0, 0, 0, 0, 0]).await.is_err() {
    return;
  }
  let (mut read_half, mut write_half) = stream.into_split();
  let to_engine = conn.to_engine.clone();
  let up = tokio::spawn(async move {
    let mut buf = [0u8; 16384];
    loop {
      match read_half.read(&mut buf).await {
        Ok(0) | Err(_) => break,
        Ok(n) => {
          if to_engine.send(buf[..n].to_vec()).await.is_err() {
            break;
          }
        }
      }
    }
  });
  while let Some(chunk) = conn.from_engine.recv().await {
    if write_half.write_all(&chunk).await.is_err() {
      break;
    }
  }
  up.abort();
}

// ---------------------------------------------------------------- publik

fn spawn_task<F>(future: F)
where
  F: std::future::Future<Output = ()> + Send + 'static,
{
  if let Ok(handle) = tokio::runtime::Handle::try_current() {
    handle.spawn(future);
  } else {
    std::thread::spawn(move || {
      if let Ok(rt) = tokio::runtime::Builder::new_current_thread()
        .enable_all()
        .build()
      {
        rt.block_on(future);
      }
    });
  }
}

/// Mulai bridge untuk satu config; kembalikan port SOCKS5 lokal.
pub fn start_wireguard_socks(config_text: &str) -> Result<u16, String> {
  let cfg = parse_wireguard_config(config_text)?;
  let endpoint = cfg.endpoint.clone();
  // Bind sinkron untuk mendapatkan port sebelum task jalan.
  let std_listener = std::net::TcpListener::bind("127.0.0.1:0")
    .map_err(|e| format!("Gagal membuka port SOCKS5 lokal: {e}"))?;
  let port = std_listener
    .local_addr()
    .map_err(|e| e.to_string())?
    .port();
  std_listener
    .set_nonblocking(true)
    .map_err(|e| e.to_string())?;

  spawn_task(async move {
    let endpoint_addr = match tokio::net::lookup_host(&endpoint).await {
      Ok(mut addrs) => match addrs.next() {
        Some(a) => a,
        None => {
          eprintln!("[wireguard] endpoint {endpoint} tidak ter-resolve");
          return;
        }
      },
      Err(e) => {
        eprintln!("[wireguard] gagal resolve endpoint {endpoint}: {e}");
        return;
      }
    };
    let (cmd_tx, cmd_rx) = mpsc::channel::<EngineCmd>(64);
    tokio::spawn(run_engine(cfg, endpoint_addr, cmd_rx));
    let listener = match TcpListener::from_std(std_listener) {
      Ok(l) => l,
      Err(e) => {
        eprintln!("[wireguard] gagal membuat listener SOCKS5: {e}");
        return;
      }
    };
    loop {
      match listener.accept().await {
        Ok((stream, _)) => {
          let tx = cmd_tx.clone();
          tokio::spawn(handle_socks_client(stream, tx));
        }
        Err(_) => tokio::time::sleep(Duration::from_millis(100)).await,
      }
    }
  });
  Ok(port)
}

static BRIDGES: OnceLock<Mutex<HashMap<String, (u64, u16)>>> = OnceLock::new();

/// Proxy efektif akun: bridge SOCKS5 lokal untuk config WireGuard akun.
/// Bridge di-cache per akun; config berubah -> bridge baru.
pub fn resolve_wireguard_socks(account_uuid: &str, config_text: &str) -> Result<url::Url, String> {
  use std::collections::hash_map::DefaultHasher;
  use std::hash::{Hash, Hasher};
  let mut hasher = DefaultHasher::new();
  config_text.hash(&mut hasher);
  let hash = hasher.finish();
  let map = BRIDGES.get_or_init(|| Mutex::new(HashMap::new()));
  let mut guard = map
    .lock()
    .map_err(|_| "Kunci bridge WireGuard bermasalah".to_string())?;
  if let Some((cached_hash, port)) = guard.get(account_uuid) {
    if *cached_hash == hash {
      return url::Url::parse(&format!("socks5://127.0.0.1:{port}"))
        .map_err(|e| e.to_string());
    }
  }
  let port = start_wireguard_socks(config_text)?;
  guard.insert(account_uuid.to_string(), (hash, port));
  url::Url::parse(&format!("socks5://127.0.0.1:{port}")).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
  use super::*;

  const SAMPLE: &str = "\
[Interface]
PrivateKey = YAnz5TF+lXXJte14tji3zlMNq+hd2rYUIgJBgB3fBmk=
Address = 10.2.0.2/32, fd00::2/128
DNS = 10.2.0.1
MTU = 1280

[Peer]
PublicKey = HIgo9xNzJMWLKASShiTqIybxZ0U3wGLiUeJ1PKf8BwQ=
PresharedKey = AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8=
Endpoint = id-jkt.example.net:51820
AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25
";

  #[test]
  fn parse_sample_config() {
    let cfg = parse_wireguard_config(SAMPLE).expect("config valid");
    assert_eq!(cfg.endpoint, "id-jkt.example.net:51820");
    assert_eq!(cfg.addresses.len(), 2);
    assert_eq!(cfg.dns.len(), 1);
    assert_eq!(cfg.mtu, 1280);
    assert_eq!(cfg.persistent_keepalive, Some(25));
    assert!(cfg.preshared_key.is_some());
    assert_eq!(cfg.summary().1, "10.2.0.2/32");
  }

  #[test]
  fn parse_rejects_missing_fields() {
    assert!(parse_wireguard_config("[Interface]\nAddress = 10.0.0.2/32\n").is_err());
    assert!(parse_wireguard_config("").is_err());
    let bad_key = SAMPLE.replace("YAnz5TF+lXXJte14tji3zlMNq+hd2rYUIgJBgB3fBmk=", "bukanbase64!!");
    assert!(parse_wireguard_config(&bad_key).is_err());
  }

  #[test]
  fn dns_query_roundtrip_parse() {
    let q = build_dns_query(0x1234, "example.com");
    assert_eq!(&q[0..2], &[0x12, 0x34]);
    // Jawaban buatan: header + question + 1 answer A 93.184.216.34
    let mut resp = vec![0x12, 0x34, 0x81, 0x80, 0x00, 0x01, 0x00, 0x01, 0, 0, 0, 0];
    resp.extend_from_slice(&q[12..]);
    resp.extend_from_slice(&[0xC0, 0x0C, 0x00, 0x01, 0x00, 0x01, 0, 0, 0x0E, 0x10, 0x00, 0x04, 93, 184, 216, 34]);
    assert_eq!(
      parse_dns_answer(&resp, 0x1234),
      Some(Ipv4Addr::new(93, 184, 216, 34))
    );
  }

  #[test]
  fn tunn_handshake_between_two_peers() {
    // Dua Tunn saling handshake + data: membuktikan jalur Noise boringtun
    // yang dipakai bridge benar-benar bisa bertukar paket terenkripsi.
    let a_priv = StaticSecret::from([7u8; 32]);
    let b_priv = StaticSecret::from([9u8; 32]);
    let a_pub = PublicKey::from(&a_priv);
    let b_pub = PublicKey::from(&b_priv);
    let mut a = Tunn::new(a_priv, b_pub, None, None, 1, None).unwrap();
    let mut b = Tunn::new(b_priv, a_pub, None, None, 2, None).unwrap();
    let mut buf = vec![0u8; 2048];
    let init = match a.encapsulate(&[], &mut buf) {
      TunnResult::WriteToNetwork(p) => p.to_vec(),
      _ => panic!("handshake init tidak dihasilkan"),
    };
    let resp = match b.decapsulate(None, &init, &mut buf) {
      TunnResult::WriteToNetwork(p) => p.to_vec(),
      _ => panic!("handshake response tidak dihasilkan"),
    };
    match a.decapsulate(None, &resp, &mut buf) {
      TunnResult::WriteToNetwork(_) | TunnResult::Done => {}
      _ => panic!("handshake tidak selesai di sisi A"),
    }
    // Paket IPv4 dummy dari A harus terdekripsi di B.
    let mut pkt = vec![0u8; 28];
    pkt[0] = 0x45;
    pkt[2] = 0;
    pkt[3] = 28;
    pkt[9] = 17;
    pkt[12..16].copy_from_slice(&[10, 0, 0, 2]);
    pkt[16..20].copy_from_slice(&[10, 0, 0, 1]);
    let enc = match a.encapsulate(&pkt, &mut buf) {
      TunnResult::WriteToNetwork(p) => p.to_vec(),
      _ => panic!("enkapsulasi data gagal"),
    };
    match b.decapsulate(None, &enc, &mut buf) {
      TunnResult::WriteToTunnelV4(p, src) => {
        assert_eq!(&p[..28], &pkt[..]);
        assert_eq!(src, Ipv4Addr::new(10, 0, 0, 2));
      }
      _ => panic!("dekapsulasi data gagal"),
    }
  }
}
