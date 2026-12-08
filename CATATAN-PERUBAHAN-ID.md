# Catatan Perubahan — DL Akun Manager v0.6.2-ID

Basis: v0.6.1-ID. Versi naik ke **0.6.2** (`package.json`, `tauri.conf.json`, `Cargo.toml`). Hanya yang Vivi minta yang diubah — tidak ada fitur baru lain.

## v0.6.2-ID — yang diubah

### 1. Bahasa Mandarin dihapus, hanya Inggris & Indonesia (default Indonesia)
- Web (`src/i18n.ts`, `src/main.ts`): `AppLanguage` kini hanya `"en" | "id"`. Opsi Mandarin di Pengaturan → Bahasa Antarmuka dihapus. Bahasa lama `zh-CN`/`zh` (tersimpan maupun dari sistem) dialihkan otomatis ke Indonesia. Default selalu Indonesia, apa pun bahasa sistem.
- Native Android (`AccountSessionPlugin.kt`, `AccountWebActivity.kt`, `QrScannerActivity.kt`) & iOS (`AccountSessionPlugin.swift`, `AccountWebViewController.swift`, `QrScannerViewController.swift`): `AccountSessionLanguage.text()` kini hanya `(english, indonesian)` — argumen Mandarin dihapus dari ~137 pemanggilan. Bahasa sistem Mandarin → Indonesia, preferensi lama `zh-CN` → Indonesia, default Indonesia. `localizeTitle` kini menerjemahkan judul untuk Indonesia juga (`已登录账号` → "Akun yang sudah login").
- Rust (`src-tauri/src/lib.rs`): `set_app_language` hanya menerima `en`/`id`; teks tray fallback kini Indonesia.
- Ekstensi Chrome: folder `_locales/zh_CN` dihapus, katalog `zh` di `sidepanel.js` dihapus, `trBg(zh, en, id)` → `trBg(en, id)`, tombol ganti bahasa di sidepanel hanya berputar ID ↔ EN, overlay pengambilalihan hanya ID/EN. Semua file ekstensi lolos `node --check`, tanpa satu baris Mandarin pun.
- `src-tauri/src/browser_bridge.rs`: entri `_locales/zh_CN` dihapus dari daftar locale yang dibundel.

### 2. Notifikasi full Bahasa Indonesia
- Rust (`src-tauri/src/session_manager.rs`): judul/isi notifikasi sistem kini Indonesia di sumbernya — tes notifikasi ("DL Akun Manager · Tes Notifikasi" / "Notifikasi balasan AI telah diaktifkan"), peringatan kesehatan akun (sesi kedaluwarsa, kuota habis, Cookie kedaluwarsa), dan placeholder pratinjau balasan ("Balasan baru diterima", "[Balasan gambar/lampiran diterima]"). `APP_TITLE` "叠号" → "DL Akun Manager".
- `src/i18n.ts`: `tBackend()` kini menerjemahkan pesan backend berbahasa Indonesia ke English bila bahasa yang dipilih English (peta ID→EN), dan ditambah 17 entri ID + 27 entri EN — termasuk semua pesan error simpan proxy pool dan pesan notifikasi lama — supaya toast/notifikasi tidak pernah lagi menampilkan Mandarin mentah.
- **Pengaturan Pool Proxy saat disimpan**: setelah `save_proxy_pool` berhasil, kini muncul toast "Kumpulan proxy \"{nama}\" berhasil disimpan" (atau "Proxy pool \"{nama}\" saved" bila bahasa English). Error simpan (nama kosong, tidak ada node, dll.) juga sudah diterjemahkan di `BACKEND_EXACT_ID/EN`.
- Catatan: string Mandarin masih ada sebagai **kunci lookup internal** (bukan bahasa yang bisa dipilih) di `src/locales/*.ts` dan `src/i18n.ts`, serta label internal quota-hook (`每日上限`, `今天…重置`, dst.) di Rust/Kotlin/Swift — semuanya selalu diterjemahkan lewat `t()`/`tBackend()` sebelum tampil, dan katalog EN/ID kini identik (1.234 kunci). Parameter protokol ke penyedia (mis. `locale: zh-CN` di `protocol_cue.rs` / `protocol_xiaodou.rs`) sengaja tidak diubah karena itu bahasa yang diminta API penyedia, bukan bahasa tampilan.

