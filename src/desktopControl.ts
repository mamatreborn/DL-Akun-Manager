// Kontrol Desktop — logika murni (tanpa DOM/Tauri) supaya bisa diuji node.
// Protokol balasan AI di grup: satu blok JSON per balasan, mis.
// {"aksi":"klik","x":500,"y":300} — koordinat piksel sesuai ukuran
// screenshot terakhir yang dikirim ke grup.
// v0.7.22-ID: deskripsi aksi + alasan tidak valid + error tugas tampil ke
// pengguna (modal persetujuan/riwayat/toast), jadi lewat kamus i18n yang
// sama. Prompt instruksi ke AI di grup tetap Bahasa Indonesia (isi pesan,
// bukan UI). i18n aman diimpor di Node (document dijaga), tes tetap jalan.
import { t } from "./i18n.ts";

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
    return { ok: false, found: false, reason: t("Bukan objek aksi.") };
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
          reason: t("Koordinat ({0}, {1}) di luar batas screenshot {2}×{3}.", String(value.x), String(value.y), width, height),
        };
      }
      return { ok: true, action: { aksi, x: value.x, y: value.y } };
    }
    case "ketik": {
      if (typeof value.teks !== "string" || value.teks.length === 0) {
        return { ok: false, found: true, reason: t("Aksi ketik tanpa teks.") };
      }
      if (value.teks.length > DESKTOP_ACTION_MAX_TEXT) {
        return {
          ok: false,
          found: true,
          reason: t("Teks ketik melebihi {0} karakter.", DESKTOP_ACTION_MAX_TEXT),
        };
      }
      return { ok: true, action: { aksi: "ketik", teks: value.teks } };
    }
    case "tombol": {
      if (typeof value.tombol !== "string" || !isAllowedDesktopKey(value.tombol)) {
        return {
          ok: false,
          found: true,
          reason: t("Tombol tidak diizinkan: {0}", String(value.tombol)),
        };
      }
      return { ok: true, action: { aksi: "tombol", tombol: value.tombol.trim() } };
    }
    case "gulir": {
      const arah = typeof value.arah === "string" ? value.arah.trim().toLowerCase() : "";
      if (arah !== "atas" && arah !== "bawah") {
        return { ok: false, found: true, reason: t("Arah gulir tidak dikenal: {0}", String(value.arah)) };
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
          reason: t("Jumlah gulir harus 1–{0}.", DESKTOP_ACTION_MAX_SCROLL),
        };
      }
      return { ok: true, action: { aksi: "gulir", arah, jumlah } };
    }
    case "selesai": {
      const ringkasan = typeof value.ringkasan === "string" ? value.ringkasan : "";
      if (ringkasan.length > DESKTOP_ACTION_MAX_TEXT) {
        return { ok: false, found: true, reason: t("Ringkasan selesai terlalu panjang.") };
      }
      return { ok: true, action: { aksi: "selesai", ringkasan } };
    }
    default:
      return { ok: false, found: true, reason: t("Aksi tidak dikenal: {0}", aksi) };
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
// Token widget pilihan interaktif Muse ([[hatch_widget:...]]) tidak
// pernah berisi aksi — buang sebelum parsing supaya tidak mengganggu
// pencarian blok JSON (tampilan bubble tidak berubah).
export function stripDesktopWidgetTokens(content: string): string {
  return (content || "").replace(/\[\[hatch_widget:[^\]]+\]\]/g, "").trim();
}

export function parseDesktopAction(
  rawContent: string,
  width: number,
  height: number
): DesktopActionParseResult {
  const content = stripDesktopWidgetTokens(rawContent);
  if (!content || !content.includes('"aksi"')) {
    return { ok: false, found: false, reason: t("Tidak ada blok aksi.") };
  }
  let firstInvalid: DesktopActionParseResult | null = null;
  for (const cand of jsonCandidates(content)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(cand);
    } catch {
      if (!firstInvalid) {
        firstInvalid = { ok: false, found: true, reason: t("Blok JSON aksi tidak valid.") };
      }
      continue;
    }
    const res = validateDesktopAction(parsed, width, height);
    if (res.ok) return res;
    if (res.found && !firstInvalid) firstInvalid = res;
  }
  return firstInvalid ?? { ok: false, found: false, reason: t("Tidak ada blok aksi.") };
}

