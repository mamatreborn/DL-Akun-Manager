// Unit test 🛡️ Wajib VPN/Proxy (kill switch) (v0.7.8).
// Jalankan: node tests/killSwitch.test.mjs
// (Node >= 22.6 mengimpor .ts langsung lewat type stripping.)
import assert from "node:assert/strict";
import {
  killSwitchBlockReason,
  killSwitchDraftBlockReason,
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

// Pengaturan/backup/galeri/pencarian lokal/cek kesehatan tidak melewati
// gerbang ini sama sekali: killSwitchBlockReason hanya dipanggil dari
// titik login/chat/grup/terjadwal/Kontrol Desktop di main.ts, dan
// sakelarnya sendiri selalu bisa dimatikan lagi dari Saya (tidak ada
// alasan blokir untuk membuka pengaturan). Tes logika di atas membuktikan
// sakelar mati = tidak ada blokir; ketiadaan gerbang di jalur lokal
// dibuktikan dari kode (grep killSwitch di main.ts).

console.log(`\n${passed} tes lolos`);
