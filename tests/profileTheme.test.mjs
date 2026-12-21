// Unit test tema aksen + profil tampilan per Agent (v0.7.19-ID).
// Jalankan: node tests/profileTheme.test.mjs
import assert from "node:assert/strict";
import {
  ACCENT_PRESETS,
  DEFAULT_ACCENT_HEX,
  PROFILE_AVATAR_MAX_CHARS,
  accentVars,
  contrastRatio,
  contrastTextOn,
  normalizeHexColor,
  normalizeProfileAvatar,
  normalizeProfileFields,
  profileInitial,
  relativeLuminance,
  resolveDisplayName,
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

console.log(`\n${passed} tes profileTheme lolos`);
