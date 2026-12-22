// v0.7.19-ID: logika murni tema aksen warna sendiri + profil tampilan
// per Agent (nama tampilan, foto/avatar, warna profil). Tanpa DOM di
// sini supaya bisa diuji unit (tests/profileTheme.test.mjs); pemakaian
// DOM/localStorage ada di src/main.ts, penyimpanan profil di record
// akun/agent yang sudah ada (ikut backup .dlam).

export interface AccentPreset {
  id: string;
  name: string;
  hex: string;
}

/** Hijau bawaan aplikasi (aksen WeChat-style yang sudah dipakai). */
export const DEFAULT_ACCENT_HEX = "#07c160";

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: "hijau", name: "Hijau (bawaan)", hex: "#07c160" },
  { id: "biru", name: "Biru", hex: "#0064e0" },
  { id: "ungu", name: "Ungu", hex: "#7c3aed" },
  { id: "pink", name: "Pink", hex: "#ec4899" },
  { id: "oranye", name: "Oranye", hex: "#f97316" },
  { id: "merah", name: "Merah", hex: "#ef4444" },
  { id: "teal", name: "Teal", hex: "#0d9488" },
];

/** Preset warna profil Agent = preset aksen yang sama. */
export const PROFILE_COLOR_PRESETS = ACCENT_PRESETS;

/**
 * v0.7.21-ID: satu warna per akun (avatar/inisial + chip label).
 * Warna label lama (v0.7.2, kunci id) dipetakan ke hex titiknya yang
 * sama seperti ACCOUNT_LABEL_COLORS lama di main.ts, supaya migrasi
 * tidak menggeser warna yang sudah dipilih pengguna.
 */
export const ACCOUNT_LABEL_COLOR_HEX: Readonly<Record<string, string>> = {
  biru: "#2563eb",
  hijau: "#16a34a",
  ungu: "#7c3aed",
  oranye: "#ea580c",
  merah: "#dc2626",
  pink: "#db2777",
  kuning: "#d97706",
  abu: "#64748b",
};

/** Hex warna label lama dari kunci id; kunci kosong/aneh -> null. */
export function labelColorHex(raw: string | null | undefined): string | null {
  const clean = (raw ?? "").trim().toLowerCase();
  return ACCOUNT_LABEL_COLOR_HEX[clean] ?? null;
}

/**
 * Warna tunggal akun (aturan migrasi v0.7.21-ID): warna profil menang
 * bila ada; bila warna profil kosong, warna label lama menjadi warna
 * tunggalnya (avatar ikut warna chip yang dulu dipilih); keduanya
 * kosong -> null (warna bawaan). Dipakai di semua permukaan render,
 * jadi data lama langsung menyatu tanpa harus membuka Pengaturan
 * akun dulu; saat Simpan, kedua field diselaraskan ke warna ini.
 */
export function resolveUnifiedProfileColor(
  profileColor: string | null | undefined,
  labelColor: string | null | undefined
): string | null {
  return normalizeHexColor(profileColor) ?? labelColorHex(labelColor);
}

/**
 * Kunci warna label terdekat untuk satu hex (jarak RGB terkecil;
 * cocok persis mengembalikan kuncinya sendiri). Dipakai saat Simpan
 * menyelaraskan labelColor lama ke warna tunggal, supaya backup baru
 * yang dibuka versi lama tetap menampilkan chip sewarna (versi lama
 * hanya mengenal kunci id, bukan hex bebas). Hex tidak sah -> null.
 */
export function nearestLabelColorId(raw: string | null | undefined): string | null {
  const rgb = hexToRgb(raw ?? "");
  if (!rgb) return null;
  let bestId: string | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const [id, hex] of Object.entries(ACCOUNT_LABEL_COLOR_HEX)) {
    const other = hexToRgb(hex)!;
    const dist =
      (rgb.r - other.r) ** 2 + (rgb.g - other.g) ** 2 + (rgb.b - other.b) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      bestId = id;
    }
  }
  return bestId;
}

/** Batas panjang data URL avatar tersimpan (~300 KB biner). */
export const PROFILE_AVATAR_MAX_CHARS = 400_000;
/** Sisi maksimum avatar hasil perkecil di frontend. */
export const PROFILE_AVATAR_MAX_PX = 256;
/** Panjang maksimum nama tampilan profil. */
export const DISPLAY_NAME_MAX_CHARS = 40;

/**
 * Normalisasi warna hex bebas: menerima "#rgb" / "#rrggbb" (huruf
 * besar/kecil, spasi tepi) -> "#rrggbb" huruf kecil. Selain itu null.
 */
