// Penjaga sumber v0.7.17: grup seluler Muse/Hark selalu jalur protokol
// langsung (satu-satunya jalur di HP/tablet), error cookie spesifik
// NeedsAuth, label status tidak menyesatkan, gelembung error tidak pecah
// per suku kata. Jalankan: node tests/groupMobileProtocol.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const rust = readFileSync(new URL("../src-tauri/src/session_manager.rs", import.meta.url), "utf8");
const ts = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check("gerbang sakelar protokol/ringan hanya desktop (seluler selalu protokol)", () => {
  const gate = rust.indexOf("if !locked.store.settings.enable_protocol_transport");
  assert.ok(gate > 0);
  assert.match(rust.slice(gate - 40, gate), /#\[cfg\(desktop\)\]\s*$/);
});

check("cookie kosong Muse/Hark di seluler = NeedsAuth pesan spesifik", () => {
  assert.match(rust, /Cookie login tidak terbaca — buka akun ini di Web, pastikan sudah login, lalu kembali dan coba lagi/);
  assert.match(rust, /\|\| cfg!\(not\(desktop\)\)/);
});

check("pesan generik lama perangkat seluler sudah tidak ada", () => {
  assert.ok(!rust.includes("Perangkat seluler hanya mendukung koneksi langsung"));
});

check("akun anggota tidak ditemukan = error spesifik di seluler", () => {
  assert.match(rust, /Akun anggota grup ini tidak ditemukan/);
});

check("label error grup bukan Terblokir", () => {
  assert.ok(!ts.includes('group-status-pill err">${tHtml("Terblokir")}'));
  assert.ok(ts.includes('group-status-pill err">${tHtml("Gagal terkirim")}'));
});

check("kotak error: teks tidak dipecah, tombol membungkus, seluler bertumpuk", () => {
  assert.match(css, /\.group-auth-card > span,\s*\n\.group-error-box > span \{[^}]*word-break: normal;/s);
  assert.match(css, /\.group-error-ops \{[^}]*flex-wrap: wrap;/s);
  assert.match(css, /\.wx-mobile \.group-auth-card,[^}]*flex-direction: column;/s);
  assert.match(css, /\.group-bubble\.assistant\.has-error,[^}]*min-width: min\(300px, calc\(100vw - 92px\)\);/s);
});

console.log(`\n${passed} tes lolos`);
