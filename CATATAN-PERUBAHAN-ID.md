# Catatan Perubahan — DL Akun Manager v0.6.1-ID

Basis: Multi-Agent Account Manager v0.6.0 + patch Bahasa Indonesia (yang aslinya dibuat untuk v0.5.1, di-port ke v0.6.0).

## Yang diubah

### 1. Bahasa Indonesia penuh (default)
- `src/locales/id.ts` (BARU, 1.232 kunci): seluruh katalog UI diterjemahkan, termasuk 209 kunci fitur baru v0.6.0 (Buku Catatan Global, saluran pesan eksternal WeChat iLink / Bot QQ, Pendamping Chrome, proxy dinamis, mode ringan massal, sinkronisasi multi-backend).
- `src/i18n.ts`: dukungan bahasa `id`, default bahasa menjadi Bahasa Indonesia (sistem `id`/`in` → Indonesia, `zh` → Mandarin, lainnya → Indonesia), judul aplikasi selalu "DL Akun Manager". Ditambah `BACKEND_EXACT_ID` (168 entri) dan `BACKEND_PATTERN_ID` (62 aturan) supaya pesan dari backend Rust — kuota, sinkronisasi, error login, dan lain-lain — juga tampil Bahasa Indonesia, bukan Inggris. Bila satu kunci Indonesia belum ada, fallback-nya Inggris, bukan Mandarin.
- `src/main.ts`: opsi Bahasa Indonesia di Pengaturan → Bahasa Antarmuka; perbaikan kecil dari patch (penyebutan `@semua` tidak lagi tertukar saat bahasa Inggris aktif).
- Native Android/iOS (`plugins/account-session`): plumbing bahasa dari boolean `english` menjadi string `language` (`zh-CN`/`en`/`id`), dan 148 teks native (layar login akun, unduhan, pemindai QR) diberi padanan Indonesia. Preferensi bahasa lama (boolean) dimigrasikan otomatis.
- Ekstensi Chrome (`browser-extension/`): katalog `id` baru, `I18N.id` di sidepanel (73 kunci), `trBg` 3-bahasa di background, dan overlay pengambilalihan halaman kini berbahasa Indonesia secara default.

### 2. Layout pindah akun yang lebih dinamis
- **Bilah Pindah Cepat** (`src/main.ts` + `src/styles.css`): chip semua akun di atas daftar (desktop tab Pesan & Kontak, mobile tab Pesan & Kontak). Klik chip = pindah akun (memakai jalur pindah yang sama dengan klik baris akun). Titik warna = status akun. Tombol ‹ › = akun sebelumnya/berikutnya (berputar). Akun yang di-pin tampil paling depan. Pilihan filter tersimpan di `localStorage` (`dl_akun_filter_v1`, `dl_akun_compact_v1`).
- **Filter cepat**: Semua akun / Siap dipakai / Kuota menipis / Perlu login — berlaku untuk bilah dan daftar akun.
- **Tampilan ringkas**: kelas `dl-compact` di kolom tengah desktop; baris akun lebih padat dan baris meta kuota ekstra disembunyikan.
- **Skill bawaan grup** dilokalkan ke instruksi AI Bahasa Indonesia (Jawaban Super Ringkas, Tinjauan Arsitektur dan Risiko, Periksa Silang Fakta). Grup lama yang sudah memakai skill tersebut masih menyimpan instruksi lama sampai skill-nya ditambah ulang dari preset.

### 3. Rebrand ke DL Akun Manager
- `productName` di `tauri.conf.json`, judul `index.html`, judul dokumen di `i18n.ts`, teks tray, nama paket npm (`dl-akun-manager`), dan semua string user-visible (aplikasi, ekstensi, overlay) menjadi "DL Akun Manager". Versi naik ke **0.6.1**.
- Pemeriksaan update (`src-tauri/src/updater.rs`) kini mengarah ke repo `mamatreborn/DL-Akun-Manager`.

