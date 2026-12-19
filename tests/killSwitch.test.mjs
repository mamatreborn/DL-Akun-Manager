// Unit test 🛡️ Wajib VPN/Proxy (kill switch) (v0.7.8).
// Jalankan: node tests/killSwitch.test.mjs
// (Node >= 22.6 mengimpor .ts langsung lewat type stripping.)
import assert from "node:assert/strict";
import {
  killSwitchActionBlockReason,
  killSwitchAppNetworkBlockReason,
  killSwitchBlockReason,
  killSwitchCloseKeys,
  killSwitchDraftBlockReason,
  killSwitchRemoteUrlBlocked,
} from "../src/connectionMode.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

const direct = { connectionMode: "direct" };
const proxyOk = { connectionMode: "proxy", proxyUrl: "http://127.0.0.1:7890" };
const poolOk = { connectionMode: "pool", proxyPoolId: "p1" };
const wgOk = { connectionMode: "wireguard", wireguardConfig: "[Interface]" };

check("sakelar mati: semua akun jalan, termasuk Langsung dan tanpa config", () => {
  assert.equal(killSwitchBlockReason(direct, false), null);
  assert.equal(killSwitchBlockReason({}, false), null);
  assert.equal(killSwitchBlockReason({ connectionMode: "proxy" }, false), null);
  assert.equal(killSwitchBlockReason(poolOk, false, { poolExists: false }), null);
  assert.equal(killSwitchDraftBlockReason("direct", {}, false), null);
});

check("sakelar aktif + Langsung: terblokir dengan alasan jelas", () => {
  assert.match(killSwitchBlockReason(direct, true), /mode Langsung/);
  assert.match(killSwitchBlockReason(direct, true), /Wajib VPN\/Proxy aktif/);
  // Data lama tanpa field mode dan tanpa config = Langsung turunan.
  assert.match(killSwitchBlockReason({}, true), /mode Langsung/);
  // Config mode lain tersimpan tidak menyelamatkan mode Langsung.
  assert.match(
    killSwitchBlockReason(
      { connectionMode: "direct", wireguardConfig: "[Interface]", proxyUrl: "http://x" },
      true
    ),
    /mode Langsung/
  );
});

check("sakelar aktif + Proxy/Pool/WireGuard berconfig: jalan", () => {
  assert.equal(killSwitchBlockReason(proxyOk, true), null);
  assert.equal(killSwitchBlockReason(poolOk, true, { poolExists: true }), null);
  assert.equal(killSwitchBlockReason(poolOk, true), null);
  assert.equal(killSwitchBlockReason(wgOk, true), null);
  // Data lama: mode turunan dari config yang ada.
  assert.equal(killSwitchBlockReason({ proxyUrl: "http://x" }, true), null);
  assert.equal(killSwitchBlockReason({ proxyPoolId: "p1" }, true, { poolExists: true }), null);
  assert.equal(killSwitchBlockReason({ wireguardConfig: "[Interface]" }, true), null);
});

check("sakelar aktif + mode tanpa config: fail-closed terblokir, tidak jatuh ke Langsung", () => {
  assert.match(
    killSwitchBlockReason({ connectionMode: "proxy", proxyUrl: "  " }, true),
    /alamat proxy kosong/
  );
  assert.match(
    killSwitchBlockReason({ connectionMode: "proxy", proxyUrl: null }, true),
    /tidak jatuh ke Langsung/
  );
  assert.match(
    killSwitchBlockReason({ connectionMode: "pool", proxyPoolId: "" }, true),
    /belum ada pool/
  );
  assert.match(
    killSwitchBlockReason(poolOk, true, { poolExists: false }),
    /pool akun ini sudah tidak ada/
  );
  assert.match(
    killSwitchBlockReason({ connectionMode: "wireguard", wireguardConfig: null }, true),
    /config \.conf kosong/
  );
  // Config mode lain tidak menambal mode terpilih yang kosong.
  assert.match(
    killSwitchBlockReason(
      { connectionMode: "proxy", proxyUrl: "", wireguardConfig: "[Interface]" },
      true
    ),
    /alamat proxy kosong/
  );
});

check("draft simpan: Langsung ditolak saat aktif, mode lain wajib config", () => {
  assert.match(killSwitchDraftBlockReason("direct", {}, true), /mode Langsung tidak bisa/);
  assert.match(
    killSwitchDraftBlockReason("proxy", { proxyDraft: "" }, true),
    /alamat proxy masih kosong/
  );
  assert.equal(
    killSwitchDraftBlockReason("proxy", { proxyDraft: "http://127.0.0.1:7890" }, true),
    null
  );
  assert.match(
    killSwitchDraftBlockReason("pool", { proxyPoolIdDraft: "" }, true),
    /belum ada pool/
  );
  assert.equal(killSwitchDraftBlockReason("pool", { proxyPoolIdDraft: "p1" }, true), null);
  assert.match(
    killSwitchDraftBlockReason("wireguard", { wireguardDraft: "" }, true),
    /config \.conf masih kosong/
  );
  assert.equal(
    killSwitchDraftBlockReason("wireguard", { wireguardDraft: "", hasStoredWireguard: true }, true),
    null
  );
});

