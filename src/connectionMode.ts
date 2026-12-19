// v0.7.7: Mode koneksi eksplisit per akun.
//
// Satu akun punya SATU mode aktif: "direct" (🌐 Langsung), "proxy"
// (🧦 Proxy), "pool" (🔀 Proxy Pool), atau "wireguard" (🛡️ WireGuard
// (VPN)). Mode terpilih adalah jalur yang benar-benar dipakai backend
// (resolve_account_effective_proxy di Rust membaca field yang sama).
// Pengaturan mode lain yang sudah tersimpan TIDAK dihapus saat pindah
// mode — hanya tidak dipakai selama mode lain aktif, supaya pindah
// balik tidak menghilangkan config.
//
// Data lama (sebelum 0.7.7) tidak punya field connectionMode. Mode
// efektifnya diturunkan dari config yang ada dengan prioritas lama
// persis: WireGuard > pool > proxy > langsung. Logika di file ini
// harus selalu sama dengan AccountRecord::effective_connection_mode
// di src-tauri/src/storage.rs.

export type ConnectionMode = "direct" | "proxy" | "pool" | "wireguard";

export const CONNECTION_MODES: readonly ConnectionMode[] = [
  "direct",
  "proxy",
  "pool",
  "wireguard",
];

export interface ConnectionModeAccountLike {
  connectionMode?: string | null;
  wireguardConfig?: string | null;
  proxyPoolId?: string | null;
  proxyUrl?: string | null;
}

function nonEmpty(value: string | null | undefined): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

/** Nilai mode yang sah, atau null bila kosong/tidak dikenal. */
export function normalizeConnectionMode(
  raw: string | null | undefined
): ConnectionMode | null {
  const clean = (raw ?? "").trim().toLowerCase();
  return (CONNECTION_MODES as readonly string[]).includes(clean)
    ? (clean as ConnectionMode)
    : null;
}

/**
 * Mode dari config yang tersimpan saja (prioritas lama sebelum 0.7.7:
 * WireGuard > pool > proxy > langsung). Dipakai untuk data lama yang
 * belum punya field connectionMode.
 */
export function legacyConnectionMode(
  acc: ConnectionModeAccountLike
): ConnectionMode {
  if (nonEmpty(acc.wireguardConfig)) return "wireguard";
  if (nonEmpty(acc.proxyPoolId)) return "pool";
  if (nonEmpty(acc.proxyUrl)) return "proxy";
  return "direct";
}

/**
 * Mode yang benar-benar dipakai akun ini: field eksplisit bila sah,
 * selain itu turunan data lama. Mode eksplisit selalu mengalahkan
 * config mode lain yang masih tersimpan.
 */
export function effectiveConnectionMode(
  acc: ConnectionModeAccountLike
): ConnectionMode {
  return normalizeConnectionMode(acc.connectionMode) ?? legacyConnectionMode(acc);
}

/** Label pemilih/chip mode (Bahasa Indonesia, sama di semua permukaan). */
export function connectionModeLabel(mode: ConnectionMode): string {
  switch (mode) {
    case "proxy":
      return "🧦 Proxy";
    case "pool":
      return "🔀 Proxy Pool";
    case "wireguard":
      return "🛡️ WireGuard (VPN)";
    default:
      return "🌐 Langsung";
  }
}

/** Nama jalur singkat untuk baris IP/kesehatan (tanpa emoji). */
export function connectionModeRouteShort(mode: ConnectionMode): string {
  switch (mode) {
    case "proxy":
      return "Proxy";
    case "pool":
      return "Pool";
    case "wireguard":
      return "WireGuard";
    default:
      return "Langsung";
  }
}

export interface ConnectionModeDraftLike {
  proxyDraft?: string | null;
  proxyPoolIdDraft?: string | null;
  wireguardDraft?: string | null;
  /** Config WireGuard yang sudah tersimpan di akun (mode edit). */
  hasStoredWireguard?: boolean;
}

/**
 * Validasi draft sebelum simpan: mode terpilih wajib punya pengaturan
 * mode itu sendiri. Mengembalikan pesan error Bahasa Indonesia, atau
 * null bila boleh disimpan. Config mode lain tidak ikut divalidasi
 * (hanya tersimpan, tidak dipakai).
 */
