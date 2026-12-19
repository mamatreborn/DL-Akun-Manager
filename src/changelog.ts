// v0.7.10-ID: catatan perubahan di aplikasi (Pengaturan → Tentang)
// dibaca dari SATU sumber yang sama dengan repo:
// CATATAN-PERUBAHAN-ID.md diimpor apa adanya (?raw di main.ts) lalu
// diurai di sini. Jadi isi di aplikasi tidak bisa basi lagi selama
// file catatan diperbarui tiap rilis seperti biasa — tidak ada lagi
// daftar <li> tulisan tangan di main.ts (itu yang tertinggal di era
// 0.6.8 sampai v0.7.8).
//
// Format yang diurai (format file yang sudah berjalan):
//   ## v0.7.10-ID — judul rilis
//   - butir perubahan (boleh **tebal**, `kode`, emoji — dibersihkan
//     untuk tampilan aplikasi)
export interface ChangelogSection {
  version: string;
  title: string;
  items: string[];
}

function cleanMarkdownText(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\uFE0F\u200D]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseChangelogSections(markdown: string): ChangelogSection[] {
  const sections: ChangelogSection[] = [];
  let current: ChangelogSection | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^##\s+v(\d+\.\d+\.\d+)-ID\s*[—–-]\s*(.+)$/);
    if (heading) {
      current = {
        version: heading[1],
        title: cleanMarkdownText(heading[2]),
        items: [],
      };
      sections.push(current);
      continue;
    }
    if (!current) continue;
    const bullet = line.match(/^-\s+(.+)$/);
    if (bullet) {
      const item = cleanMarkdownText(bullet[1]);
      if (item) current.items.push(item);
      continue;
    }
    // Baris lanjutan butir (menjorok) ditempel ke butir terakhir.
    const continuation = line.match(/^\s{2,}(\S.*)$/);
    if (continuation && current.items.length > 0) {
      const extra = cleanMarkdownText(continuation[1]);
      if (extra) {
        current.items[current.items.length - 1] += ` ${extra}`;
      }
    }
  }
  return sections.filter((section) => section.items.length > 0);
}

function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((part) => Number(part) || 0);
  const pb = b.split(".").map((part) => Number(part) || 0);
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

// Bagian yang ditampilkan di aplikasi: versi berjalan dan beberapa
// versi sebelumnya (paling baru dulu), tidak pernah versi yang lebih
// baru dari aplikasi yang terpasang.
export function changelogSectionsForVersion(
  markdown: string,
  currentVersion: string,
  limit = 4
): ChangelogSection[] {
  return parseChangelogSections(markdown)
    .filter((section) => compareVersions(section.version, currentVersion) <= 0)
    .slice(0, limit);
}
