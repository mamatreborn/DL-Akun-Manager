// v0.7.12-ID: aturan murni status sesi + cookie rotasi jalur protokol.
//
// Latar (video Vivi, Windows, 2026-12-19): halaman chat Muse masih
// login, tetapi panel Detail menulis "Sesi kedaluwarsa", Segarkan
// halaman membuat ulang WebView sampai jatuh ke halaman login, dan
// setelah cek kesehatan akun hilang dari Kontak. Dua sumber status
// selama ini tidak diselaraskan:
//   - probe halaman WebView (IDENTITY_PROBE_JS) = bukti sesi web;
//   - jalur protokol (cookie header dibaca dari profil, lalu
//     /api/auth/check dsb.) = bukti sesi protokol.
// Jalur protokol yang menjawab NeedsAuth langsung menetapkan akun
// logged_out walau halaman web terbukti hidup (cookie header bisa
// basi/tidak lengkap, atau cookie sudah dirotasi server dan nilai
// lama tidak berlaku lagi), lalu notifikasi kedaluwarsa ikut muncul.
//
// Aturan keputusan (decide_session_status, fungsi murni):
//   web hidup (segar) + protokol kedaluwarsa
//     -> WebAliveProtocolExpired: akun TIDAK ditetapkan logged_out,
//        tidak ada notifikasi kedaluwarsa; UI menulis jujur
//        "Sesi web hidup — jalur protokol perlu login ulang".
//   web kedaluwarsa (probe halaman) -> Expired (halaman adalah bukti
//        terkuat untuk mode web), apa pun kata protokol.
//   web tidak diketahui + protokol kedaluwarsa -> Expired (mode
//        Obrolan ringan / tidak ada WebView: protokol satu-satunya
//        bukti).
//   salah satu hidup dan tidak ada yang kedaluwarsa -> Alive.
//   dua-duanya tidak diketahui -> Unknown.
// Bukti web yang basi (lebih tua dari WEB_EVIDENCE_FRESH_MS) dianggap
// tidak diketahui, supaya akun yang WebView-nya sudah lama ditutup
// tidak selamanya dianggap hidup.
//
// Cookie rotasi: Set-Cookie dari respons jalur protokol ditangkap
// (capture di protocol_client), disimpan di simpanan aplikasi, dan
// dipasang ke profil WebView hanya bila aman (cookie_write_decision):
// nilai yang sama tidak ditulis ulang; login manual yang lebih baru
// tidak ditimpa; dan bila cookie di WebView sudah berubah dari nilai
// yang dikirim jalur protokol (basis), WebView dianggap lebih baru
// dan tidak ditimpa (compare-and-swap). Nilai cookie tidak pernah
// masuk log/UI/notifikasi.

use crate::platform::ImportedCookieSpec;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

/// Bukti probe halaman dianggap segar selama ini. Watcher desktop
/// memprobe kira-kira tiap 6,5 detik saat WebView hidup.
pub const WEB_EVIDENCE_FRESH_MS: u64 = 45_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SessionEvidence {
  Alive,
  Expired,
  Unknown,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SessionDecision {
  Alive,
  Expired,
  WebAliveProtocolExpired,
  Unknown,
}

impl SessionDecision {
  /// Nilai session_state untuk hasil cek kesehatan / UI.
  pub fn health_state(self) -> &'static str {
    match self {
      SessionDecision::Alive => "alive",
      SessionDecision::Expired => "expired",
      SessionDecision::WebAliveProtocolExpired => "web_alive_protocol_expired",
      SessionDecision::Unknown => "unknown",
    }
  }

  /// Hanya kedaluwarsa sungguhan yang boleh memicu notifikasi
  /// "sesi kedaluwarsa" dan penetapan logged_out.
  pub fn is_truly_expired(self) -> bool {
    matches!(self, SessionDecision::Expired)
  }
}

