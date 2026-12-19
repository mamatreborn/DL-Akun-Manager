// Unit test status sesi + keterlihatan akun (v0.7.12).
// Jalankan: node tests/sessionStatus.test.mjs
import assert from "node:assert/strict";
import {
  accountNeedsRelogin,
  dlAccountVisibleInList,
  accountVisibleWithLabelFilter,
  normalizeHealthSessionState,
  healthSessionTone,
} from "../src/sessionStatus.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check("perlu login ulang: logged_out atau cek expired", () => {
  assert.equal(accountNeedsRelogin("logged_out"), true);
  assert.equal(accountNeedsRelogin("authenticated", "expired"), true);
  assert.equal(accountNeedsRelogin("authenticated", "alive"), false);
  // Web hidup + protokol kedaluwarsa BUKAN perlu login ulang penuh.
  assert.equal(
    accountNeedsRelogin("authenticated", "web_alive_protocol_expired"),
    false
  );
  assert.equal(accountNeedsRelogin("unknown"), false);
  assert.equal(accountNeedsRelogin(null), false);
});

check("akun kedaluwarsa tidak hilang di filter apa pun (akar bug video)", () => {
  // Skenario video: filter tersimpan "Bisa Dipakai" (ready), akun jadi
  // offline setelah cek kesehatan -> dulu hilang, sekarang tetap tampil.
  for (const filter of ["all", "ready", "low", "login"]) {
    assert.equal(
      dlAccountVisibleInList(filter, "offline", true),
      true,
      `filter ${filter}`
    );
  }
});

check("filter tetap berarti untuk akun yang tidak kedaluwarsa", () => {
  assert.equal(dlAccountVisibleInList("all", "offline", false), true);
  assert.equal(dlAccountVisibleInList("ready", "online", false), true);
  assert.equal(dlAccountVisibleInList("ready", "low", false), false);
  assert.equal(dlAccountVisibleInList("ready", "unknown", false), false);
  assert.equal(dlAccountVisibleInList("low", "limited", false), true);
  assert.equal(dlAccountVisibleInList("low", "low", false), true);
  assert.equal(dlAccountVisibleInList("low", "online", false), false);
  assert.equal(dlAccountVisibleInList("login", "offline", false), true);
  assert.equal(dlAccountVisibleInList("login", "online", false), false);
});

check("setelah cek kesehatan expired akun tetap di daftar Kontak/Pesan", () => {
  // Simulasi urutan video: login (online) -> cek kesehatan -> expired.
  const before = dlAccountVisibleInList(
    "ready",
    "online",
    accountNeedsRelogin("authenticated", "alive")
  );
  const after = dlAccountVisibleInList(
    "ready",
    "offline",
    accountNeedsRelogin("logged_out", "expired")
  );
  assert.equal(before, true);
  assert.equal(after, true);
});

check("filter label tidak menyembunyikan akun kedaluwarsa", () => {
  assert.equal(accountVisibleWithLabelFilter("utama", "render", true), true);
  assert.equal(accountVisibleWithLabelFilter("utama", "render", false), false);
  assert.equal(accountVisibleWithLabelFilter("utama", "Utama", false), true);
  assert.equal(accountVisibleWithLabelFilter("", null, false), true);
});

check("normalisasi sessionState + nada kesehatan", () => {
  assert.equal(normalizeHealthSessionState("alive"), "alive");
  assert.equal(normalizeHealthSessionState("expired"), "expired");
  assert.equal(
    normalizeHealthSessionState("web_alive_protocol_expired"),
    "web_alive_protocol_expired"
  );
  assert.equal(normalizeHealthSessionState("aneh"), "unknown");
  assert.equal(normalizeHealthSessionState(undefined), "unknown");
  assert.equal(healthSessionTone("expired"), "bad");
  assert.equal(healthSessionTone("web_alive_protocol_expired"), "warn");
  assert.equal(healthSessionTone("unknown"), "warn");
  assert.equal(healthSessionTone("alive"), "ok");
});

console.log(`\n${passed} tes lolos`);