export function validateConnectionModeDraft(
  mode: ConnectionMode,
  draft: ConnectionModeDraftLike
): string | null {
  switch (mode) {
    case "proxy":
      return nonEmpty(draft.proxyDraft)
        ? null
        : "Mode Proxy dipilih tetapi alamat proxy masih kosong. Isi alamat proxy, atau pilih mode lain.";
    case "pool":
      return nonEmpty(draft.proxyPoolIdDraft)
        ? null
        : "Mode Proxy Pool dipilih tetapi belum ada pool yang dipilih. Pilih pool, atau pilih mode lain.";
    case "wireguard":
      return nonEmpty(draft.wireguardDraft) || draft.hasStoredWireguard
        ? null
        : "Mode WireGuard (VPN) dipilih tetapi config .conf masih kosong. Tempel config WireGuard, atau pilih mode lain.";
    default:
      return null;
  }
}

// v0.7.8: 🛡️ Wajib VPN/Proxy (kill switch) — sakelar global di Saya.
// Bila aktif, akun hanya boleh login/chat/grup lewat Proxy, Proxy Pool,
// atau WireGuard yang pengaturannya benar-benar ada. Fail-closed: mode
// Proxy/Pool/WireGuard yang pengaturannya kosong/hilang ikut terblokir,
// tidak pernah diam-diam jatuh ke jalur Langsung. Sakelar mati = null
// untuk semua akun (perilaku persis sebelum 0.7.8). Alasan dikembalikan
// sebagai frasa Bahasa Indonesia tanpa nama akun; pemanggil yang
// menyisipkan nama akunnya.

export interface KillSwitchOptions {
  /**
   * Apakah pool yang ditunjuk akun masih ada di daftar pool. Hanya
   * relevan untuk mode pool; undefined = tidak diperiksa (pemanggil
   * tanpa konteks daftar pool).
   */
  poolExists?: boolean;
}

/**
 * Alasan akun ini terblokir kill switch, atau null bila boleh jalan.
 * Murni: hanya membaca mode efektif + config tersimpan akun.
 */
export function killSwitchBlockReason(
  acc: ConnectionModeAccountLike,
  enabled: boolean,
  options?: KillSwitchOptions
): string | null {
  if (!enabled) return null;
  const mode = effectiveConnectionMode(acc);
  switch (mode) {
    case "direct":
      return "mode Langsung (jaringan sistem) — Wajib VPN/Proxy aktif, jadi akun ini tidak bisa login/chat/grup sampai modenya diganti Proxy/Pool/WireGuard di Jaringan lanjutan";
    case "proxy":
      return nonEmpty(acc.proxyUrl)
        ? null
        : "mode Proxy tetapi alamat proxy kosong — Wajib VPN/Proxy aktif, jadi akun ini terblokir (tidak jatuh ke Langsung) sampai alamat proxy diisi di Jaringan lanjutan";
    case "pool":
      if (!nonEmpty(acc.proxyPoolId)) {
        return "mode Proxy Pool tetapi belum ada pool yang dipilih — Wajib VPN/Proxy aktif, jadi akun ini terblokir (tidak jatuh ke Langsung) sampai pool dipilih di Jaringan lanjutan";
      }
      return options?.poolExists === false
        ? "mode Proxy Pool tetapi pool akun ini sudah tidak ada — Wajib VPN/Proxy aktif, jadi akun ini terblokir (tidak jatuh ke Langsung) sampai pool lain dipilih di Jaringan lanjutan"
        : null;
    case "wireguard":
      return nonEmpty(acc.wireguardConfig)
        ? null
        : "mode WireGuard (VPN) tetapi config .conf kosong — Wajib VPN/Proxy aktif, jadi akun ini terblokir (tidak jatuh ke Langsung) sampai config ditempel di Jaringan lanjutan";
  }
}

/**
 * Alasan draft modal tambah/edit akun tidak boleh disimpan saat kill
 * switch aktif, atau null bila boleh. Mode Langsung selalu ditolak
 * selama sakelar aktif (termasuk akun lama yang masih Langsung —
 * modalnya tetap bisa dibuka untuk mengganti mode); mode lain memakai
 * validasi draft yang sama seperti simpan biasa.
 */