/// Bukti web beserta waktu probe terakhirnya (ms). `alive` true =
/// probe halaman membuktikan login, false = probe membuktikan
/// halaman login/kedaluwarsa.
pub fn fresh_web_evidence(
  evidence: Option<(bool, u64)>,
  now_ms: u64,
) -> SessionEvidence {
  match evidence {
    Some((alive, at_ms)) if now_ms.saturating_sub(at_ms) <= WEB_EVIDENCE_FRESH_MS => {
      if alive {
        SessionEvidence::Alive
      } else {
        SessionEvidence::Expired
      }
    }
    _ => SessionEvidence::Unknown,
  }
}

pub fn decide_session_status(
  web: SessionEvidence,
  protocol: SessionEvidence,
) -> SessionDecision {
  use SessionEvidence as E;
  match (web, protocol) {
    (E::Alive, E::Expired) => SessionDecision::WebAliveProtocolExpired,
    (E::Expired, _) => SessionDecision::Expired,
    (E::Unknown, E::Expired) => SessionDecision::Expired,
    (E::Alive, _) | (_, E::Alive) => SessionDecision::Alive,
    (E::Unknown, E::Unknown) => SessionDecision::Unknown,
  }
}

// ---------------------------------------------------------------------
// Cookie rotasi
// ---------------------------------------------------------------------

/// Satu cookie hasil rotasi server lewat jalur protokol, siap disimpan
/// dan (bila keputusan tulis mengizinkan) dipasang ke profil WebView.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RotatedCookie {
  pub spec: ImportedCookieSpec,
  /// Kapan Set-Cookie diterima (ms).
  pub received_at_ms: u64,
  /// Hash nilai cookie yang dikirim jalur protokol saat rotasi ini
  /// diterima (basis compare-and-swap). Hash, bukan nilai, supaya
  /// simpanan tidak menggandakan cookie lama. Kosong = tidak ada
  /// cookie basis (cookie baru).
  #[serde(default)]
  pub base_value_hash: String,
}

pub fn cookie_value_hash(value: &str) -> String {
  let mut hasher = Sha256::new();
  hasher.update(value.as_bytes());
  hasher
    .finalize()
    .iter()
    .map(|b| format!("{b:02x}"))
    .collect()
}

/// Nilai satu cookie dari header Cookie ("a=1; b=2").
pub fn cookie_header_value<'a>(header: &'a str, name: &str) -> Option<&'a str> {
  header.split(';').find_map(|part| {
    let (k, v) = part.trim().split_once('=')?;
    (k.trim() == name).then_some(v.trim())
  })
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CookieWriteDecision {
  Apply,
  AlreadyCurrent,
  SkipManualNewer,
  SkipWebViewChanged,
  SkipExpired,
}

/// Keputusan memasang cookie rotasi ke profil WebView / memakai nilai
/// rotasi di header protokol berikutnya.
///
/// - `current_value`: nilai cookie yang sekarang ada di WebView /
///   header hasil baca profil (None = belum ada).
/// - `manual_login_at_ms`: waktu login manual/impor cookie terakhir
///   yang diketahui (auth_updated_at_ms akun). Login manual yang
///   lebih baru dari rotasi tidak boleh ditimpa.
/// - Cookie yang sudah kedaluwarsa menurut atributnya tidak dipasang.
pub fn cookie_write_decision(
  rotated: &RotatedCookie,
  current_value: Option<&str>,
  manual_login_at_ms: u64,
  now_ms: u64,
) -> CookieWriteDecision {
  if let Some(max_age) = rotated.spec.max_age_secs {
    if max_age <= 0 {
      return CookieWriteDecision::SkipExpired;
    }
    let expires_at_ms = rotated
      .received_at_ms
      .saturating_add((max_age as u64).saturating_mul(1000));
    if expires_at_ms <= now_ms {
      return CookieWriteDecision::SkipExpired;
    }
  }
  if manual_login_at_ms > rotated.received_at_ms {
    return CookieWriteDecision::SkipManualNewer;
  }
  match current_value {
    Some(current) if current == rotated.spec.value => {
      CookieWriteDecision::AlreadyCurrent
    }
    Some(current) => {
      // WebView masih memegang nilai basis yang dikirim protokol:
      // aman diganti nilai rotasi. Nilai lain berarti WebView sudah
      // berubah sendiri (login manual / rotasi di halaman) dan
      // dianggap lebih baru.
      if !rotated.base_value_hash.is_empty()
        && cookie_value_hash(current) == rotated.base_value_hash
      {
        CookieWriteDecision::Apply
      } else {
        CookieWriteDecision::SkipWebViewChanged
      }
    }
    None => CookieWriteDecision::Apply,
  }
}