### 4. Fitur Komunitas AI dihapus
- Dihapus: modal komunitas + tombolnya (desktop rail, mobile Saya, footer modal update), modal sponsor + tombolnya, command Rust `get_community_qr` beserta seluruh kode komunitas di `updater.rs`, interface `CommunityQrInfo`, permission `get_community_qr`, file `community.json`, gambar QR komunitas & sponsor, dan 30 kunci locale komunitas/sponsor.
- Satu pola regex backend lama tentang komunitas masih tersisa di `src/i18n.ts` (hanya pola pencocokan pesan lama, tidak pernah dipicu karena backend tidak lagi mengirim pesan itu).

### 5. Identifier, kunci storage, dan skema baru
- Identifier aplikasi menjadi **`com.dl.akunmanager`** (`tauri.conf.json`, folder data desktop di `lib.rs`, bundle ID relay Cue di `platform.rs`, namespace plugin Android `com.dl.akunmanager.session`, nama activity di `AndroidManifest.xml`, registrasi plugin di Rust, dan folder/paket Kotlin `com/dl/akunmanager`). Nama paket Cargo menjadi `dl-akun-manager`, library Rust `dl_akun_manager_lib`, dan `scripts/build-ios-ipa.sh` disesuaikan (path `.a`, nama `.xcodeproj`, dan target). Folder install Windows (NSIS) menjadi `DL Akun Manager`.
- Kunci penyimpanan bahasa menjadi **`dl.akunmanager_language`** (`src/i18n.ts`), dengan migrasi sekali dari kunci lama `maam_language`. Kunci bahasa native iOS menjadi `dl.akunmanager_ui_language` (fallback ke `maam_ui_language`).
- Skema konfigurasi sinkronisasi cloud menjadi **`dl.akunmanager-cloud-cfg://`** (`CLOUD_SYNC_CFG_PREFIX` di `sync_bundle.rs`, pengecekan di `src/main.ts`, dan kunci locale). Kode lama `maam-cloud-cfg://` tetap diterima saat impor (prefix lama + kunci bahasa lama hanya ada sebagai shim migrasi, bukan identitas aktif).
- Semua referensi repo menjadi **`mamatreborn/DL-Akun-Manager`** (URL updater, README, dan catatan ini). Workflow release memakai `${GITHUB_REPOSITORY}` sehingga mengikuti nama repo baru secara otomatis.

## Yang sengaja TIDAK diubah (dan alasannya)
- **Relay sinkronisasi default `https://sync.ldjx7.qzz.io`**: masih server pengembang asli; bisa diganti atau self-host lewat `relay-worker/` bila diinginkan.
- **Kunci storage internal lain** (`diehao_bridge_config`, `maam_cached_quota_*`, dsb.): dipertahankan agar pengaturan & sinkronisasi lama tetap terbaca. Yang diganti hanya kunci bahasa dan skema konfigurasi cloud (keduanya dengan migrasi/fallback).
- **Tangkapan layar di `docs/screenshots/`**: masih dari v0.6.0 (tampilan lama).

## Yang sudah diverifikasi di sini
- `npm run build` (tsc + vite) **lolos tanpa error**; bundle hasil build mengandung string Indonesia baru ("Pindah Cepat", "Tampilan ringkas", "Semua akun", dst.) dan "DL Akun Manager"; tidak mengandung `get_community_qr`, nomor grup QQ, atau URL komunitas.
- Kunci `en.ts` dan `id.ts` **identik (1.232 kunci)**; semua 1.180 pemakaian `t()` literal di `main.ts` tercakup di kedua katalog; tidak ada nilai Indonesia yang masih Mandarin.
- Semua file JS ekstensi lolos `node --check`; semua JSON valid.
- **Belum diverifikasi di sini (tidak ada toolchain-nya): kompilasi Rust, build Android/iOS.** Jalur verifikasi yang benar adalah GitHub Actions (workflow "Build installers") — sama seperti build debug v0.5.1 yang sudah Vivi buktikan. Bila build Actions gagal di file Rust/Kotlin/Swift, kirim log error-nya dan akan diperbaiki.
