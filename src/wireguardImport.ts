// v0.7.9: impor file .conf WireGuard dari pemilih file (tambah & edit
// akun). Isi file hanya dibaca di perangkat ini dan diisikan ke
// textarea WireGuard yang sama seperti tempel manual, untuk ditinjau
// pengguna sebelum Buat dan buka/Simpan — tidak langsung disimpan,
// tidak dikirim ke mana pun. Validasi bentuk config tetap jalur yang
// sama seperti tempel manual (parse backend saat simpan); di sini
// hanya penjaga file: ukuran wajar dan benar-benar teks.

/** Batas ukuran file .conf yang diterima (config asli hanya beberapa KB). */
export const WIREGUARD_IMPORT_MAX_BYTES = 64 * 1024;

export type WireguardImportResult =
  | { ok: true; text: string }
  | { ok: false; error: string };

const EMPTY_ERROR =
  "File .conf kosong. Pilih file config WireGuard yang berisi teks.";
const NOT_TEXT_ERROR =
  "File ini bukan file teks .conf WireGuard. Pilih file config teks dari penyedia VPN.";

/**
 * Cek ukuran file sebelum dibaca. Mengembalikan pesan error Bahasa
 * Indonesia, atau null bila ukuran boleh dibaca.
 */
export function checkWireguardImportFileSize(size: number): string | null {
  if (!Number.isFinite(size) || size <= 0) return EMPTY_ERROR;
  if (size > WIREGUARD_IMPORT_MAX_BYTES) {
    return "File terlalu besar (maksimal 64 KB). File .conf WireGuard biasanya hanya beberapa KB — pastikan file yang dipilih benar.";
  }
  return null;
}

/**
 * Ubah byte file menjadi teks config. Menolak file biner/bukan teks
 * (UTF-8 tidak sah, byte NUL, karakter kontrol) dan file kosong.
 * BOM UTF-8/UTF-16 dari editor Windows diterima dan dibuang.
 * Teks dikembalikan apa adanya (tidak dipangkas) supaya sama persis
 * dengan hasil tempel manual; pemangkasan terjadi saat simpan.
 */
export function decodeWireguardImportBytes(
  bytes: Uint8Array
): WireguardImportResult {
  const sizeError = checkWireguardImportFileSize(bytes.byteLength);
  if (sizeError) return { ok: false, error: sizeError };

  let text: string;
  try {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) {
      text = new TextDecoder("utf-16le", { fatal: true }).decode(bytes);
    } else if (bytes[0] === 0xfe && bytes[1] === 0xff) {
      text = new TextDecoder("utf-16be", { fatal: true }).decode(bytes);
    } else {
      text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
  } catch {
    return { ok: false, error: NOT_TEXT_ERROR };
  }

  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  // Byte NUL / karakter kontrol (selain tab dan baris baru) = biner,
  // bukan config teks, walau kebetulan lolos dekode UTF-8.
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (
      code === 0x7f ||
      (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d)
    ) {
      return { ok: false, error: NOT_TEXT_ERROR };
    }
  }

  if (text.trim().length === 0) return { ok: false, error: EMPTY_ERROR };
  return { ok: true, text };
}