fn days_from_civil(y: i64, m: i64, d: i64) -> i64 {
  let y = y - i64::from(m <= 2);
  let era = if y >= 0 { y } else { y - 399 } / 400;
  let yoe = y - era * 400;
  let doy = (153 * (m + if m > 2 { -3 } else { 9 }) + 2) / 5 + d - 1;
  let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
  era * 146_097 + doe - 719_468
}

/// Urai tanggal Expires format IMF-fixdate ("Wed, 21 Oct 2015
/// 07:28:00 GMT") menjadi detik Unix. Format lain tidak diterima
/// (dianggap tanpa Expires), sama seperti toleransi browser lama
/// tidak ditiru di sini.
pub fn parse_http_date_secs(raw: &str) -> Option<i64> {
  let s = raw.trim();
  let s = s.split_once(',').map(|(_, rest)| rest.trim()).unwrap_or(s);
  let mut parts = s.split_whitespace();
  let day: i64 = parts.next()?.parse().ok()?;
  let month = match parts.next()? {
    "Jan" => 1,
    "Feb" => 2,
    "Mar" => 3,
    "Apr" => 4,
    "May" => 5,
    "Jun" => 6,
    "Jul" => 7,
    "Aug" => 8,
    "Sep" => 9,
    "Oct" => 10,
    "Nov" => 11,
    "Dec" => 12,
    _ => return None,
  };
  let year: i64 = parts.next()?.parse().ok()?;
  let mut time = parts.next()?.split(':');
  let hh: i64 = time.next()?.parse().ok()?;
  let mm: i64 = time.next()?.parse().ok()?;
  let ss: i64 = time.next().and_then(|v| v.parse().ok()).unwrap_or(0);
  if !(1..=31).contains(&day)
    || !(1970..=9999).contains(&year)
    || !(0..=23).contains(&hh)
    || !(0..=59).contains(&mm)
    || !(0..=60).contains(&ss)
  {
    return None;
  }
  Some(days_from_civil(year, month, day) * 86_400 + hh * 3600 + mm * 60 + ss)
}

