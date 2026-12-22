// Unit test tema aksen + profil tampilan per Agent (v0.7.19-ID).
// Jalankan: node tests/profileTheme.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT_HEX,
  PROFILE_AVATAR_MAX_CHARS,
  accentVars,
  contrastRatio,
  labelColorHex,
  nearestLabelColorId,
  contrastTextOn,
  normalizeHexColor,
  normalizeProfileAvatar,
  normalizeProfileFields,
  profileInitial,
  relativeLuminance,
  resolveDisplayName,
  resolveUnifiedProfileColor,
  shadeHex,
} from "../src/profileTheme.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check("preset aksen: hijau bawaan + biru/ungu/pink/oranye/merah/teal sah", () => {
  assert.equal(DEFAULT_ACCENT_HEX, "#07c160");
  assert.deepEqual(
    ACCENT_PRESETS.map((p) => p.id),
    ["hijau", "biru", "ungu", "pink", "oranye", "merah", "teal"]
  );
  for (const p of ACCENT_PRESETS) assert.equal(normalizeHexColor(p.hex), p.hex);
});

check("normalizeHexColor: #rgb/#rrggbb diterima, aneh jadi null", () => {
  assert.equal(normalizeHexColor("#07C160"), "#07c160");
  assert.equal(normalizeHexColor(" #abc "), "#aabbcc");
  assert.equal(normalizeHexColor("07c160"), null);
  assert.equal(normalizeHexColor("#07c16"), null);
  assert.equal(normalizeHexColor("red"), null);
  assert.equal(normalizeHexColor(""), null);
  assert.equal(normalizeHexColor(null), null);
  assert.equal(normalizeHexColor(undefined), null);
});

check("kontras aksen: teks putih/hitam dipilih dari luminansi WCAG", () => {
  assert.equal(relativeLuminance("#000000"), 0);
  assert.ok(Math.abs(relativeLuminance("#ffffff") - 1) < 1e-9);
  assert.ok(Math.abs(contrastRatio("#000000", "#ffffff") - 21) < 0.01);
  // Warna gelap/jenuh -> teks putih; warna terang -> teks hitam.
  assert.equal(contrastTextOn("#0064e0"), "#ffffff");
  assert.equal(contrastTextOn("#7c3aed"), "#ffffff");
  assert.equal(contrastTextOn("#111827"), "#ffffff");
  assert.equal(contrastTextOn("#facc15"), "#111111");
  assert.equal(contrastTextOn("#ffffff"), "#111111");
  assert.equal(contrastTextOn("#fef08a"), "#111111");
  // Setiap preset: teks pilihan kontrasnya >= pilihan lain.
  for (const p of ACCENT_PRESETS) {
    const chosen = contrastTextOn(p.hex);
    const other = chosen === "#ffffff" ? "#111111" : "#ffffff";
    assert.ok(contrastRatio(p.hex, chosen) >= contrastRatio(p.hex, other), p.id);
  }
  // Warna bebas tidak sah jatuh ke hijau bawaan, tetap terbaca.
  assert.equal(contrastTextOn("bukan-warna"), contrastTextOn(DEFAULT_ACCENT_HEX));
});

check("accentVars: hover gelap di terang, terang di gelap; soft transparan", () => {
  const light = accentVars("#07c160", false);
  assert.equal(light.accent, "#07c160");
  assert.ok(relativeLuminance(light.accentHover) < relativeLuminance("#07c160"));
  assert.equal(light.accentSoft, "rgba(7, 193, 96, 0.11)");
  const dark = accentVars("#07c160", true);
  assert.ok(relativeLuminance(dark.accentHover) > relativeLuminance("#07c160"));
  assert.equal(dark.accentSoft, "rgba(7, 193, 96, 0.22)");
  assert.equal(shadeHex("#000000", 100), "#ffffff");
  assert.equal(shadeHex("#ffffff", -100), "#000000");
});

