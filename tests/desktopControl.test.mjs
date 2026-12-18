// Unit test parsing aksi Kontrol Desktop.
// Jalankan: node tests/desktopControl.test.mjs
// (Node >= 22.6 mengimpor .ts langsung lewat type stripping.)
import assert from "node:assert/strict";
import {
  parseDesktopAction,
  validateDesktopAction,
  isAllowedDesktopKey,
  toRustDesktopAction,
} from "../src/desktopControl.ts";

const W = 1280;
const H = 800;
let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check("klik valid polos", () => {
  const r = parseDesktopAction('{"aksi":"klik","x":500,"y":300}', W, H);
  assert.equal(r.ok, true);
  assert.deepEqual(r.action, { aksi: "klik", x: 500, y: 300 });
});

check("aksi di dalam blok markdown json + teks lain", () => {
  const r = parseDesktopAction(
    'Baik, saya klik tombolnya.\n```json\n{"aksi":"klik_dobel","x":10,"y":20}\n```\nSemoga berhasil.',
    W,
    H
  );
  assert.equal(r.ok, true);
  assert.deepEqual(r.action, { aksi: "klik_dobel", x: 10, y: 20 });
});

check("aksi di tengah teks biasa", () => {
  const r = parseDesktopAction('Lanjut: {"aksi":"ketik","teks":"halo {dunia}"} ya', W, H);
  assert.equal(r.ok, true);
  assert.deepEqual(r.action, { aksi: "ketik", teks: "halo {dunia}" });
});

check("screenshot, gerak, klik_kanan, gulir, tombol, selesai valid", () => {
  assert.equal(parseDesktopAction('{"aksi":"screenshot"}', W, H).ok, true);
  assert.equal(parseDesktopAction('{"aksi":"gerak","x":0,"y":799}', W, H).ok, true);
  assert.equal(parseDesktopAction('{"aksi":"klik_kanan","x":1279,"y":0}', W, H).ok, true);
  assert.deepEqual(parseDesktopAction('{"aksi":"gulir","arah":"bawah","jumlah":3}', W, H).action, {
    aksi: "gulir",
    arah: "bawah",
    jumlah: 3,
  });
  assert.equal(parseDesktopAction('{"aksi":"tombol","tombol":"Enter"}', W, H).ok, true);
  assert.equal(parseDesktopAction('{"aksi":"tombol","tombol":"ctrl+c"}', W, H).ok, true);
  assert.deepEqual(
    parseDesktopAction('{"aksi":"selesai","ringkasan":"beres"}', W, H).action,
    { aksi: "selesai", ringkasan: "beres" }
  );
});

check("teks biasa bukan aksi (found=false)", () => {
  const r = parseDesktopAction("Saya sudah melihat layarnya, bagus.", W, H);
  assert.equal(r.ok, false);
  assert.equal(r.found, false);
});

check("koordinat luar batas ditolak", () => {
  for (const s of [
    '{"aksi":"klik","x":1280,"y":10}',
    '{"aksi":"klik","x":10,"y":800}',
    '{"aksi":"klik","x":-1,"y":10}',
    '{"aksi":"klik","x":10.5,"y":10}',
    '{"aksi":"klik","x":"10","y":10}',
  ]) {
    const r = parseDesktopAction(s, W, H);
    assert.equal(r.ok, false, s);
    assert.equal(r.found, true, s);
  }
});

check("aksi tidak dikenal ditolak", () => {
  const r = parseDesktopAction('{"aksi":"hapus_semua"}', W, H);
  assert.equal(r.ok, false);
  assert.equal(r.found, true);
});

check("JSON rusak ditolak tapi terdeteksi percobaan aksi", () => {
  const r = parseDesktopAction('{"aksi":"klik","x":}', W, H);
  assert.equal(r.ok, false);
  assert.equal(r.found, true);
});

check("teks ketik terlalu panjang / kosong ditolak", () => {
  assert.equal(
    validateDesktopAction({ aksi: "ketik", teks: "a".repeat(2001) }, W, H).ok,
    false
  );
  assert.equal(validateDesktopAction({ aksi: "ketik", teks: "" }, W, H).ok, false);
  assert.equal(
    validateDesktopAction({ aksi: "ketik", teks: "a".repeat(2000) }, W, H).ok,
    true
  );
});

check("jumlah gulir di luar 1..20 ditolak", () => {
  assert.equal(parseDesktopAction('{"aksi":"gulir","arah":"atas","jumlah":0}', W, H).ok, false);
  assert.equal(parseDesktopAction('{"aksi":"gulir","arah":"atas","jumlah":21}', W, H).ok, false);
  assert.equal(parseDesktopAction('{"aksi":"gulir","arah":"kiri","jumlah":3}', W, H).ok, false);
});

check("tombol di luar daftar putih ditolak", () => {
  assert.equal(isAllowedDesktopKey("Enter"), true);
  assert.equal(isAllowedDesktopKey("cmd+shift+t"), true);
  assert.equal(isAllowedDesktopKey("a"), false);
  assert.equal(isAllowedDesktopKey("Power"), false);
  assert.equal(isAllowedDesktopKey("ctrl+alt+Delete"), true);
  assert.equal(parseDesktopAction('{"aksi":"tombol","tombol":"F13"}', W, H).ok, false);
});

check("pemetaan ke perintah Rust", () => {
  assert.deepEqual(toRustDesktopAction({ aksi: "klik", x: 5, y: 6 }, W, H), {
    screenshotWidth: W,
    screenshotHeight: H,
    type: "click",
    x: 5,
    y: 6,
  });
  assert.deepEqual(
    toRustDesktopAction({ aksi: "gulir", arah: "atas", jumlah: 2 }, W, H),
    { screenshotWidth: W, screenshotHeight: H, type: "scroll", direction: "up", amount: 2 }
  );
  assert.equal(toRustDesktopAction({ aksi: "screenshot" }, W, H), null);
});

console.log(`\n${passed} test lolos.`);
