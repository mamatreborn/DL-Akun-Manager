// Unit test catatan perubahan satu sumber (v0.7.10).
// Jalankan: node tests/changelog.test.mjs
// (Node >= 22.6 mengimpor .ts langsung lewat type stripping.)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  parseChangelogSections,
  changelogSectionsForVersion,
} from "../src/changelog.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

const sample = [
  "# Catatan Perubahan — DL Akun Manager v0.7.10-ID",
  "",
  "## v0.7.10-ID — ikon seragam + catatan sinkron",
  "",
  "- **Ikon Saya satu warna**: emoji berwarna diganti ikon garis.",
  "- Catatan dibaca dari `CATATAN-PERUBAHAN-ID.md`.",
  "",
  "---",
  "",
  "# Catatan Perubahan — DL Akun Manager v0.7.9-ID",
  "",
  "## v0.7.9-ID — impor .conf",
  "",
  "- **📁 Impor file .conf WireGuard**: tombol baru.",
].join("\n");

check("urai bagian + butir, markdown dan emoji dibersihkan", () => {
  const sections = parseChangelogSections(sample);
  assert.equal(sections.length, 2);
  assert.equal(sections[0].version, "0.7.10");
  assert.equal(sections[0].items.length, 2);
  assert.match(sections[0].items[0], /^Ikon Saya satu warna:/);
  assert.match(sections[0].items[1], /CATATAN-PERUBAHAN-ID\.md/);
  assert.doesNotMatch(sections[1].items[0], /📁|\*\*/);
});

check("hanya versi <= versi berjalan, dibatasi jumlahnya", () => {
  const sections = changelogSectionsForVersion(sample, "0.7.9", 4);
  assert.deepEqual(
    sections.map((s) => s.version),
    ["0.7.9"]
  );
  assert.equal(changelogSectionsForVersion(sample, "0.7.10", 1).length, 1);
});

// Penjaga sinkron rilis: bagian teratas CATATAN-PERUBAHAN-ID.md harus
// sama dengan versi package.json (empat tempat versi disinkronkan
// manual tiap rilis) dan DL_APP_VERSION di main.ts, supaya judul +
// isi catatan di aplikasi selalu versi berjalan.
check("catatan repo sinkron dengan versi aplikasi", () => {
  const md = readFileSync(
    new URL("../CATATAN-PERUBAHAN-ID.md", import.meta.url),
    "utf8"
  );
  const pkg = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8")
  );
  const mainTs = readFileSync(
    new URL("../src/main.ts", import.meta.url),
    "utf8"
  );
  const appVersion = mainTs.match(/DL_APP_VERSION = "([^"]+)"/)?.[1];
  assert.equal(appVersion, pkg.version);
  const sections = changelogSectionsForVersion(md, pkg.version, 4);
  assert.ok(sections.length >= 1, "tidak ada bagian catatan terbaca");
  assert.equal(sections[0].version, pkg.version);
  assert.ok(sections[0].items.length >= 1);
});

console.log(`\n${passed} tes lolos`);
