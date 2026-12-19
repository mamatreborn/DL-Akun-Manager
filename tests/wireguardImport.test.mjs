// Unit test impor file .conf WireGuard (v0.7.9).
// Jalankan: node tests/wireguardImport.test.mjs
// (Node >= 22.6 mengimpor .ts langsung lewat type stripping.)
import assert from "node:assert/strict";
import {
  WIREGUARD_IMPORT_MAX_BYTES,
  checkWireguardImportFileSize,
  decodeWireguardImportBytes,
} from "../src/wireguardImport.ts";

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

const enc = new TextEncoder();
const SAMPLE =
  "[Interface]\nPrivateKey = abc=\nAddress = 10.2.0.2/32\n\n[Peer]\nPublicKey = def=\nEndpoint = host:51820\nAllowedIPs = 0.0.0.0/0\n";

check("file teks .conf valid diterima apa adanya", () => {
  const res = decodeWireguardImportBytes(enc.encode(SAMPLE));
  assert.equal(res.ok, true);
  assert.equal(res.text, SAMPLE);
});

check("CRLF dan tab dipertahankan", () => {
  const text = "[Interface]\r\n\tPrivateKey = abc=\r\n";
  const res = decodeWireguardImportBytes(enc.encode(text));
  assert.equal(res.ok, true);
  assert.equal(res.text, text);
});

check("BOM UTF-8 dibuang, isi tetap", () => {
  const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...enc.encode(SAMPLE)]);
  const res = decodeWireguardImportBytes(bytes);
  assert.equal(res.ok, true);
  assert.equal(res.text, SAMPLE);
});

check("UTF-16LE ber-BOM (editor Windows) diterima", () => {
  const bytes = new Uint8Array(2 + SAMPLE.length * 2);
  bytes[0] = 0xff;
  bytes[1] = 0xfe;
  for (let i = 0; i < SAMPLE.length; i += 1) {
    bytes[2 + i * 2] = SAMPLE.charCodeAt(i) & 0xff;
    bytes[3 + i * 2] = SAMPLE.charCodeAt(i) >> 8;
  }
  const res = decodeWireguardImportBytes(bytes);
  assert.equal(res.ok, true);
  assert.equal(res.text, SAMPLE);
});

check("file kosong / hanya spasi ditolak", () => {
  assert.equal(decodeWireguardImportBytes(new Uint8Array(0)).ok, false);
  assert.equal(decodeWireguardImportBytes(enc.encode("  \n\n")).ok, false);
  assert.match(checkWireguardImportFileSize(0), /kosong/);
});

check("file terlalu besar (>64 KB) ditolak sebelum dibaca", () => {
  assert.match(
    checkWireguardImportFileSize(WIREGUARD_IMPORT_MAX_BYTES + 1),
    /terlalu besar/
  );
  assert.equal(checkWireguardImportFileSize(WIREGUARD_IMPORT_MAX_BYTES), null);
  const big = enc.encode("a".repeat(WIREGUARD_IMPORT_MAX_BYTES + 1));
  const res = decodeWireguardImportBytes(big);
  assert.equal(res.ok, false);
  assert.match(res.error, /terlalu besar/);
});

check("file biner (byte tidak sah UTF-8) ditolak bukan teks", () => {
  const res = decodeWireguardImportBytes(
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0xfe, 0x00, 0x01])
  );
  // 0xff 0xfe di tengah bukan BOM awal; dekode UTF-8 gagal.
  assert.equal(res.ok, false);
});

check("byte NUL / karakter kontrol ditolak bukan teks", () => {
  const withNul = new Uint8Array([...enc.encode("[Interface]\n"), 0, 1, 2]);
  const res = decodeWireguardImportBytes(withNul);
  assert.equal(res.ok, false);
  assert.match(res.error, /bukan file teks/);
});

check("teks bukan config WireGuard tetap lolos impor (validasi sama seperti tempel manual: parse backend saat simpan)", () => {
  const res = decodeWireguardImportBytes(enc.encode("halo dunia\n"));
  assert.equal(res.ok, true);
  assert.equal(res.text, "halo dunia\n");
});

console.log(`\n${passed} tes lolos`);
