// v0.7.12-ID: aturan murni status sesi + keterlihatan akun di daftar.
//
// Akar masalah dari video Vivi (Windows, 2026-12-19): akun Muse yang
// halamannya masih login ditandai "Sesi kedaluwarsa" oleh jalur
// protokol, lalu setelah cek kesehatan akun itu HILANG dari Kontak
// ("Muse · Meta 0"). Akunnya tidak terhapus — filter cepat yang
// tersimpan ("Bisa Dipakai") menyembunyikannya begitu status berubah
// jadi offline/Masuk ulang, karena filter itu hanya meloloskan akun
// online. Hal yang sama terjadi di daftar Pesan dan Kontak HP.
//
// Aturan baru (satu pintu, dipakai semua daftar):
// 1. Akun yang perlu login ulang (authState "logged_out" atau hasil
//    cek kesehatan "expired") SELALU tampil di Kontak/Pesan, filter
//    cepat apa pun yang aktif, dengan tanda Masuk ulang + tombol
//    Login ulang. Filter tidak boleh menyembunyikannya diam-diam.
// 2. Keadaan "sesi web hidup, jalur protokol kedaluwarsa" adalah
//    keadaan tersendiri ("web_alive_protocol_expired"): bukan
//    kedaluwarsa, bukan sehat penuh. UI menuliskannya apa adanya.
//    Keputusan backend-nya ada di src-tauri/src/session_status.rs
//    (decide_session_status) — file ini cermin sisi tampilannya.

export type DlAccountFilter = "all" | "ready" | "low" | "login";

export type AccountPresenceState =
  | "online"
  | "low"
  | "limited"
  | "offline"
  | "unknown";

export type AccountHealthSessionState =
  | "alive"
  | "expired"
  | "web_alive_protocol_expired"
  | "unknown";

/** Akun perlu login ulang menurut status tersimpan / hasil cek terakhir. */
export function accountNeedsRelogin(
  authState: string | null | undefined,
  healthSessionState?: string | null
): boolean {
  return authState === "logged_out" || healthSessionState === "expired";
}

/**
 * Apakah akun tampil di daftar Kontak/Pesan pada filter cepat aktif.
 * Akun perlu login ulang selalu tampil (aturan 1 di atas) supaya tidak
 * pernah hilang dari daftar hanya karena sesinya kedaluwarsa atau
 * setelah cek kesehatan. Akun lain mengikuti arti filter seperti
 * sebelumnya: ready = online, low = limited/low, login = offline.
 */
export function dlAccountVisibleInList(
  filter: DlAccountFilter,
  presence: AccountPresenceState,
  needsRelogin: boolean
): boolean {
  if (needsRelogin) return true;
  if (filter === "all") return true;
  if (filter === "login") return presence === "offline";
  if (filter === "low") return presence === "limited" || presence === "low";
  return presence === "online";
}

/**
 * Filter label Kontak juga tidak boleh menyembunyikan akun perlu login
 * ulang: label aktif yang tidak cocok tetap menampilkan akun itu
 * (dengan tanda Masuk ulang), akun lain mengikuti label seperti biasa.
 */
export function accountVisibleWithLabelFilter(
  activeLabel: string,
  accountLabel: string | null | undefined,
  needsRelogin: boolean
): boolean {
  if (needsRelogin) return true;
  if (!activeLabel) return true;
  return (accountLabel ?? "").trim().toLowerCase() === activeLabel;
}

/** Normalisasi nilai sessionState dari backend / simpanan lokal lama. */
export function normalizeHealthSessionState(
  raw: unknown
): AccountHealthSessionState {
  return raw === "alive" ||
    raw === "expired" ||
    raw === "web_alive_protocol_expired"
    ? raw
    : "unknown";
}

/**
 * Nada titik kesehatan untuk keadaan sesi: kedaluwarsa = buruk,
 * web hidup tapi protokol kedaluwarsa = perhatian (bukan buruk),
 * tidak diketahui = perhatian, hidup = mengikuti jalur/kuota.
 */
export function healthSessionTone(
  sessionState: AccountHealthSessionState
): "bad" | "warn" | "ok" {
  if (sessionState === "expired") return "bad";
  if (sessionState === "alive") return "ok";
  return "warn";
}
