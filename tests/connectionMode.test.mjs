// Unit test Mode koneksi per akun (v0.7.7).
// Jalankan: node tests/connectionMode.test.mjs
// (Node >= 22.6 mengimpor .ts langsung lewat type stripping.)
import assert from "node:assert/strict";
import {
  normalizeConnectionMode,
  legacyConnectionMode,
  effectiveConnectionMode,
  connectionModeLabel,
  connectionModeRouteShort,
  validateConnectionModeDraft,
} from "../src/connectionMode.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check("normalize: nilai sah diterima, aneh/kosong jadi null", () => {
  assert.equal(normalizeConnectionMode("direct"), "direct");
  assert.equal(normalizeConnectionMode(" Proxy "), "proxy");
  assert.equal(normalizeConnectionMode("POOL"), "pool");
  assert.equal(normalizeConnectionMode("wireguard"), "wireguard");
  assert.equal(normalizeConnectionMode("vpn"), null);
  assert.equal(normalizeConnectionMode(""), null);
  assert.equal(normalizeConnectionMode(null), null);
  assert.equal(normalizeConnectionMode(undefined), null);
});

check("data lama tanpa field mode: WireGuard > pool > proxy > langsung", () => {
  assert.equal(
    legacyConnectionMode({ wireguardConfig: "[Interface]", proxyPoolId: "p1", proxyUrl: "http://x" }),
    "wireguard"
  );
  assert.equal(legacyConnectionMode({ proxyPoolId: "p1", proxyUrl: "http://x" }), "pool");
  assert.equal(legacyConnectionMode({ proxyUrl: "http://x" }), "proxy");
  assert.equal(legacyConnectionMode({}), "direct");
  assert.equal(legacyConnectionMode({ wireguardConfig: "  ", proxyPoolId: "", proxyUrl: null }), "direct");
});

check("mode eksplisit mengalahkan config mode lain yang tersimpan", () => {
  // Config WireGuard + pool + proxy semua tersimpan, tapi mode Langsung
  // yang dipakai; config lain hanya tersimpan, tidak dipakai.
  const acc = {
    wireguardConfig: "[Interface]",
    proxyPoolId: "p1",
    proxyUrl: "http://127.0.0.1:7890",
  };
  assert.equal(effectiveConnectionMode({ ...acc, connectionMode: "direct" }), "direct");
  assert.equal(effectiveConnectionMode({ ...acc, connectionMode: "proxy" }), "proxy");
  assert.equal(effectiveConnectionMode({ ...acc, connectionMode: "pool" }), "pool");
  assert.equal(effectiveConnectionMode({ ...acc, connectionMode: "wireguard" }), "wireguard");
});

check("mode eksplisit tidak sah/kosong jatuh ke turunan data lama", () => {
  assert.equal(effectiveConnectionMode({ connectionMode: "vpn", proxyUrl: "http://x" }), "proxy");
  assert.equal(effectiveConnectionMode({ connectionMode: null, proxyPoolId: "p1" }), "pool");
  assert.equal(effectiveConnectionMode({ connectionMode: "" }), "direct");
});

check("label pemilih/chip dan nama jalur singkat", () => {
  assert.equal(connectionModeLabel("direct"), "🌐 Langsung");
  assert.equal(connectionModeLabel("proxy"), "🧦 Proxy");
  assert.equal(connectionModeLabel("pool"), "🔀 Proxy Pool");
  assert.equal(connectionModeLabel("wireguard"), "🛡️ WireGuard (VPN)");
  assert.equal(connectionModeRouteShort("direct"), "Langsung");
  assert.equal(connectionModeRouteShort("proxy"), "Proxy");
  assert.equal(connectionModeRouteShort("pool"), "Pool");
  assert.equal(connectionModeRouteShort("wireguard"), "WireGuard");
});

check("validasi draft: mode terpilih wajib punya pengaturannya", () => {
  assert.equal(validateConnectionModeDraft("direct", {}), null);
  assert.match(validateConnectionModeDraft("proxy", { proxyDraft: " " }), /alamat proxy masih kosong/);
  assert.equal(validateConnectionModeDraft("proxy", { proxyDraft: "http://127.0.0.1:7890" }), null);
  assert.match(validateConnectionModeDraft("pool", { proxyPoolIdDraft: "" }), /belum ada pool/);
  assert.equal(validateConnectionModeDraft("pool", { proxyPoolIdDraft: "p1" }), null);
  assert.match(validateConnectionModeDraft("wireguard", { wireguardDraft: "" }), /config \.conf masih kosong/);
  assert.equal(validateConnectionModeDraft("wireguard", { wireguardDraft: "[Interface]" }), null);
  // Mode edit: config sudah tersimpan, textarea boleh tidak berubah.
  assert.equal(
    validateConnectionModeDraft("wireguard", { wireguardDraft: "", hasStoredWireguard: true }),
    null
  );
});

console.log(`\n${passed} tes lolos`);