export function normalizeHexColor(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const clean = raw.trim().toLowerCase();
  const short = /^#([0-9a-f]{3})$/.exec(clean);
  if (short) {
    const [r, g, b] = short[1];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return /^#[0-9a-f]{6}$/.test(clean) ? clean : null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = normalizeHexColor(hex);
  if (!clean) return null;
  return {
    r: parseInt(clean.slice(1, 3), 16),
    g: parseInt(clean.slice(3, 5), 16),
    b: parseInt(clean.slice(5, 7), 16),
  };
}

/** Luminansi relatif WCAG (0 = hitam, 1 = putih). */
export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

/** Rasio kontras WCAG antara dua warna hex (1..21). */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Warna teks yang terbaca di atas warna aksen: pilih putih atau hitam
 * yang rasio kontrasnya lebih tinggi (luminansi WCAG).
 */
export function contrastTextOn(hex: string): "#ffffff" | "#111111" {
  const clean = normalizeHexColor(hex) ?? DEFAULT_ACCENT_HEX;
  return contrastRatio(clean, "#ffffff") >= contrastRatio(clean, "#111111")
    ? "#ffffff"
    : "#111111";
}

/** Geser terang/gelap: persen positif = lebih terang, negatif = gelap. */
export function shadeHex(hex: string, percent: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return DEFAULT_ACCENT_HEX;
  const mix = (v: number) => {
    const target = percent >= 0 ? 255 : 0;
    const t = Math.min(1, Math.abs(percent) / 100);
    return Math.round(v + (target - v) * t);
  };
  const part = (v: number) => mix(v).toString(16).padStart(2, "0");
  return `#${part(rgb.r)}${part(rgb.g)}${part(rgb.b)}`;
}

export interface AccentVars {
  accent: string;
  accentHover: string;
  accentSoft: string;
  onAccent: string;
}

/**
 * Variabel CSS turunan dari satu warna aksen pilihan pengguna.
 * Hover digelapkan di tema terang, diterangkan di tema gelap (pola
 * --primary-hover bawaan); soft = aksen transparan untuk latar chip.
 */
export function accentVars(hex: string, dark: boolean): AccentVars {
  const accent = normalizeHexColor(hex) ?? DEFAULT_ACCENT_HEX;
  const rgb = hexToRgb(accent)!;
  return {
    accent,
    accentHover: shadeHex(accent, dark ? 14 : -12),
    accentSoft: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${dark ? 0.22 : 0.11})`,
    onAccent: contrastTextOn(accent),
  };
}

/**
 * Nama tampilan profil: nama custom bila diisi, selain itu nama/email
 * asli (fallback). Backup lama tanpa field displayName -> fallback.
 */
export function resolveDisplayName(
  displayName: string | null | undefined,
  fallback: string
): string {
  const clean = (displayName ?? "").trim();
  return clean ? clean.slice(0, DISPLAY_NAME_MAX_CHARS) : fallback;
}

/**
 * Nama tampilan satu akun hasil impor/tersimpan: nama custom profil
 * bila diisi, selain itu alias asli (fallbackAlias = alias yang sudah
 * dilokalkan pemanggil, mis. "Akun yang sudah masuk"). TIDAK boleh
 * memanggil dirinya sendiri sebagai fallback — v0.7.19 melakukan itu
 * di main.ts dan setiap render daftar akun meledak RangeError
 * (Maximum call stack size exceeded) lalu layar blank putih.
 */
export function resolveAccountProfileName(
  acc: { alias?: string | null; displayName?: string | null } | null | undefined,
  fallbackAlias?: string | null
): string {
  if (!acc) return "";
  return resolveDisplayName(acc.displayName, fallbackAlias ?? acc.alias ?? "");
}

/** Inisial avatar dari nama tampilan (huruf pertama, kapital). */
export function profileInitial(name: string | null | undefined): string {
  const first = Array.from((name ?? "").trim())[0];
  return first ? first.toUpperCase() : "#";
}

const PROFILE_AVATAR_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

/**
 * Avatar profil sah hanya data URL gambar terkompresi hasil perkecil
 * frontend (png/jpeg/webp, base64, di bawah batas ukuran). URL jarak
 * jauh / data lain / terlalu besar -> null (kembali ke inisial).
 * Backup lama tanpa field ini -> null, tetap bisa diimpor.
 */
export function normalizeProfileAvatar(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const clean = raw.trim();
  if (clean.length > PROFILE_AVATAR_MAX_CHARS) return null;
  return PROFILE_AVATAR_RE.test(clean) ? clean : null;
}

export interface ProfileFields {
  displayName: string | null;
  profileColor: string | null;
  profileAvatar: string | null;
}

/** Normalisasi satu paket profil (cermin normalize_profile_fields Rust). */
export function normalizeProfileFields(raw: {
  displayName?: string | null;
  profileColor?: string | null;
  profileAvatar?: string | null;
}): ProfileFields {
  const name = (raw.displayName ?? "").trim().slice(0, DISPLAY_NAME_MAX_CHARS).trim();
  return {
    displayName: name ? name : null,
    profileColor: normalizeHexColor(raw.profileColor),
    profileAvatar: normalizeProfileAvatar(raw.profileAvatar),
  };
}
