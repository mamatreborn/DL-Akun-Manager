// Tes regresi crash v0.7.19 -> perbaikan v0.7.20-ID.
// Gejala di HP Vivi: sesudah impor .dlam berhasil muncul toast
// "Uncaught RangeError: Maximum call stack size exceeded", lalu buka
// aplikasi blank putih total. Akar: accountDisplayName() di main.ts
// memakai dirinya sendiri sebagai fallback nama
// (resolveDisplayName(acc.displayName, accountDisplayName(acc))) —
// argumen fallback dievaluasi duluan, jadi rekursi tak berujung untuk
// SETIAP akun, ada/tidak ada nama custom. Render daftar akun gagal
// sebelum innerHTML diganti -> layar kosong.
// Jalankan: node tests/importCrash.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  normalizeProfileFields,
  resolveAccountProfileName,
} from "../src/profileTheme.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

// Fixture sintetis meniru snapshot sesudah impor .dlam: akun berprofil
// custom lengkap, akun backup lama tanpa field profil, alias bawaan
// provider, dan entri kosong.
const importedAccounts = [
  {
    alias: "vivi@mail.com",
    displayName: "Ruang Render",
    profileColor: "#7c3aed",
    profileAvatar: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
  },
  { alias: "mamat@mail.com" }, // backup lama: tanpa displayName/warna/foto
  { alias: "已登录账号", displayName: "" },
  { alias: "tanpa-nama@mail.com", displayName: "   ", profileColor: "bukan-warna" },
  null,
  undefined,
];

check("nama tampilan akun hasil impor: custom menang, lama = alias, tanpa RangeError", () => {
  const names = importedAccounts.map((acc) =>
    resolveAccountProfileName(acc, acc?.alias === "已登录账号" ? "Akun yang sudah masuk" : acc?.alias)
  );
  assert.deepEqual(names, [
    "Ruang Render",
    "mamat@mail.com",
    "Akun yang sudah masuk",
    "tanpa-nama@mail.com",
    "",
    "",
  ]);
});

check("render daftar besar hasil impor tidak meledak dan cepat", () => {
  const many = Array.from({ length: 5000 }, (_, i) => ({
    alias: `akun${i}@mail.com`,
    displayName: i % 3 === 0 ? `Agent ${i}` : undefined,
    profileColor: i % 5 === 0 ? "#0064e0" : undefined,
    profileAvatar: i % 7 === 0 ? "data:image/jpeg;base64,/9j/4AAQ" : undefined,
  }));
  const started = performance.now();
  const names = many.map((acc) => {
    const profile = normalizeProfileFields(acc);
    return resolveAccountProfileName({ ...acc, ...profile }, acc.alias);
  });
  const elapsedMs = performance.now() - started;
  assert.equal(names.length, 5000);
  assert.equal(names[0], "Agent 0");
  assert.equal(names[1], "akun1@mail.com");
  assert.ok(elapsedMs < 1000, `5000 akun butuh ${elapsedMs.toFixed(1)}ms`);
});

const mainTs = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");

check("accountDisplayName di main.ts tidak memanggil dirinya sendiri", () => {
  const match = mainTs.match(/function accountDisplayName\([\s\S]*?\n\}/);
  assert.ok(match, "accountDisplayName ditemukan");
  const body = match[0].slice(match[0].indexOf("{")).replace(/\/\/.*$/gm, "");
  assert.ok(!/\baccountDisplayName\s*\(/.test(body), "tidak ada panggilan diri sendiri");
  assert.match(body, /resolveAccountProfileName\(/);
});

check("tidak ada fungsi top-level lain yang memanggil dirinya tanpa syarat jelas", () => {
  // Pindai deklarasi fungsi top-level; yang memanggil dirinya harus
  // nol (rekursi sah di codebase ini tidak ada di level ini).
  const offenders = [];
  for (const m of mainTs.matchAll(/\n(?:async )?function (\w+)\s*\(/g)) {
    const name = m[1];
    const open = mainTs.indexOf("{", m.index);
    let depth = 0;
    let end = open;
    for (; end < mainTs.length; end += 1) {
      if (mainTs[end] === "{") depth += 1;
      else if (mainTs[end] === "}") {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    const body = mainTs.slice(open, end).replace(/\/\/.*$/gm, "");
    if (new RegExp(`\\b${name}\\s*\\(`).test(body)) offenders.push(name);
  }
  assert.deepEqual(offenders, []);
});

check("pengaman render + pesan ramah: tidak blank, tidak ada toast Uncaught mentah", () => {
  assert.match(mainTs, /function render\(\): void \{\s*try \{\s*renderInner\(\);/);
  assert.match(mainTs, /renderFatalFallback/);
  assert.match(mainTs, /data-render-fallback/);
  // Handler error global tidak lagi menaruh pesan mentah ke notice.
  assert.ok(!/notice: ev\.message/.test(mainTs));
  assert.ok(!/notice: msg/.test(mainTs));
  assert.match(mainTs, /Terjadi kesalahan di aplikasi\. Coba lagi/);
  // Bootstrap yang gagal menampilkan layar pemulihan, bukan putih kosong.
  assert.match(mainTs, /void bootstrap\(\)\.catch\(/);
});

check("Warna aksen hanya di Pengaturan aplikasi -> Umum, tidak di daftar Saya", () => {
  const pickerUses = [...mainTs.matchAll(/\$\{renderAccentPickerHtml\(\)\}/g)];
  assert.equal(pickerUses.length, 1, "picker aksen dirender tepat satu tempat");
  assert.ok(!/me-accent-cell/.test(mainTs), "sel aksen terbuka di Saya sudah dihapus");
  const settingsIdx = mainTs.indexOf('label: t("Umum")');
  assert.ok(settingsIdx > 0 && pickerUses[0].index > settingsIdx);
});

check("listener document pemilih templat dicabut tiap render (tidak bocor)", () => {
  assert.match(mainTs, /resetBindEventsDocumentListeners\(\)/);
  assert.match(mainTs, /\{ signal: pickerDocAbort\.signal \}/);
  // Satu-satunya addEventListener document di dalam bindEvents memakai signal.
  const bindStart = mainTs.indexOf("function bindEvents(");
  const bindEnd = mainTs.indexOf("\nasync function bootstrap", bindStart);
  const bindBody = mainTs.slice(bindStart, bindEnd > 0 ? bindEnd : undefined);
  const docListeners = [...bindBody.matchAll(/document\.addEventListener\(/g)];
  assert.equal(docListeners.length, 1);
});

console.log(`\n${passed} tes importCrash lolos`);