export function killSwitchDraftBlockReason(
  mode: ConnectionMode,
  draft: ConnectionModeDraftLike,
  enabled: boolean
): string | null {
  if (!enabled) return null;
  if (mode === "direct") {
    return "🛡️ Wajib VPN/Proxy (kill switch) aktif: mode Langsung tidak bisa dipilih/disimpan. Pilih Proxy, Proxy Pool, atau WireGuard (VPN) beserta pengaturannya, atau matikan sakelarnya di Saya.";
  }
  return validateConnectionModeDraft(mode, draft);
}

// v0.7.15: kill switch ditutup sampai benar-benar tertutup. Sakelar kini
// persisten di backend (settings.killSwitchEnabled) dan gerbangnya di
// Rust; helper murni di bawah dipakai frontend untuk keputusan yang sama
// (menutup WebView yang terbuka, menolak aksi jaringan akun, dan menolak
// jaringan aplikasi yang tidak punya jalur aman) supaya UI jujur sebelum
// perintah dikirim. Backend tetap penentu akhir.

/** Aksi jaringan satu akun yang wajib ditolak saat akun terblokir. */
export type KillSwitchAccountAction =
  | "open-webview"
  | "group-send"
  | "direct-chat"
  | "health-check"
  | "ip-probe"
  | "rotate-ip"
  | "login";

/**
 * Alasan aksi jaringan akun ini ditolak kill switch, atau null bila
 * boleh. Semua aksi di atas adalah akses internet akun itu (termasuk cek
 * kesehatan/IP — sejak 0.7.15 ikut ditolak untuk akun terblokir).
 */
export function killSwitchActionBlockReason(
  _action: KillSwitchAccountAction,
  acc: ConnectionModeAccountLike,
  enabled: boolean,
  options?: KillSwitchOptions
): string | null {
  return killSwitchBlockReason(acc, enabled, options);
}

export interface KillSwitchAccountKeyLike {
  providerId: string;
  uuid: string;
}

/**
 * Kunci akun yang WebView-nya yang sedang terbuka/hangat harus SEGERA
 * ditutup: akun terblokir yang ada di daftar terbuka. Dipakai saat
 * sakelar dinyalakan, mode diganti jadi tidak valid, dan saat aplikasi
 * dibuka kembali. Sakelar mati / akun jalur valid = tidak ada yang
 * ditutup.
 */
export function killSwitchCloseKeys<T extends KillSwitchAccountKeyLike>(
  accounts: readonly (ConnectionModeAccountLike & T)[],
  openKeys: readonly T[],
  enabled: boolean,
  poolExistsFor?: (acc: ConnectionModeAccountLike & T) => boolean | undefined
): T[] {
  if (!enabled) return [];
  const open = new Set(openKeys.map((k) => `${k.providerId}:${k.uuid}`));
  return accounts
    .filter((acc) => open.has(`${acc.providerId}:${acc.uuid}`))
    .filter(
      (acc) =>
        killSwitchBlockReason(acc, true, {
          poolExists: poolExistsFor?.(acc),
        }) !== null
    )
    .map((acc) => ({ providerId: acc.providerId, uuid: acc.uuid }) as T);
}

/**
 * Jaringan aplikasi yang tidak punya jalur Proxy/WireGuard akun mana pun
 * (cek/unduh pembaruan, buka tautan/browser ringan/situs resmi, sinkron
 * cloud/WebDAV/relay, ambil node langganan): saat kill switch aktif
 * semuanya ditolak, karena tidak ada jalur aman untuknya dan aplikasi
 * tidak boleh diam-diam memakai jaringan sistem.
 */
export function killSwitchAppNetworkBlockReason(
  enabled: boolean
): string | null {
  return enabled
    ? "🛡️ Wajib VPN/Proxy (kill switch) aktif — akses internet aplikasi ini ditolak karena tidak ada jalur Proxy/WireGuard untuknya. Matikan sakelarnya di Saya bila memang ingin memakai jaringan sistem."
    : null;
}

/** URL jarak jauh (http/https) tidak boleh dimuat UI utama saat aktif. */
export function killSwitchRemoteUrlBlocked(
  url: string | null | undefined,
  enabled: boolean
): boolean {
  return enabled && typeof url === "string" && /^https?:\/\//i.test(url.trim());
}
