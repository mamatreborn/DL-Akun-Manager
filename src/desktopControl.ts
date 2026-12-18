// Kontrol Desktop — logika murni (tanpa DOM/Tauri) supaya bisa diuji node.
// Protokol balasan AI di grup: satu blok JSON per balasan, mis.
// {"aksi":"klik","x":500,"y":300} — koordinat piksel sesuai ukuran
// screenshot terakhir yang dikirim ke grup.

export type DesktopAction =
  | { aksi: "screenshot" }
  | { aksi: "klik" | "klik_kanan" | "klik_dobel" | "gerak"; x: number; y: number }
  | { aksi: "ketik"; teks: string }
  | { aksi: "tombol"; tombol: string }
  | { aksi: "gulir"; arah: "atas" | "bawah"; jumlah: number }
  | { aksi: "selesai"; ringkasan: string };

export type DesktopActionParseResult =
  | { ok: true; action: DesktopAction }
  | { ok: false; found: boolean; reason: string };

export const DESKTOP_ACTION_MAX_TEXT = 2000;
export const DESKTOP_ACTION_MAX_SCROLL = 20;

// Tombol yang boleh diminta AI (daftar putih). Kombinasi modifier
// ctrl/alt/shift/meta/cmd + satu tombol dari daftar ini (atau satu
// huruf/angka) juga diterima, mis. "ctrl+c", "cmd+shift+t".
export const DESKTOP_ALLOWED_KEYS: readonly string[] = [
  "Enter",
  "Escape",
  "Tab",
  "Backspace",
  "Delete",
  "Space",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
  "F6",
  "F7",
  "F8",
  "F9",
  "F10",
  "F11",
  "F12",
];

const ALLOWED_KEY_SET = new Set(DESKTOP_ALLOWED_KEYS.map((k) => k.toLowerCase()));
const ALLOWED_MODIFIERS = new Set(["ctrl", "control", "alt", "shift", "meta", "cmd", "command", "super", "win"]);

export function isAllowedDesktopKey(raw: string): boolean {
  const key = raw.trim();
  if (!key || key.length > 40) return false;
  const parts = key.split("+").map((p) => p.trim().toLowerCase());
  if (parts.some((p) => !p)) return false;
  const main = parts[parts.length - 1];
  const modifiers = parts.slice(0, -1);
  if (modifiers.some((m) => !ALLOWED_MODIFIERS.has(m))) return false;
  if (new Set(modifiers).size !== modifiers.length) return false;
  if (ALLOWED_KEY_SET.has(main)) return true;
  // Satu huruf/angka hanya sebagai bagian kombinasi (mis. ctrl+c);
  // mengetik huruf biasa memakai aksi "ketik".
  return modifiers.length > 0 && /^[a-z0-9]$/.test(main);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function validCoord(v: unknown, maxExclusive: number): v is number {
  return (
    typeof v === "number" &&
    Number.isInteger(v) &&
    v >= 0 &&
    (maxExclusive <= 0 || v < maxExclusive)
  );
}

// Validasi ketat satu objek JSON yang sudah ter-parse. width/height =
// ukuran screenshot terakhir (piksel); 0 berarti belum diketahui.
export function validateDesktopAction(
  value: unknown,
  width: number,
  height: number
): DesktopActionParseResult {
  if (!isRecord(value) || typeof value.aksi !== "string") {
    return { ok: false, found: false, reason: "Bukan objek aksi." };
  }
  const aksi = value.aksi.trim().toLowerCase();
  switch (aksi) {
    case "screenshot":
      return { ok: true, action: { aksi: "screenshot" } };
    case "klik":
    case "klik_kanan":
    case "klik_dobel":
    case "gerak": {
      if (!validCoord(value.x, width) || !validCoord(value.y, height)) {
        return {
          ok: false,
          found: true,
          reason: `Koordinat (${String(value.x)}, ${String(value.y)}) di luar batas screenshot ${width}×${height}.`,
        };
      }
      return { ok: true, action: { aksi, x: value.x, y: value.y } };
    }
    case "ketik": {
      if (typeof value.teks !== "string" || value.teks.length === 0) {
        return { ok: false, found: true, reason: "Aksi ketik tanpa teks." };
      }
      if (value.teks.length > DESKTOP_ACTION_MAX_TEXT) {
        return {
          ok: false,
          found: true,
          reason: `Teks ketik melebihi ${DESKTOP_ACTION_MAX_TEXT} karakter.`,
        };
      }
      return { ok: true, action: { aksi: "ketik", teks: value.teks } };
    }
    case "tombol": {
      if (typeof value.tombol !== "string" || !isAllowedDesktopKey(value.tombol)) {
        return {
          ok: false,
          found: true,
          reason: `Tombol tidak diizinkan: ${String(value.tombol)}`,
        };
      }
      return { ok: true, action: { aksi: "tombol", tombol: value.tombol.trim() } };
    }
    case "gulir": {
      const arah = typeof value.arah === "string" ? value.arah.trim().toLowerCase() : "";
      if (arah !== "atas" && arah !== "bawah") {
        return { ok: false, found: true, reason: `Arah gulir tidak dikenal: ${String(value.arah)}` };
      }
      const jumlah = value.jumlah === undefined ? 3 : value.jumlah;
      if (
        typeof jumlah !== "number" ||
        !Number.isInteger(jumlah) ||
        jumlah < 1 ||
        jumlah > DESKTOP_ACTION_MAX_SCROLL
      ) {
        return {
          ok: false,
          found: true,
          reason: `Jumlah gulir harus 1–${DESKTOP_ACTION_MAX_SCROLL}.`,
        };
      }
      return { ok: true, action: { aksi: "gulir", arah, jumlah } };
    }
    case "selesai": {
      const ringkasan = typeof value.ringkasan === "string" ? value.ringkasan : "";
      if (ringkasan.length > DESKTOP_ACTION_MAX_TEXT) {
        return { ok: false, found: true, reason: "Ringkasan selesai terlalu panjang." };
      }
      return { ok: true, action: { aksi: "selesai", ringkasan } };
    }
    default:
      return { ok: false, found: true, reason: `Aksi tidak dikenal: ${aksi}` };
  }
}

// Kandidat blok JSON di dalam teks balasan: blok ```json lebih dulu,
// lalu objek {...} seimbang yang memuat "aksi". Urutan kemunculan dijaga.
function jsonCandidates(content: string): string[] {
  const out: string[] = [];
  const fenceRe = /```(?:json)?\s*\n?([\s\S]*?)```/gi;
  let m: RegExpExecArray | null;
  while ((m = fenceRe.exec(content)) !== null) {
    if (m[1].includes('"aksi"')) out.push(m[1].trim());
  }
  for (let i = 0; i < content.length; i += 1) {
    if (content[i] !== "{") continue;
    let depth = 0;
    let inStr = false;
    let esc = false;
    for (let j = i; j < content.length; j += 1) {
      const ch = content[j];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) {
          const cand = content.slice(i, j + 1);
          if (cand.includes('"aksi"') && !out.includes(cand)) out.push(cand);
          break;
        }
      }
    }
  }
  return out;
}