### 3. Tombol Tampilan ringkas diperbaiki
- Penyebab: kelas `dl-compact` dulu hanya ditempel di kolom tengah desktop, sementara tombolnya juga tampil di mobile — di HP diklik pun tidak ada yang berubah, dan di desktop tab Pool/Catatan tombolnya hilang.
- Perbaikan: kelas `dl-compact` kini ditempel di root shell (`desktop-shell` dan `mobile-shell`), plus aturan CSS baru untuk baris chat mobile, baris akun, chip Bilah Pindah Cepat, dan header grup — jadi tombolnya berpengaruh di semua tab, desktop maupun mobile. Label dan penyimpanan pilihan (`dl_akun_compact_v1`) tidak berubah.

### 4. Tombol Ganti Akun di atas, saat di dalam chat (Android & iOS)
- Web: tombol "⇄ Ganti Akun" di header chat langsung (desktop & mobile) dan di header stage webview desktop — diklik membuka popover daftar akun (status dot sama seperti Bilah Pindah Cepat); klik akun langsung pindah via jalur `switch_account` yang sama, popover tertutup otomatis.
- Native Android (`AccountWebActivity.kt`) & iOS (`AccountWebViewController.swift`): tombol "⇄ Ganti Akun" baru di header webview akun, di samping tombol muat ulang — diklik kembali ke daftar akun (aksi yang sama dengan tombol kembali). Tombol kembali lama tetap ada.
- Chat grup tidak ditambah tombol ini: ganti akun di grup ambigu (grup berisi banyak akun), jadi hanya chat langsung (satu akun) yang mendapatkannya.

### 5. Kunci storage internal diubah ke DL Akun Manager (dengan migrasi)
- `diehao_bridge_config` → `dl.akunmanager_bridge_config`, `diehao_ext_auto_reload` → `dl.akunmanager_ext_auto_reload`, `diehao_ext_dismissed_ver` → `dl.akunmanager_ext_dismissed_ver`, `diehao_panel_lang` → `dl.akunmanager_panel_lang`, `diehao-bridge-keepalive` → `dl.akunmanager-bridge-keepalive`, `diehao_reload_snapshot` → `dl.akunmanager_reload_snapshot`, `diehao_selected_account` → `dl.akunmanager_selected_account`, `diehao_panel_mode` → `dl.akunmanager_panel_mode`.
- `maam_unread_counts_v1` → `dl.akunmanager_unread_counts_v1`, `maam_theme_mode` → `dl.akunmanager_theme_mode`, `maam_desktop_sidebar_layout_v1` → `dl.akunmanager_desktop_sidebar_layout_v1`, `maam_chat_platform_filter_v1` → `dl.akunmanager_chat_platform_filter_v1`, `maam_sync_relay_url` → `dl.akunmanager_sync_relay_url`, `maam.mobile/desktop.*` → `dl.akunmanager.mobile/desktop.*`, `maam_ui_prefs` (Android) → `dl.akunmanager_ui_prefs`.
- Cache & hook webview: `__maam_cached_quota__` → `__dlakunmanager_cached_quota__`, `__maam_cached_quota_detail_v2__` → `__dlakunmanager_cached_quota_detail_v2__`, `__maam_typed_identity__`/`__maam_typed_phone__` → `__dlakunmanager_*`, semua global `window.__maam*` → `window.__dlakunmanager*` (Rust, Kotlin, Swift konsisten), folder profil iOS `maam_ios16_profiles` → `dlakunmanager_ios16_profiles`.
- Migrasi: web (`src/i18n.ts`) menyalin nilai lama ke kunci baru saat pertama dibuka; ekstensi (`background.js`, `sidepanel.js`) melakukan hal yang sama untuk kunci `diehao_*`; Android membaca prefs lama sekali; iOS memindahkan folder profil lama ke folder baru. Cache kuota lama tidak dimigrasikan (hanya cache — akan diambil ulang otomatis).
- Sengaja **tidak** diubah: format cadangan `.maam`, skema `maam-sync://`, dan prefix impor lama `maam-cloud-cfg://` (tetap diterima) — itu format/kompatibilitas antar-perangkat, bukan kunci storage; menggantinya akan memutus sinkronisasi dengan perangkat lain yang masih v0.6.1. Kunci `diehao` di `im_channel.rs` (`$browser`/`$device`) juga tidak diubah karena itu identitas perangkat ke layanan eksternal, bukan storage.