check("fallback nama tampilan: custom menang, kosong/absen = nama asli", () => {
  assert.equal(resolveDisplayName("Ruang Render", "vivi@mail.com"), "Ruang Render");
  assert.equal(resolveDisplayName("  Ruang Render  ", "vivi@mail.com"), "Ruang Render");
  assert.equal(resolveDisplayName("", "vivi@mail.com"), "vivi@mail.com");
  assert.equal(resolveDisplayName("   ", "vivi@mail.com"), "vivi@mail.com");
  assert.equal(resolveDisplayName(null, "vivi@mail.com"), "vivi@mail.com");
  // Backup lama: field tidak ada sama sekali.
  assert.equal(resolveDisplayName(undefined, "vivi@mail.com"), "vivi@mail.com");
  assert.equal(profileInitial("ruang render"), "R");
  assert.equal(profileInitial(""), "#");
});

check("avatar opsional: data URL gambar sah diterima, lain ditolak", () => {
  const ok = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  assert.equal(normalizeProfileAvatar(ok), ok);
  assert.equal(normalizeProfileAvatar("data:image/png;base64,iVBORw0KGgo="), "data:image/png;base64,iVBORw0KGgo=");
  assert.equal(normalizeProfileAvatar("data:image/webp;base64,UklGRg=="), "data:image/webp;base64,UklGRg==");
  // Backup lama tanpa field avatar.
  assert.equal(normalizeProfileAvatar(undefined), null);
  assert.equal(normalizeProfileAvatar(null), null);
  assert.equal(normalizeProfileAvatar(""), null);
  // URL jarak jauh / skema lain tidak boleh jadi avatar tersimpan.
  assert.equal(normalizeProfileAvatar("https://example.com/a.png"), null);
  assert.equal(normalizeProfileAvatar("data:text/html;base64,PHNjcmlwdD4="), null);
  assert.equal(normalizeProfileAvatar("data:image/svg+xml;base64,PHN2Zz4="), null);
  // Terlalu besar ditolak (kembali ke inisial, bukan gagal impor).
  const huge = "data:image/jpeg;base64," + "A".repeat(PROFILE_AVATAR_MAX_CHARS);
  assert.equal(normalizeProfileAvatar(huge), null);
});

check("normalizeProfileFields: paket backup lama & baru sama-sama aman", () => {
  assert.deepEqual(normalizeProfileFields({}), {
    displayName: null,
    profileColor: null,
    profileAvatar: null,
  });
  assert.deepEqual(
    normalizeProfileFields({
      displayName: "  Si Render ",
      profileColor: "#7C3AED",
      profileAvatar: "data:image/jpeg;base64,/9j/4AAQ",
    }),
    {
      displayName: "Si Render",
      profileColor: "#7c3aed",
      profileAvatar: "data:image/jpeg;base64,/9j/4AAQ",
    }
  );
  const bad = normalizeProfileFields({
    displayName: "x".repeat(80),
    profileColor: "ungu",
    profileAvatar: "https://example.com/a.png",
  });
  assert.equal(bad.displayName.length, 40);
  assert.equal(bad.profileColor, null);
  assert.equal(bad.profileAvatar, null);
});


check("v0.7.21 migrasi satu warna: profil menang, label lama jadi tunggal", () => {
  // Keduanya ada dan berbeda: warna profil yang menang (avatar lama).
  assert.equal(resolveUnifiedProfileColor("#07c160", "biru"), "#07c160");
  assert.equal(resolveUnifiedProfileColor("#7C3AED", "merah"), "#7c3aed");
  // Profil kosong: warna label lama menjadi warna tunggal (chip lama).
  assert.equal(resolveUnifiedProfileColor("", "ungu"), "#7c3aed");
  assert.equal(resolveUnifiedProfileColor(null, "biru"), "#2563eb");
  assert.equal(resolveUnifiedProfileColor(undefined, "abu"), "#64748b");
  // Keduanya kosong/absen (backup lama): tanpa warna, bawaan aplikasi.
  assert.equal(resolveUnifiedProfileColor("", ""), null);
  assert.equal(resolveUnifiedProfileColor(null, null), null);
  assert.equal(resolveUnifiedProfileColor(undefined, undefined), null);
  // Nilai aneh tidak mengarang warna: profil aneh jatuh ke label sah,
  // label aneh/kosong tidak diam-diam jadi biru.
  assert.equal(resolveUnifiedProfileColor("ungu", "hijau"), "#16a34a");
  assert.equal(resolveUnifiedProfileColor("", "pelangi"), null);
  assert.equal(labelColorHex(" KUNING "), "#d97706");
  assert.equal(labelColorHex(""), null);
});

