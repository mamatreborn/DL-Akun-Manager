// Penjaga anti-bocor bahasa (v0.7.22-ID).
// Jalankan: node tests/i18n.test.mjs   (perlu `npm ci` dulu: memakai
// compiler TypeScript dari devDependencies untuk memindai AST sumber.)
//
// Latar: memilih English di Pengaturan aplikasi masih menampilkan teks
// Indonesia (mis. "Tampilan — tema", penjelasan Warna aksen) karena
// kunci t()/tHtml() fitur 0.7.16-0.7.21 belum masuk kamus dan sebagian
// label dinamis (mode koneksi, warna preset, PIN, hari/bulan, preset
// suara, status riwayat) tidak punya kunci sama sekali.
//
// Tes ini gagal bila:
// 1. kunci t()/tHtml() literal di src/*.ts tidak ada di kamus en/id;
// 2. ada string UI Bahasa Indonesia "telanjang" (di luar t()/tHtml())
//    yang bukan kunci kamus dan bukan pengecualian beralasan di bawah;
// 3. kamus en/id tidak sepasang, placeholder {n} tidak sama, atau nilai
//    English sama persis dengan Indonesia tanpa alasan tercatat;
// 4. string native Kotlin/Swift di luar text(en, id) berbahasa Indonesia;
// 5. contoh persis screenshot + pola backend tidak terjemah di mode
//    English, atau mode Indonesia berubah dari teks aslinya.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { english } from "../src/locales/en.ts";
import { indonesian } from "../src/locales/id.ts";
import { getLanguage, setLanguage, t, tBackend } from "../src/i18n.ts";
import { describeDesktopAction } from "../src/desktopControl.ts";

let ts;
try {
  ts = (await import("typescript")).default;
} catch {
  throw new Error(
    "Tes i18n butuh compiler TypeScript: jalankan `npm ci` dulu di folder proyek."
  );
}

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

const root = new URL("../", import.meta.url);
const read = (rel) => readFileSync(new URL(rel, root), "utf8");

// Kata penanda Bahasa Indonesia yang khas untuk teks UI. Sengaja tidak
// memasukkan kata yang sama di English (file, browser, media, video,
// login, pin, label, mode, status, model, default, reset, backup,
// proxy, pool, token, server, error) supaya nama layanan/istilah
// teknis tidak jadi positif palsu.
const MARK =
  /\b(yang|dan|atau|tidak|belum|sudah|untuk|dengan|dari|pada|ini|itu|akan|bisa|harus|silakan|klik|ketuk|pilih|tambah|hapus|simpan|batal|kirim|akun|pengaturan|pesan|grup|anggota|balasan|gagal|berhasil|tersimpan|memuat|mencari|tutup|buka|semua|setiap|saat|ketika|karena|agar|hanya|juga|tanpa|lewat|tentang|sebelum|sesudah|setelah|kembali|masuk|keluar|daftar|nama|perangkat|aplikasi|jaringan|koneksi|langsung|terblokir|jadwal|templat|pintasan|galeri|kesehatan|warna|tema|tampilan|profil|cek|periksa|unduh|unggah|impor|ekspor|cadangan|sinkron|notifikasi|izin|layar|suara|bahasa|baru|lama|lain|lebih|kurang|antara|melalui|supaya|sakelar|bawaan|kosong|aktif|berhenti|lanjut|mulai|selesai|tunggu|lagi|dulu|nanti|sekarang|hari|jam|menit|detik|minggu|bulan|tahun|pengguna|tugas|aksi|riwayat|catatan|terkunci|kunci|halaman|jendela|tombol|kolom|muat|segarkan|perbarui|salin|tempel|urutan|cari|hasil|ditemukan|tersedia|terhubung|terputus|kedaluwarsa|kuota|sesi|alamat|gambar|berkas|unduhan|penginstal|pemindai|verifikasi|ganti|rendah|menipis|dipakai|perlu|hijau|biru|ungu|oranye|merah|kristal|gelembung|hangat|lembut|senin|selasa|rabu|kamis|jumat|sabtu|mei|agu|okt|des|disetujui|ditolak|diblokir|gulir|ketik|gerak|ringkasan|pelaksana|persetujuan|kebijakan|putaran|koordinat)\b/i;