### 6. Nama aplikasi → DL Akun Manager & ikon baru (gambar referensi Vivi)
- Semua "叠号" yang tampil ke pengguna diganti "DL Akun Manager" (`session_manager.rs`, `platform.rs` termasuk `DL Akun Manager.app` dan `CFBundleName`, `im_channel.rs`, `browser_bridge.rs`). Nama produk di `tauri.conf.json` sudah "DL Akun Manager" sejak v0.6.1 dan tidak berubah.
- Ikon baru dari gambar referensi Vivi (gembok berlian biru, `1796718258859_2.jpg`, di-crop persegi tengah lalu 1024px): `public/logos/app-logo.png` (logo di dalam aplikasi + favicon), `src-tauri/icons/icon.png` + seluruh set Tauri digenerate ulang dengan `tauri icon` (desktop 32/64/128/256, `.ico`, `.icns`, Windows Square/Store, Android mipmap `ic_launcher`/`ic_launcher_round`/`ic_launcher_foreground` semua densitas, iOS AppIcon semua ukuran, warna latar iOS hitam), `src-tauri/icons/android-foreground.png`, dan ikon ekstensi Chrome 32/64/128.

## Yang sudah diverifikasi di sini
- `npm run build` (tsc + vite) **lolos**; katalog `en.ts` dan `id.ts` **identik (1.234 kunci)**; bundle hasil build mengandung "Ganti Akun" dan "Kumpulan proxy", tidak mengandung "简体中文".
- Semua file JS ekstensi lolos `node --check`; semua file JSON valid; folder `_locales` ekstensi kini hanya `en` dan `id`.
- **Belum diverifikasi di sini (tidak ada toolchain-nya): kompilasi Rust, build Android/iOS.** Jalur verifikasi yang benar adalah GitHub Actions (workflow "Build installers") — sama seperti v0.6.1. Bila build Actions gagal di file Rust/Kotlin/Swift, kirim log error-nya dan akan diperbaiki.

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

## Perbaikan workflow Android (2026-12-08, setelah push pertama)
- Run GitHub Actions pertama untuk repo baru (`48002310103`) gagal di job Android: `error: failed to write to '.../target/aarch64-linux-android/debug/build/dl-akun-manager/.../full.rmeta': No space left on device (os error 28)`. Bukan salah kode — Rust ter-compile (hanya 9 warning), tapi disk runner Ubuntu habis saat menulis file sementara; build sudah mencoba 3 kali (retry) dan tetap gagal karena disknya penuh.
- Perbaikan: langkah baru **"Free disk space"** di awal job `android` pada `.github/workflows/release.yml` — menghapus `/usr/share/dotnet`, `/opt/ghc`, `/opt/hostedtoolcache/CodeQL`, `/usr/local/share/boost`, dan image Docker yang tidak terpakai, sebelum checkout. SDK/NDK Android yang sudah terpasang tidak disentuh (workflow menginstal sendiri yang dibutuhkannya).