check("v0.7.21 simpan menyelaraskan labelColor ke kunci terdekat", () => {
  // Cocok persis mengembalikan kuncinya sendiri.
  assert.equal(nearestLabelColorId("#2563eb"), "biru");
  assert.equal(nearestLabelColorId("#7c3aed"), "ungu");
  assert.equal(nearestLabelColorId("#64748b"), "abu");
  // Preset profil/warna bebas dipetakan ke kunci label terdekat,
  // supaya backup baru dibuka versi lama chip-nya tetap sewarna.
  assert.equal(nearestLabelColorId("#07c160"), "hijau");
  assert.equal(nearestLabelColorId("#0064e0"), "biru");
  assert.equal(nearestLabelColorId("#ec4899"), "pink");
  assert.equal(nearestLabelColorId("#ef4444"), "merah");
  assert.equal(nearestLabelColorId("#f97316"), "oranye");
  // Tanpa warna / tidak sah: kosong (bertahan sebagai tanpa warna).
  assert.equal(nearestLabelColorId(""), null);
  assert.equal(nearestLabelColorId(null), null);
  assert.equal(nearestLabelColorId("bukan-warna"), null);
});

check("v0.7.21 satu nama + satu warna di Pengaturan akun & Agen API/CLI", () => {
  const mainTs = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
  // Pemilih warna label terpisah sudah tidak ada di mana pun.
  assert.ok(!/data-account-label-color/.test(mainTs), "tombol warna label dihapus");
  assert.ok(!/labelColorDraft/.test(mainTs), "draft warna label dihapus");
  assert.ok(!/Warna label/.test(mainTs), "judul Warna label dihapus");
  assert.ok(!/Nama tampilan custom/.test(mainTs), "judul nama custom dobel dihapus");
  // Satu pemilih warna berlabel avatar + chip label.
  assert.match(mainTs, /Warna \(avatar \+ chip label\)/);
  // Kolom nama atas hanya dirender untuk Tambah akun; Pengaturan akun
  // memakai kolom Nama tampilan profil (modal-profile-name-input).
  const aliasUses = [...mainTs.matchAll(/id="modal-alias-input"/g)];
  assert.equal(aliasUses.length, 1);
  assert.match(mainTs, /creating \? `[\s\S]{0,200}id="modal-alias-input"/);
  // Agen: kolom nama agen hanya untuk Tambah; Ubah memakai satu kolom
  // Nama tampilan profil (showNameInput mengikuti editingId).
  const extNameUses = [...mainTs.matchAll(/id="ext-agent-name-input"/g)];
  assert.equal(extNameUses.length, 1);
  assert.match(mainTs, /showNameInput: Boolean\(eModal\.editingId\)/);
  // Draft warna Pengaturan akun dibuka dari warna tunggal hasil
  // migrasi, dan Simpan menyelaraskan labelColor dari warna itu.
  assert.match(mainTs, /profileColorDraft: accountUnifiedColor\(acc\) \?\? ""/);
  assert.match(mainTs, /nearestLabelColorId\(currentModal\.profileColorDraft\)/);
  // Avatar akun di semua permukaan memakai warna tunggal, bukan
  // profileColor mentah (data lama langsung menyatu sebelum Simpan).
  assert.ok(!/profileAvatarStyleAttr\(acc\.profileColor\)/.test(mainTs));
  assert.ok(!/profileAvatarStyleAttr\(a\.profileColor\)/.test(mainTs));
  assert.match(mainTs, /renderLabelChipHtml\(acc\.label \?\? "", accountUnifiedColor\(acc\)\)/);
  // Nama asli tampil kecil di pratinjau, tidak jadi kolom kedua.
  assert.match(mainTs, /asli: \{0\} · email tetap/);
});

console.log(`\n${passed} tes profileTheme lolos`);