/// Urai satu header Set-Cookie dari respons `request_host`.
/// Domain cookie harus host permintaan itu sendiri atau domain
/// induknya; selain itu ditolak (server tidak boleh menanam cookie
/// untuk domain lain). Penghapusan (Max-Age<=0 / Expires lampau /
/// nilai kosong) menghasilkan None: rotasi tidak pernah menghapus
/// cookie login dari sini. Atribut domain/path/expires/secure/
/// httpOnly/sameSite dipertahankan sejauh terbaca.
pub fn parse_set_cookie(
  raw: &str,
  request_host: &str,
  sent_cookie_header: &str,
  now_ms: u64,
) -> Option<RotatedCookie> {
  let host = request_host.trim().trim_start_matches('.').to_ascii_lowercase();
  if host.is_empty() {
    return None;
  }
  let mut parts = raw.split(';');
  let first = parts.next()?.trim();
  let (name_raw, value_raw) = first.split_once('=')?;
  let name = name_raw.trim().to_string();
  let value = value_raw.trim().trim_matches('"').to_string();
  if name.is_empty()
    || value.is_empty()
    || !name
      .bytes()
      .all(|b| b.is_ascii_graphic() && !matches!(b, b';' | b'=' | b','))
    || value.bytes().any(|b| matches!(b, b'\r' | b'\n' | 0))
  {
    return None;
  }

  let mut domain: Option<String> = None;
  let mut path = "/".to_string();
  let mut secure = false;
  let mut http_only = false;
  let mut same_site: Option<String> = None;
  let mut max_age_secs: Option<i64> = None;
  let mut expires_secs: Option<i64> = None;

  for attr in parts {
    let a = attr.trim();
    if a.is_empty() {
      continue;
    }
    if let Some((k, v)) = a.split_once('=') {
      let key = k.trim().to_ascii_lowercase();
      let val = v.trim();
      match key.as_str() {
        "domain" => {
          let clean = val.trim_start_matches('.').to_ascii_lowercase();
          if !clean.is_empty() {
            domain = Some(if val.starts_with('.') {
              format!(".{clean}")
            } else {
              clean
            });
          }
        }
        "path" => {
          if val.starts_with('/') {
            path = val.to_string();
          }
        }
        "max-age" => {
          if let Ok(n) = val.parse::<i64>() {
            max_age_secs = Some(n);
          }
        }
        "expires" => {
          expires_secs = parse_http_date_secs(val).or(expires_secs);
        }
        "samesite" => {
          same_site = match val.to_ascii_lowercase().as_str() {
            "lax" => Some("lax".to_string()),
            "strict" => Some("strict".to_string()),
            "none" => Some("none".to_string()),
            _ => None,
          };
        }
        _ => {}
      }
    } else {
      match a.to_ascii_lowercase().as_str() {
        "secure" => secure = true,
        "httponly" => http_only = true,
        _ => {}
      }
    }
  }

  // Max-Age mengalahkan Expires (RFC 6265). Keduanya lampau = hapus.
  let now_secs = (now_ms / 1000) as i64;
  let effective_max_age = match max_age_secs {
    Some(n) => {
      if n <= 0 {
        return None;
      }
      Some(n)
    }
    None => match expires_secs {
      Some(exp) => {
        let remaining = exp - now_secs;
        if remaining <= 0 {
          return None;
        }
        Some(remaining)
      }
      None => None,
    },
  };

  let domain = domain.unwrap_or_else(|| host.clone());
  let bare_domain = domain.trim_start_matches('.');
  let domain_ok = host == bare_domain
    || host
      .strip_suffix(bare_domain)
      .is_some_and(|prefix| prefix.ends_with('.'));
  if !domain_ok {
    return None;
  }
  // __Host- wajib tanpa Domain, Path=/, Secure; __Secure- wajib Secure.
  let (domain, path, secure) = if name.starts_with("__Host-") {
    (host.clone(), "/".to_string(), true)
  } else if name.starts_with("__Secure-") {
    (domain, path, true)
  } else {
    (domain, path, secure)
  };
  let secure = secure || same_site.as_deref() == Some("none");

  let base_value_hash = cookie_header_value(sent_cookie_header, &name)
    .map(cookie_value_hash)
    .unwrap_or_default();

  Some(RotatedCookie {
    spec: ImportedCookieSpec {
      name,
      value,
      domain,
      path,
      secure,
      http_only,
      same_site,
      max_age_secs: effective_max_age,
    },
    received_at_ms: now_ms,
    base_value_hash,
  })
}

/// Gabungkan rotasi baru ke daftar tersimpan: kunci (nama, domain,
/// path) yang sama diganti hanya oleh yang lebih baru; yang
/// kedaluwarsa dibuang. Mengembalikan daftar hasil.
pub fn merge_rotated_cookies(
  existing: Vec<RotatedCookie>,
  incoming: Vec<RotatedCookie>,
  now_ms: u64,
) -> Vec<RotatedCookie> {
  let mut out: Vec<RotatedCookie> = existing
    .into_iter()
    .filter(|c| {
      cookie_write_decision(c, None, 0, now_ms) != CookieWriteDecision::SkipExpired
    })
    .collect();
  for cookie in incoming {
    if cookie_write_decision(&cookie, None, 0, now_ms)
      == CookieWriteDecision::SkipExpired
    {
      continue;
    }
    let key = (
      cookie.spec.name.clone(),
      cookie.spec.domain.clone(),
      cookie.spec.path.clone(),
    );
    if let Some(slot) = out.iter_mut().find(|c| {
      (c.spec.name.clone(), c.spec.domain.clone(), c.spec.path.clone()) == key
    }) {
      if cookie.received_at_ms >= slot.received_at_ms {
        *slot = cookie;
      }
    } else {
      out.push(cookie);
    }
  }
  out
}