// Pengecualian string telanjang, masing-masing beralasan. String baru
// yang bocor TIDAK boleh ditambah ke sini tanpa alasan sekelas ini:
// nama layanan/nama diri, kata kunci protokol, pencocokan data backend,
// log console, nama file, contoh sintaks, atau isi pesan ke AI.
const BARE_ALLOW = new Map([
  // Pencocokan nilai dari backend/data lama, bukan teks tampil.
  ["Akun sudah login", "pencocokan alias dari backend"],
  ["Pembaruan tersedia", "pemeriksaan awalan notice pembaruan"],
  // Kelas CSS / id internal.
  [" label-biru", "nama kelas CSS"],
  ["label-biru", "nama kelas CSS"],
  // Log console (tidak tampil ke pengguna).
  ["[prompt-terjadwal] gagal mengirim", "log console"],
  ["[render] gagal menampilkan layar:", "log console"],
  ["[boot] gagal membuka aplikasi:", "log console"],
  ["[boot] listener gagal didaftarkan:", "log console"],
  ["[boot] bootstrap gagal:", "log console"],
  // Nama file unduhan/ekspor (bukan teks UI; mengganti nama memutus
  // pengenalan file backup lama).
  ["dl-akun-backup-otomatis-", "awalan nama file backup otomatis"],
  ["gambar.png", "nama file bawaan berbagi gambar"],
  // Kata kunci protokol aksi Kontrol Desktop (JSON ke/dari AI).
  ["klik", "kata kunci protokol aksi"],
  ["gerak", "kata kunci protokol aksi"],
  ["ketik", "kata kunci protokol aksi"],
  ["tombol", "kata kunci protokol aksi"],
  ["gulir", "kata kunci protokol aksi"],
  ["selesai", "kata kunci protokol aksi"],
  ['"aksi"', "pencocokan blok JSON aksi"],
  // Id preset warna internal.
  ["hijau", "id preset warna"],
  ["biru", "id preset warna"],
  ["ungu", "id preset warna"],
  ["oranye", "id preset warna"],
  ["merah", "id preset warna"],
  // Nama bahasa itu sendiri di pemilih bahasa (selalu nama aslinya).
  ["Bahasa Indonesia", "nama bahasa di pemilih bahasa"],
  // Contoh sintaks variabel templat.
  ["<code>{{nama}}</code>", "contoh sintaks variabel templat"],
  // Nilai sisipan mention: sudah dipilih menurut bahasa aktif
  // (getLanguage() === "id" ? "semua" : "all").
  ["semua", "nilai sisipan mention menurut bahasa aktif"],
  [" (bawaan)", "akhiran yang dibuang dari nama preset warna"],
  // Pintasan cadangan templat (slug, bukan teks tampil).
  ["templat", "slug pintasan cadangan"],
  // Atribut accept file (daftar ekstensi).
  [
    ' accept=".txt,.md,.markdown,.json,.yaml,.yml,.toml,.xml,.csv,.log,.ts,.tsx,.js,.jsx,.rs,.py,.go,.java,.kt,.swift,.c,.cpp,.h,.css,.scss,.html,.sql,.sh,.zsh,.env,.conf,.ini"',
    "atribut accept file",
  ],
  // Alt logo = nama aplikasi.
  ['" src="/logos/app-logo.png" alt="DL Akun Manager" />', "alt nama aplikasi"],
]);

// Prompt instruksi Kontrol Desktop yang dikirim sebagai isi pesan grup
// ke AI pelaksana (bukan menu/modal/toast UI). Protokol aksinya tetap
// Bahasa Indonesia supaya perilaku AI tidak berubah; UI di sekitarnya
// (modal persetujuan, riwayat, toast) sudah lewat kamus.
const PROMPT_ALLOW_PREFIXES = [
  "Kamu TERHUBUNG ke komputer pengguna",
  "JANGAN bilang tidak bisa mengontrol desktop",
  "- Balas HANYA satu JSON aksi",
  "- Satu aksi per balasan",
  "Mulai sekarang: balas aksi pertamamu",
  "Balas HANYA satu JSON aksi, tanpa teks lain",
  "Bila ragu balas",
  "- Bila ragu atau layar belum jelas",
  "- Bila tugas sudah selesai",
  "ATURAN BALASAN (WAJIB):",
  "🖥️ [Kontrol Desktop — SESI AKTIF]",
  "Pesan ini khusus untuk",
  "sebagai pelaksana sesi.",
  "TUGAS PENGGUNA:",
  "TUGAS PENGGUNA tetap:",
  "Screenshot layar saat ini terlampir.",
  "Jendela aktif:",
  "- Format aksi yang diterima:",
  "Format lain yang diterima:",
  "). Perkirakan titik tengah elemen",
  "- Jangan menargetkan aplikasi daftar blokir:",
  ". Aksi ke sana ditolak sistem",
  "🖥️ [Kontrol Desktop] Balasan terakhirmu",
  "🖥️ [Kontrol Desktop] Sudah dilakukan:",
  ". Screenshot hasil terlampir.",
  "piksel. Balas hanya satu JSON aksi berikutnya.",
  "(kosong)",
  '{"aksi":"screenshot"}',
  '{"aksi":"klik"',
];