// Ekstrak satu aksi valid dari balasan anggota grup. found=false berarti
// balasan itu teks biasa (bukan percobaan aksi) — abaikan saja.
export function parseDesktopAction(
  content: string,
  width: number,
  height: number
): DesktopActionParseResult {
  if (!content || !content.includes('"aksi"')) {
    return { ok: false, found: false, reason: "Tidak ada blok aksi." };
  }
  let firstInvalid: DesktopActionParseResult | null = null;
  for (const cand of jsonCandidates(content)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(cand);
    } catch {
      if (!firstInvalid) {
        firstInvalid = { ok: false, found: true, reason: "Blok JSON aksi tidak valid." };
      }
      continue;
    }
    const res = validateDesktopAction(parsed, width, height);
    if (res.ok) return res;
    if (res.found && !firstInvalid) firstInvalid = res;
  }
  return firstInvalid ?? { ok: false, found: false, reason: "Tidak ada blok aksi." };
}

// Keterangan singkat satu aksi untuk modal persetujuan, riwayat, dan
// pesan keterangan ke grup.
export function describeDesktopAction(action: DesktopAction): string {
  switch (action.aksi) {
    case "screenshot":
      return "Ambil screenshot layar";
    case "klik":
      return `Klik di (${action.x}, ${action.y})`;
    case "klik_kanan":
      return `Klik kanan di (${action.x}, ${action.y})`;
    case "klik_dobel":
      return `Klik dobel di (${action.x}, ${action.y})`;
    case "gerak":
      return `Gerakkan kursor ke (${action.x}, ${action.y})`;
    case "ketik":
      return `Ketik teks: "${action.teks.length > 120 ? `${action.teks.slice(0, 120)}…` : action.teks}"`;
    case "tombol":
      return `Tekan tombol ${action.tombol}`;
    case "gulir":
      return `Gulir ke ${action.arah} sebanyak ${action.jumlah}`;
    case "selesai":
      return action.ringkasan ? `Selesai: ${action.ringkasan}` : "Selesai";
  }
}

// Petakan aksi protokol grup ke bentuk perintah Tauri Rust.
export function toRustDesktopAction(
  action: DesktopAction,
  screenshotWidth: number,
  screenshotHeight: number
): Record<string, unknown> | null {
  const base = { screenshotWidth, screenshotHeight };
  switch (action.aksi) {
    case "screenshot":
    case "selesai":
      return null; // ditangani frontend, bukan perintah aksi Rust
    case "klik":
      return { ...base, type: "click", x: action.x, y: action.y };
    case "klik_kanan":
      return { ...base, type: "right_click", x: action.x, y: action.y };
    case "klik_dobel":
      return { ...base, type: "double_click", x: action.x, y: action.y };
    case "gerak":
      return { ...base, type: "move", x: action.x, y: action.y };
    case "ketik":
      return { ...base, type: "type", text: action.teks };
    case "tombol":
      return { ...base, type: "key", key: action.tombol };
    case "gulir":
      return {
        ...base,
        type: "scroll",
        direction: action.arah === "atas" ? "up" : "down",
        amount: action.jumlah,
      };
  }
}