/// Timpa header Cookie hasil baca profil dengan nilai rotasi yang
/// keputusannya Apply (lebih baru dan aman). Nilai lain dibiarkan.
pub fn overlay_rotated_cookies(
  header: &str,
  rotated: &[RotatedCookie],
  manual_login_at_ms: u64,
  now_ms: u64,
) -> String {
  if rotated.is_empty() {
    return header.to_string();
  }
  let mut pairs: Vec<(String, String)> = header
    .split(';')
    .filter_map(|part| {
      let (k, v) = part.trim().split_once('=')?;
      let k = k.trim();
      (!k.is_empty()).then(|| (k.to_string(), v.trim().to_string()))
    })
    .collect();
  for cookie in rotated {
    let current = pairs
      .iter()
      .find(|(k, _)| k == &cookie.spec.name)
      .map(|(_, v)| v.as_str());
    if cookie_write_decision(cookie, current, manual_login_at_ms, now_ms)
      != CookieWriteDecision::Apply
    {
      continue;
    }
    if let Some(slot) = pairs.iter_mut().find(|(k, _)| k == &cookie.spec.name) {
      slot.1 = cookie.spec.value.clone();
    } else {
      pairs.push((cookie.spec.name.clone(), cookie.spec.value.clone()));
    }
  }
  pairs
    .into_iter()
    .map(|(k, v)| format!("{k}={v}"))
    .collect::<Vec<_>>()
    .join("; ")
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn web_alive_protocol_expired_is_not_expired() {
    let d = decide_session_status(SessionEvidence::Alive, SessionEvidence::Expired);
    assert_eq!(d, SessionDecision::WebAliveProtocolExpired);
    assert!(!d.is_truly_expired());
    assert_eq!(d.health_state(), "web_alive_protocol_expired");
  }

  #[test]
  fn expired_only_when_web_expired_or_no_web_evidence() {
    assert_eq!(
      decide_session_status(SessionEvidence::Expired, SessionEvidence::Alive),
      SessionDecision::Expired
    );
    assert_eq!(
      decide_session_status(SessionEvidence::Unknown, SessionEvidence::Expired),
      SessionDecision::Expired
    );
    assert_eq!(
      decide_session_status(SessionEvidence::Alive, SessionEvidence::Alive),
      SessionDecision::Alive
    );
    assert_eq!(
      decide_session_status(SessionEvidence::Unknown, SessionEvidence::Alive),
      SessionDecision::Alive
    );
    assert_eq!(
      decide_session_status(SessionEvidence::Unknown, SessionEvidence::Unknown),
      SessionDecision::Unknown
    );
  }

  #[test]
  fn stale_web_evidence_is_unknown() {
    let now = 1_000_000;
    assert_eq!(
      fresh_web_evidence(Some((true, now - 1_000)), now),
      SessionEvidence::Alive
    );
    assert_eq!(
      fresh_web_evidence(Some((true, now - WEB_EVIDENCE_FRESH_MS - 1)), now),
      SessionEvidence::Unknown
    );
    assert_eq!(fresh_web_evidence(None, now), SessionEvidence::Unknown);
  }

  fn rotated(value: &str, received_at_ms: u64, base: &str) -> RotatedCookie {
    RotatedCookie {
      spec: ImportedCookieSpec {
        name: "session".to_string(),
        value: value.to_string(),
        domain: ".muse.ai".to_string(),
        path: "/".to_string(),
        secure: true,
        http_only: true,
        same_site: Some("lax".to_string()),
        max_age_secs: Some(3600),
      },
      received_at_ms,
      base_value_hash: if base.is_empty() {
        String::new()
      } else {
        cookie_value_hash(base)
      },
    }
  }

  #[test]
  fn cookie_write_newer_applies_older_manual_wins() {
    let now = 10_000;
    let cookie = rotated("baru", 5_000, "lama");
    // WebView masih memegang nilai basis -> pasang nilai rotasi.
    assert_eq!(
      cookie_write_decision(&cookie, Some("lama"), 1_000, now),
      CookieWriteDecision::Apply
    );
    // Login manual lebih baru dari rotasi -> jangan timpa.
    assert_eq!(
      cookie_write_decision(&cookie, Some("lama"), 6_000, now),
      CookieWriteDecision::SkipManualNewer
    );
    // WebView sudah berubah sendiri -> dianggap lebih baru.
    assert_eq!(
      cookie_write_decision(&cookie, Some("hasil-login-manual"), 1_000, now),
      CookieWriteDecision::SkipWebViewChanged
    );
    // Sudah sama -> tidak perlu tulis.
    assert_eq!(
      cookie_write_decision(&cookie, Some("baru"), 1_000, now),
      CookieWriteDecision::AlreadyCurrent
    );
    // Belum ada di WebView -> pasang.
    assert_eq!(
      cookie_write_decision(&cookie, None, 1_000, now),
      CookieWriteDecision::Apply
    );
    // Rotasi sudah kedaluwarsa menurut Max-Age -> jangan pasang.
    assert_eq!(
      cookie_write_decision(&cookie, Some("lama"), 1_000, 5_000 + 3_600_000 + 1),
      CookieWriteDecision::SkipExpired
    );
  }

  #[test]
  fn parse_set_cookie_keeps_attributes_and_rejects_foreign_domain() {
    let now_ms = 1_700_000_000_000;
    let parsed = parse_set_cookie(
      "session=abc123; Domain=.muse.ai; Path=/api; Max-Age=7200; Secure; HttpOnly; SameSite=Lax",
      "muse.ai",
      "session=lama; lain=1",
      now_ms,
    )
    .expect("cookie sah");
    assert_eq!(parsed.spec.name, "session");
    assert_eq!(parsed.spec.domain, ".muse.ai");
    assert_eq!(parsed.spec.path, "/api");
    assert_eq!(parsed.spec.max_age_secs, Some(7200));
    assert!(parsed.spec.secure && parsed.spec.http_only);
    assert_eq!(parsed.spec.same_site.as_deref(), Some("lax"));
    assert_eq!(parsed.base_value_hash, cookie_value_hash("lama"));

    // Domain asing ditolak, penghapusan tidak diteruskan.
    assert!(parse_set_cookie(
      "session=x; Domain=.evil.example; Max-Age=60",
      "muse.ai",
      "",
      now_ms
    )
    .is_none());
    assert!(parse_set_cookie(
      "session=; Max-Age=0",
      "muse.ai",
      "session=lama",
      now_ms
    )
    .is_none());
    assert!(parse_set_cookie(
      "session=x; Expires=Wed, 21 Oct 2015 07:28:00 GMT",
      "muse.ai",
      "",
      now_ms
    )
    .is_none());
    // Expires masa depan diterjemahkan jadi sisa umur.
    let future = parse_set_cookie(
      "session=x; Expires=Fri, 01 Jan 2100 00:00:00 GMT",
      "muse.ai",
      "",
      now_ms,
    )
    .expect("expires masa depan");
    assert!(future.spec.max_age_secs.is_some_and(|n| n > 0));
  }

  #[test]
  fn merge_and_overlay_only_newer_safe_values() {
    let now = 10_000;
    let merged = merge_rotated_cookies(
      vec![rotated("v1", 1_000, "lama")],
      vec![rotated("v0", 500, "lama")],
      now,
    );
    assert_eq!(merged.len(), 1);
    assert_eq!(merged[0].spec.value, "v1");
    let merged = merge_rotated_cookies(merged, vec![rotated("v2", 2_000, "v1")], now);
    assert_eq!(merged[0].spec.value, "v2");

    // Header profil masih nilai basis -> nilai rotasi dipakai.
    assert_eq!(
      overlay_rotated_cookies("session=v1; lain=1", &merged, 0, now),
      "session=v2; lain=1"
    );
    // Header profil sudah hasil login manual -> tidak ditimpa.
    assert_eq!(
      overlay_rotated_cookies("session=manual; lain=1", &merged, 0, now),
      "session=manual; lain=1"
    );
    // Login manual lebih baru dari rotasi -> tidak ditimpa.
    assert_eq!(
      overlay_rotated_cookies("session=v1", &merged, 3_000, now),
      "session=v1"
    );
  }
}