function bareAllowed(value) {
  if (BARE_ALLOW.has(value)) return true;
  return PROMPT_ALLOW_PREFIXES.some((p) => value.startsWith(p));
}

// Nilai English yang memang sama dengan Indonesia (nama diri, nama
// layanan, istilah yang sama di kedua bahasa).
const SAME_OK = new Set([
  "New York", "Los Angeles", "London", "Tokyo", "Shanghai", "G", "Nav",
  " · Web", "Pool: {0} · {1}", "Pool: {0}", "Web", "{0}", "{0} (2)",
  "Model", "Default", "Status", "Mode", "Reset", "Marimba",
  "[Manual] {0}", "platform.accountID", "Normal", "Reset: {0}",
  "> Status: {0}", "Label: {0}", "🏷️ Label", "Pink", "Backup",
  "Proxy: {0}", "Mode (2)", "Xiaodou", "Xiaodou · Doubao",
  "Reset token", "WeChat iLink", "AppID", "AppSecret",
  "DL Akun Manager (2)",
  // v0.7.22-ID: sama di kedua bahasa.
  "Browser", "Video", "Teal", "🧦 Proxy", "🔀 Proxy Pool", "Pool",
  "WireGuard", "🛡️ WireGuard (VPN)",
]);

check("kamus en/id sepasang, placeholder sama, id identitas", () => {
  const enKeys = Object.keys(english);
  const idKeys = Object.keys(indonesian);
  assert.deepEqual([...enKeys].sort(), [...idKeys].sort());
  for (const key of enKeys) {
    // Id identitas, kecuali kunci disambiguasi lama "X (2)"/"X (3)" yang
    // tampil sebagai "X" dan "5h {0}%" yang tampil "5j {0}%".
    const idExpected = key.replace(/ \(\d+\)$/, "");
    assert.ok(
      indonesian[key] === idExpected ||
        (key === "5h {0}%" && indonesian[key] === "5j {0}%"),
      `id bukan identitas: ${key} -> ${indonesian[key]}`
    );
    const ph = (s) => [...s.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort();
    assert.deepEqual(ph(english[key]), ph(key), `placeholder beda: ${key}`);
    if (english[key] === indonesian[key]) {
      assert.ok(SAME_OK.has(key), `English sama dengan Indonesia tanpa alasan: ${key}`);
    }
  }
  for (const key of SAME_OK) {
    assert.ok(key in english, `pengecualian basi (kunci hilang): ${key}`);
    assert.equal(
      english[key],
      indonesian[key],
      `pengecualian basi (sudah diterjemah): ${key}`
    );
  }
});

const srcFiles = readdirSync(new URL("src/", root))
  .filter((f) => f.endsWith(".ts"))
  .map((f) => `src/${f}`);

function scanFile(rel) {
  const src = read(rel);
  const sf = ts.createSourceFile(rel, src, ts.ScriptTarget.Latest, true);
  const line = (p) => sf.getLineAndCharacterOfPosition(p).line + 1;
  const wrapped = new Set();
  const literalKeys = [];
  const visitMark = (n) => {
    if (
      ts.isCallExpression(n) &&
      /^(t|tHtml)$/.test(n.expression.getText(sf)) &&
      n.arguments.length
    ) {
      const collect = (x) => {
        if (ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) {
          wrapped.add(x);
          literalKeys.push({ key: x.text, line: line(x.getStart(sf)) });
        }
        if (ts.isTemplateExpression(x)) {
          literalKeys.push({
            key: null,
            line: line(x.getStart(sf)),
            template: true,
          });
        }
        if (ts.isCallExpression(x)) {
          // Panggilan non-t (mis. t(preset.name.replace(" (bawaan)", "")),
          // t(connectionModeLabel("direct"))) = nilai dinamis, argumennya
          // bukan kunci kamus.
          if (/^(t|tHtml)$/.test(x.expression.getText(sf)) && x.arguments.length) {
            collect(x.arguments[0]);
          }
          return;
        }
        if (
          ts.isBinaryExpression(x) &&
          /^(===|!==|==|!=)$/.test(x.operatorToken.getText(sf))
        ) {
          return;
        }
        ts.forEachChild(x, collect);
      };
      collect(n.arguments[0]);
    }
    ts.forEachChild(n, visitMark);
  };
  visitMark(sf);

  const bare = [];
  const visit = (n) => {
    if (
      (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) &&
      !wrapped.has(n)
    ) {
      const v = n.text;
      const parent = n.parent;
      const skipType =
        parent &&
        (ts.isLiteralTypeNode(parent) ||
          ts.isImportDeclaration(parent) ||
          ts.isExportDeclaration(parent) ||
          (ts.isPropertyAssignment(parent) && parent.name === n));
      // String telanjang yang merupakan kunci kamus = label dinamis yang
      // ditampilkan lewat t(variabel) (mode koneksi, preset, PIN, hari…).
      if (
        !skipType &&
        v.length >= 3 &&
        MARK.test(v) &&
        !(v in english) &&
        !bareAllowed(v)
      ) {
        bare.push({ value: v, line: line(n.getStart(sf)) });
      }
    }
    if (ts.isTemplateExpression(n)) {
      for (const part of [n.head.text, ...n.templateSpans.map((s) => s.literal.text)]) {
        const cands = [];
        for (const m of part.matchAll(/>([^<]+)</g)) cands.push(m[1]);
        for (const m of part.matchAll(
          /(?:placeholder|title|aria-label|alt)="([^"]*)"/g
        )) {
          cands.push(m[1]);
        }
        if (!part.includes("<")) cands.push(part);
        for (const raw of cands) {
          const cand = raw.trim();
          if (
            cand.length >= 3 &&
            MARK.test(cand) &&
            !(cand in english) &&
            !bareAllowed(cand)
          ) {
            bare.push({ value: cand, line: line(n.getStart(sf)) });
          }
        }
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return { literalKeys, bare };
}

check("semua kunci t()/tHtml() literal ada di kamus", () => {
  const missing = [];
  for (const rel of srcFiles) {
    const { literalKeys } = scanFile(rel);
    for (const { key, line, template } of literalKeys) {
      if (template) {
        missing.push(`${rel}:${line} template literal di t() (pakai kunci {0})`);
      } else if (key && !(key in english)) {
        missing.push(`${rel}:${line} ${JSON.stringify(key)}`);
      }
    }
  }
  assert.deepEqual(missing, [], `kunci bocor:\n${missing.join("\n")}`);
});

check("tidak ada string UI Indonesia telanjang di luar kamus", () => {
  const leaks = [];
  for (const rel of srcFiles) {
    // src/i18n.ts adalah kamusnya sendiri (peta backend en/id).
    if (rel === "src/i18n.ts") continue;
    const { bare } = scanFile(rel);
    for (const { value, line } of bare) {
      leaks.push(`${rel}:${line} ${JSON.stringify(value)}`);
    }
  }
  assert.deepEqual(leaks, [], `string bocor:\n${leaks.join("\n")}`);
});

check("string native Kotlin/Swift di luar text(en, id) bersih", () => {
  const stripTextCalls = (txt) => {
    let res = "";
    let idx = 0;
    const pat = /(?:AccountSessionLanguage\.)?text\s*\(/g;
    let m;
    while ((m = pat.exec(txt)) !== null) {
      res += txt.slice(idx, m.index);
      let depth = 1;
      let j = pat.lastIndex;
      while (j < txt.length && depth) {
        if (txt[j] === '"') {
          j += 1;
          while (j < txt.length && txt[j] !== '"') {
            if (txt[j] === "\\") j += 1;
            j += 1;
          }
        } else if (txt[j] === "(") depth += 1;
        else if (txt[j] === ")") depth -= 1;
        j += 1;
      }
      res += "text()" + "\n".repeat(txt.slice(m.index, j).match(/\n/g)?.length ?? 0);
      idx = j;
      pat.lastIndex = j;
    }
    return res + txt.slice(idx);
  };
  const dirs = [
    "src-tauri/plugins/account-session/android/src/main/java/com/dl/akunmanager/",
    "src-tauri/plugins/account-session/ios/Sources/",
  ];
  const leaks = [];
  for (const dir of dirs) {
    for (const f of readdirSync(new URL(dir, root))) {
      if (!/\.(kt|swift)$/.test(f)) continue;
      const txt = stripTextCalls(read(dir + f));
      txt.split("\n").forEach((ln, i) => {
        const code = ln.replace(/\/\/.*$/, "");
        for (const m of code.matchAll(/"((?:[^"\\]|\\.)*)"/g)) {
          const v = m[1];
          // Target penggantian localizeTitle (kedua bahasa ditangani).
          if (v === "Akun yang sudah login") continue;
          if (v.length >= 3 && MARK.test(v)) {
            leaks.push(`${dir}${f}:${i + 1} ${JSON.stringify(v)}`);
          }
        }
      });
    }
  }
  assert.deepEqual(leaks, [], `string native bocor:\n${leaks.join("\n")}`);
});

check("backend Rust tahu bahasa UI untuk notifikasi sistem", () => {
  assert.match(read("src-tauri/src/lib.rs"), /mgr\.set_ui_language\(/);
  assert.match(read("src-tauri/src/session_manager.rs"), /ui_english: AtomicBool/);
});

check("mode English: contoh screenshot + fitur baru terjemah", () => {
  const before = getLanguage();
  try {
    setLanguage("en");
    assert.equal(t("Tampilan — tema"), "Appearance — theme");
    assert.equal(t("Warna aksen"), "Accent color");
    assert.equal(
      t(
        "Mengubah warna utama aplikasi: tombol Kirim, chip aktif, ikon tab Saya, tautan, dan indikator aktif — tema gelap maupun terang. Tersimpan di perangkat ini saja."
      ),
      "Changes the app's main color: the Send button, active chips, the Me tab icon, links, and active indicators — in both dark and light themes. Stored on this device only."
    );
    assert.equal(t("Kontrol Desktop"), "Desktop Control");
    assert.equal(t("Prompt Terjadwal"), "Scheduled Prompts");
    assert.equal(t("🌐 Langsung"), "🌐 Direct");
    assert.equal(t("Galeri media grup"), "Group media gallery");
    assert.equal(t("Senin"), "Monday");
    assert.equal(t("Mei"), "May");
    assert.equal(
      describeDesktopAction({ aksi: "klik", x: 5, y: 7 }),
      "Click at (5, 7)"
    );
    // Pesan backend bertemplate + exact.
    assert.equal(tBackend("UUID akun tidak valid"), "Invalid account UUID");
    assert.equal(
      tBackend("Tidak menemukan akun Cue yang sesuai"),
      "Could not find the matching Cue account"
    );
    assert.equal(
      tBackend("Gagal membuka folder: izin ditolak"),
      "Failed to open folder: izin ditolak"
    );
    assert.equal(tBackend("Grup Keluarga selesai"), "Group Keluarga finished");
  } finally {
    setLanguage(before);
  }
});

check("mode Indonesia: teks persis seperti sebelumnya", () => {
  const before = getLanguage();
  try {
    setLanguage("id");
    assert.equal(t("Tampilan — tema"), "Tampilan — tema");
    assert.equal(t("Warna aksen"), "Warna aksen");
    assert.equal(t("Kontrol Desktop"), "Kontrol Desktop");
    assert.equal(t("🌐 Langsung"), "🌐 Langsung");
    assert.equal(t("Senin"), "Senin");
    assert.equal(
      describeDesktopAction({ aksi: "klik", x: 5, y: 7 }),
      "Klik di (5, 7)"
    );
    assert.equal(tBackend("UUID akun tidak valid"), "UUID akun tidak valid");
    assert.equal(tBackend("Grup Keluarga selesai"), "Grup Keluarga selesai");
  } finally {
    setLanguage(before);
  }
});

console.log(`\n${passed} tes i18n lolos`);