// v0.7.15: WebView yang sudah terbuka ikut ditutup, cek kesehatan/IP
// ikut ditolak, dan jaringan aplikasi tanpa jalur aman ikut ditolak.
const accDirect = { providerId: "muse", uuid: "u-direct", connectionMode: "direct" };
const accProxy = { providerId: "muse", uuid: "u-proxy", connectionMode: "proxy", proxyUrl: "http://127.0.0.1:7890" };
const accWg = { providerId: "hark", uuid: "u-wg", connectionMode: "wireguard", wireguardConfig: "[Interface]" };
const openKeys = [
  { providerId: "muse", uuid: "u-direct" },
  { providerId: "muse", uuid: "u-proxy" },
  { providerId: "hark", uuid: "u-wg" },
];
const ALL_ACTIONS = ["open-webview", "group-send", "direct-chat", "health-check", "ip-probe", "rotate-ip", "login"];

check("sakelar dinyalakan saat WebView terbuka: hanya akun terblokir yang ditutup", () => {
  assert.deepEqual(
    killSwitchCloseKeys([accDirect, accProxy, accWg], openKeys, true),
    [{ providerId: "muse", uuid: "u-direct" }]
  );
  assert.deepEqual(killSwitchCloseKeys([accDirect], [], true), []);
});

check("mematikan sakelar membuka kembali: tidak ada yang ditutup/ditolak", () => {
  assert.deepEqual(killSwitchCloseKeys([accDirect, accProxy], openKeys, false), []);
  for (const action of ALL_ACTIONS) {
    assert.equal(killSwitchActionBlockReason(action, accDirect, false), null);
  }
  assert.equal(killSwitchAppNetworkBlockReason(false), null);
  assert.equal(killSwitchRemoteUrlBlocked("https://example.com/a.png", false), false);
});

check("akun terblokir: buka/grup/chat protokol/cek kesehatan/IP/ganti IP/login semua ditolak", () => {
  for (const action of ALL_ACTIONS) {
    assert.match(killSwitchActionBlockReason(action, accDirect, true), /mode Langsung/, action);
  }
});

check("akun jalur valid tidak terpengaruh sakelar aktif", () => {
  for (const action of ALL_ACTIONS) {
    assert.equal(killSwitchActionBlockReason(action, accProxy, true), null, action);
    assert.equal(killSwitchActionBlockReason(action, accWg, true), null, action);
  }
  assert.deepEqual(killSwitchCloseKeys([accProxy, accWg], openKeys, true), []);
});

check("ganti mode ke Langsung/tidak valid saat sakelar aktif: WebView-nya ditutup", () => {
  assert.deepEqual(killSwitchCloseKeys([accProxy], openKeys, true), []);
  assert.deepEqual(
    killSwitchCloseKeys([{ ...accProxy, connectionMode: "direct" }], openKeys, true),
    [{ providerId: "muse", uuid: "u-proxy" }]
  );
  assert.deepEqual(
    killSwitchCloseKeys([{ ...accProxy, proxyUrl: "" }], openKeys, true),
    [{ providerId: "muse", uuid: "u-proxy" }]
  );
  const poolAcc = { providerId: "muse", uuid: "u-pool", connectionMode: "pool", proxyPoolId: "p1" };
  assert.deepEqual(
    killSwitchCloseKeys([poolAcc], [{ providerId: "muse", uuid: "u-pool" }], true, () => false),
    [{ providerId: "muse", uuid: "u-pool" }]
  );
  assert.deepEqual(
    killSwitchCloseKeys([poolAcc], [{ providerId: "muse", uuid: "u-pool" }], true, () => true),
    []
  );
});

check("jaringan aplikasi tanpa jalur aman + URL jarak jauh ditolak saat aktif", () => {
  assert.match(killSwitchAppNetworkBlockReason(true), /tidak ada jalur Proxy\/WireGuard/);
  assert.equal(killSwitchRemoteUrlBlocked("https://example.com/a.png", true), true);
  assert.equal(killSwitchRemoteUrlBlocked("http://example.com/a.png", true), true);
  assert.equal(killSwitchRemoteUrlBlocked("blob:local", true), false);
  assert.equal(killSwitchRemoteUrlBlocked("data:image/png;base64,x", true), false);
  assert.equal(killSwitchRemoteUrlBlocked("/logos/app-logo.png", true), false);
  assert.equal(killSwitchRemoteUrlBlocked(null, true), false);
});

// Pengaturan/backup/galeri/pencarian lokal/hapus akun tidak melewati
// gerbang ini sama sekali: helper di atas hanya dipanggil dari titik
// jaringan di main.ts, dan sakelarnya sendiri selalu bisa dimatikan lagi
// dari Saya. Cek kesehatan/IP sejak 0.7.15 BUKAN lagi jalur lokal untuk
// akun terblokir (lihat tes aksi di atas).

console.log(`\n${passed} tes lolos`);