// Keterangan singkat satu aksi untuk modal persetujuan, riwayat, dan
// pesan keterangan ke grup.
export function describeDesktopAction(action: DesktopAction): string {
  switch (action.aksi) {
    case "screenshot":
      return t("Ambil screenshot layar");
    case "klik":
      return t("Klik di ({0}, {1})", action.x, action.y);
    case "klik_kanan":
      return t("Klik kanan di ({0}, {1})", action.x, action.y);
    case "klik_dobel":
      return t("Klik dobel di ({0}, {1})", action.x, action.y);
    case "gerak":
      return t("Gerakkan kursor ke ({0}, {1})", action.x, action.y);
    case "ketik":
      return t("Ketik teks: \"{0}\"", action.teks.length > 120 ? `${action.teks.slice(0, 120)}…` : action.teks);
    case "tombol":
      return t("Tekan tombol {0}", action.tombol);
    case "gulir":
      return action.arah === "atas" ? t("Gulir ke atas sebanyak {0}", action.jumlah) : t("Gulir ke bawah sebanyak {0}", action.jumlah);
    case "selesai":
      return action.ringkasan ? t("Selesai: {0}", action.ringkasan) : t("Selesai");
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


// === Protokol sesi v0.7.5: dialog tugas, prompt keras, pengingat ===
// Bukti lapangan 2026-12-18: AI membalas teks biasa + pilihan
// interaktif lalu menolak ("hanya terhubung Chrome") karena tugas
// tidak ikut di prompt dan prompt lama tidak menegaskan koneksi.
// Fungsi murni di sini diuji tests/desktopControl.test.mjs.

export const DESKTOP_MAX_REMINDERS_PER_ROUND = 2;
export const DESKTOP_TASK_MAX_LENGTH = 2000;

export function validateDesktopTask(
  raw: string
): { ok: true; task: string } | { ok: false; error: string } {
  const task = (raw || "").trim();
  if (!task) return { ok: false, error: t("Isi dulu tugas untuk AI.") };
  if (task.length > DESKTOP_TASK_MAX_LENGTH) {
    return {
      ok: false,
      error: t("Tugas terlalu panjang (maks {0} karakter).", DESKTOP_TASK_MAX_LENGTH),
    };
  }
  return { ok: true, task };
}

export interface DesktopSessionPromptInput {
  task: string;
  width: number;
  height: number;
  activeWindow?: string;
  blocklist: string[];
  executorName?: string;
}

const DESKTOP_ACTION_FORMAT =
  '{"aksi":"screenshot"} | {"aksi":"klik","x":500,"y":300} | {"aksi":"klik_kanan","x":500,"y":300} | {"aksi":"klik_dobel","x":500,"y":300} | {"aksi":"gerak","x":500,"y":300} | {"aksi":"ketik","teks":"halo"} | {"aksi":"tombol","tombol":"Enter"} | {"aksi":"tombol","tombol":"ctrl+c"} | {"aksi":"gulir","arah":"bawah","jumlah":3} | {"aksi":"selesai","ringkasan":"..."}';

export function buildDesktopSessionPrompt(input: DesktopSessionPromptInput): string {
  const blocked = input.blocklist.length > 0 ? input.blocklist.join(", ") : "(kosong)";
  const lines = [
    "🖥️ [Kontrol Desktop — SESI AKTIF]",
    input.executorName
      ? `Pesan ini khusus untuk ${input.executorName} sebagai pelaksana sesi. Anggota lain jangan membalas sesi ini.`
      : "",
    "Kamu TERHUBUNG ke komputer pengguna lewat aplikasi DL Akun Manager. Aplikasi ini yang mengambil screenshot layar dan menjalankan klik/ketik/tombol/gulir untukmu, lalu mengirim screenshot hasilnya kembali ke grup ini.",
    'JANGAN bilang tidak bisa mengontrol desktop, tidak bisa membuka aplikasi Windows/macOS/Linux, atau hanya terhubung Chrome — itu SALAH dalam sesi ini. Kamu memang bisa bertindak di komputer pengguna lewat format aksi di bawah.',
    "",
    `TUGAS PENGGUNA: "${input.task}"`,
    "",
    `Screenshot layar saat ini terlampir. Ukuran screenshot: ${input.width}×${input.height} piksel.${input.activeWindow ? ` Jendela aktif: ${input.activeWindow}.` : ""}`,
    "",
    "ATURAN BALASAN (WAJIB):",
    "- Balas HANYA satu JSON aksi. Tanpa teks lain, tanpa penjelasan, tanpa sapaan, tanpa pilihan interaktif/widget, tanpa daftar pilihan. Blok ```json boleh bila perlu, isinya tetap satu JSON aksi saja.",
    "- Satu aksi per balasan. Setelah aksi dijalankan (dan disetujui pengguna bila diminta), kamu menerima screenshot hasil untuk aksi berikutnya.",
    `- Format aksi yang diterima: ${DESKTOP_ACTION_FORMAT}`,
    `- Koordinat piksel sesuai ukuran screenshot terlampir (0 ≤ x < ${input.width}, 0 ≤ y < ${input.height}). Perkirakan titik tengah elemen yang mau diklik dari screenshot.`,
    '- Bila ragu atau layar belum jelas, balas {"aksi":"screenshot"}.',
    '- Bila tugas sudah selesai, balas {"aksi":"selesai","ringkasan":"..."} dengan ringkasan singkat.',
    `- Jangan menargetkan aplikasi daftar blokir: ${blocked}. Aksi ke sana ditolak sistem dan sesi berhenti.`,
    "",
    'Mulai sekarang: balas aksi pertamamu sebagai satu JSON saja, contoh {"aksi":"klik","x":500,"y":300}.',
  ];
  return lines.filter((l) => l !== "").join("\n");
}

export function buildDesktopReminderPrompt(task: string, attempt: number): string {
  return [
    `🖥️ [Kontrol Desktop] Balasan terakhirmu bukan JSON aksi, jadi tidak ada yang dijalankan. Ini pengingat ${attempt}/${DESKTOP_MAX_REMINDERS_PER_ROUND}.`,
    "Kamu TERHUBUNG ke komputer pengguna lewat DL Akun Manager — aplikasi ini menjalankan klik/ketik untukmu. Jangan menolak dengan alasan hanya terhubung Chrome; itu salah dalam sesi ini.",
    `TUGAS PENGGUNA tetap: "${task}"`,
    "Balas HANYA satu JSON aksi, tanpa teks lain dan tanpa pilihan interaktif/widget. Contoh yang benar:",
    '{"aksi":"klik","x":500,"y":300}',
    `Format lain yang diterima: ${DESKTOP_ACTION_FORMAT}`,
    'Bila ragu balas {"aksi":"screenshot"}; bila tugas selesai balas {"aksi":"selesai","ringkasan":"..."}.',
  ].join("\n");
}

export function buildDesktopScreenshotNote(
  desc: string | null,
  width: number,
  height: number
): string {
  const head = desc
    ? `🖥️ [Kontrol Desktop] Sudah dilakukan: ${desc}. Screenshot hasil terlampir.`
    : "🖥️ [Kontrol Desktop] Screenshot terbaru terlampir.";
  return `${head}\nUkuran screenshot: ${width}×${height} piksel. Balas hanya satu JSON aksi berikutnya.`;
}

// Keputusan saat balasan AI tidak valid selama sesi menunggu aksi:
// ingatkan maksimal 2 kali per putaran, lalu berhenti jujur.
export function desktopInvalidReplyDecision(
  invalidSoFar: number
): { kind: "remind"; attempt: number } | { kind: "stop" } {
  if (invalidSoFar < DESKTOP_MAX_REMINDERS_PER_ROUND) {
    return { kind: "remind", attempt: invalidSoFar + 1 };
  }
  return { kind: "stop" };
}
