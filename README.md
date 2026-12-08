# DL Akun Manager

**DL Akun Manager** adalah aplikasi pengelola banyak akun AI dalam satu tempat — pindah akun cepat, tiap akun terisolasi, dan semua bisa dipakai bareng dalam satu grup chat. Dibangun dengan Tauri 2 untuk macOS, Windows, Android, dan iOS.

Versi ini (**v0.6.3-ID**) adalah hasil penyesuaian dari Multi-Agent Account Manager v0.6.0 khusus untuk pengguna berbahasa Indonesia: **seluruh antarmuka berbahasa Indonesia**, nama baru **DL Akun Manager**, layout pindah akun yang lebih dinamis, dan fitur Komunitas AI dihapus.

## Yang baru di v0.6.3-ID

- **Kunci lookup Mandarin diganti Bahasa Indonesia** — 1.236 kunci teks antarmuka kini berbahasa Indonesia di sumbernya (dulu Mandarin). Pesan dari backend/penyedia yang masih Mandarin tetap diterjemahkan otomatis sebelum tampil.
- **Format cadangan baru .dlam** — cadangan terenkripsi kini berekstensi `.dlam`, skema `dlam-sync://` dan `dlam-cloud-cfg://`. Cadangan `.maam` lama, tautan `maam-sync://`, dan kode `maam-cloud-cfg://` tetap bisa diimpor.
- **Tombol Ganti Akun di dalam chat diperbaiki** — memilih akun di popover kini benar-benar berpindah (sebelumnya tidak bereaksi saat chat terbuka sebagai modal), daftar menampilkan semua akun yang pernah login, dan popover tertutup saat ketuk di luar.
- **Notifikasi bisa diperluas** — ketuk toast notifikasi untuk membaca teks lengkap yang sebelumnya terpotong.
- **Tombol Simpan File di Sinkronisasi terenkripsi diperbaiki** — file cadangan kini ditulis langsung ke folder Download HP (Android/iOS), bukan lagi unduhan blob yang gagal diam-diam di WebView.
- **Tampilan HP dirapikan** — tombol header 40px sehingga mudah ditekan, nama akun panjang tidak terpotong di popover, dan status loading saat pindah akun kini terlihat (spinner + denyut).
- **Lebih ringan** — simbol debug dihapus di build release sehingga APK lebih kecil; CLI Tauri diperbarui ke 2.12.6.
- **Pemberitahuan pembaruan + tab Tentang** — aplikasi memberi tahu saat ada versi baru (sekali per versi), dan Pengaturan → Tentang menampilkan versi, pengembang **mamatreborn** (tautan GitHub), serta catatan perubahan berbahasa Indonesia.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.2-ID

- **Bahasa Mandarin dihapus** — hanya Bahasa Indonesia (default) dan English yang tersisa di Pengaturan → Bahasa Antarmuka, di semua fitur, dan di ekstensi browser. Bahasa lama Mandarin dialihkan otomatis ke Indonesia.
- **Notifikasi full Bahasa Indonesia** — notifikasi sistem, peringatan akun, dan notifikasi simpan Pool Proxy kini berbahasa Indonesia (atau English bila itu yang dipilih).
- **Tombol Tampilan ringkas diperbaiki** — kini berpengaruh di semua tab, desktop maupun mobile.
- **Tombol Ganti Akun di dalam chat** — di header chat langsung (web, Android, dan iOS): ketuk untuk memilih akun lain tanpa keluar dulu.
- **Kunci storage internal baru** — kunci lama `diehao_*`/`maam_*` diganti `dl.akunmanager_*` (nilai lama dimigrasikan otomatis saat pertama dibuka).
- **Ikon baru** — logo gembok berlian biru di ikon aplikasi, logo di dalam aplikasi, dan ikon ekstensi browser.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.1-ID

- **Bilah Pindah Cepat** — di atas daftar akun (desktop: tab Pesan & Kontak; mobile: tab Pesan & Kontak) tampil deretan chip semua akun. Satu ketukan langsung pindah akun, tanpa perlu scroll daftar. Titik warna di tiap chip menunjukkan status akun: hijau siap dipakai, kuning kuota menipis, merah sudah limit, abu-abu perlu login. Tombol **‹ ›** di ujung bilah memindahkan ke akun sebelumnya / berikutnya. Akun yang disematkan (pin) selalu tampil paling depan.
- **Filter akun cepat** — di bawah bilah: **Semua akun**, **Siap dipakai**, **Kuota menipis**, **Perlu login**. Filter berlaku untuk bilah pindah cepat dan daftar akun, dan pilihanmu tersimpan.
- **Tampilan ringkas** — tombol di ujung baris filter untuk beralih ke tampilan akun yang lebih padat (detail kuota ekstra disembunyikan). Pilihanmu tersimpan.
- **Bahasa Indonesia penuh** — Bahasa Indonesia menjadi bahasa default. Semua menu, pengaturan, notifikasi, pesan error dari backend, layar login native Android/iOS (termasuk pemindai QR), dan ekstensi browser Chrome sudah berbahasa Indonesia. Pilihan bahasa lain (English) ada di **Pengaturan → Bahasa Antarmuka**; Mandarin sudah dihapus di v0.6.2-ID.
- **Nama baru: DL Akun Manager** — nama aplikasi, judul jendela, tray, dan ekstensi browser sudah memakai nama baru.
- **Fitur Komunitas AI dihapus** — tombol dan modal grup QQ/WeChat/Telegram, kode QR komunitas, dan sponsor (QR WeChat/Alipay/Binance milik pengembang asli) sudah tidak ada. Tidak ada lagi panggilan ke server komunitas.
- **Skill bawaan grup berbahasa Indonesia** — tiga preset skill grup kini memakai instruksi AI berbahasa Indonesia: Jawaban Super Ringkas, Tinjauan Arsitektur dan Risiko, dan Periksa Silang Fakta.

## Layanan yang didukung

| Layanan | Keterangan |
| --- | --- |
| **Muse · Meta** | Isolasi sesi mandiri, kanal protokol native (Noise/Protobuf), deteksi email, detail kuota dan kuota ekstra, pratinjau Space |
| **Hark** | Isolasi sesi mandiri, protokol native, login PKCE lewat browser sistem tanpa tempel kode, deteksi email, sinkronisasi batas harian/bulanan |
| **Cue (`cue.im`)** | RPC native + Socket.IO, login Google OAuth tanpa tempel kode, multi-peran (Agent resmi + peran kustom dengan riwayat terpisah), sinkronisasi poin harian/ekstra |
| **Xiaodou (jalur native Doubao)** | Protokol native penuh untuk chat tunggal dan grup, login lewat kode SMS, pindai QR, atau Cookie |
| **ChatGPT · Dot** | OAuth resmi OpenAI PKCE (callback `localhost:1455`), protokol native `aeon`, sinkronisasi batas 5 jam/mingguan dan saldo Credits |
| **API / CLI / situs kustom** | API yang kompatibel dengan OpenAI dan CLI lokal untuk grup; tambah situs ChatGPT / Claude / Gemini dan lainnya sebagai situs terisolasi |

## Fitur utama

- **Isolasi multi-akun native** — macOS/iOS memakai `WKWebsiteDataStore` UUID terpisah, Windows memakai folder `UserDataFolder` WebView2 terpisah, Android memakai `MULTI_PROFILE` WebView terpisah.
- **Mode ringan native** — Muse/Hark bisa beralih ke chat ringan berbasis protokol (hemat memori, tanpa WebView); satu ketukan kembali ke mode web bila perlu.
- **Pindah akun cerdas** — tombol **Pindah Cerdas** langsung beralih ke akun satu platform dengan sisa kuota terbanyak; **Urutkan Kuota**, **Perbarui Kuota**, dan **Total** ada di toolbar kontak. Pintasan `⌘1–9` / `Ctrl+1–9` dan `⌘↑`/`⌘↓` tetap berfungsi.
- **Grup multi-AI** — gabungkan akun web, protokol, dan API/CLI dalam satu grup; mode **Paralel**, **Alur Review**, dan **Estafet A2A**; sebut `@anggota`, `@saluran`, atau `@semua`; peran Cue bisa diikat per anggota; konteks & skill bersama, simpulkan putaran, dan topik baru.
- **Sinkronisasi terenkripsi multi-perangkat** — pilih akun yang disinkronkan, transfer LAN lewat pindai QR (AES-256-GCM), sinkronisasi cloud via WebDAV / Gist GitHub privat / Cloudflare Worker / endpoint HTTP kustom, plus file cadangan `.dlam` terenkripsi.
- **Proxy pool & jalur ganda** — tiap akun bisa memakai proxy HTTP/SOCKS5 sendiri; pool proxy mendukung langganan Clash/Base64 dan node `vmess / vless / ss / trojan / hysteria2 / tuic`, filter wilayah, uji kecepatan, node tetap per akun, dan rotasi otomatis saat gagal. Ada juga jalur depan global (proxy lapis kedua).
- **Pengaturan lengkap** — bahasa antarmuka, skala font & tampilan (70%–150%), notifikasi & suara (4 suara bawaan + unggah sendiri), persetujuan otomatis untuk permintaan aman (tindakan berbahaya tetap diblokir), jaga akun di belakang layar, pintasan global, dan mode tray.
- **Buku Catatan Global** — catatan Markdown yang bisa dibaca/ditulis AI di chat tunggal dan grup, tersinkronisasi antar perangkat.
- **Pendamping Chrome** — ekstensi di `browser-extension/` memungkinkan akun di aplikasi mengendalikan Chrome (membaca halaman dan melakukan tindakan) lewat jembatan lokal yang aman.

## Cara memakai

### Desktop

1. Jalankan aplikasi, tambahkan akun lewat tombol **+** di platform yang diinginkan dan login seperti biasa.
2. Klik chip akun di **Bilah Pindah Cepat** (atau tekan `Ctrl/⌘ + 1–9`) untuk berpindah akun.
3. Untuk membuat grup multi-AI: **Kontak → Grup Multi-AI +**, pilih anggotanya, lalu kirim pesan dengan `@anggota` bila perlu.
4. Pengaturan ada di kiri bawah (**Pengaturan**); di mobile, buka tab **Saya → Pengaturan Aplikasi**.

### Bahasa

Bahasa default adalah **Bahasa Indonesia**. Untuk mengganti: **Pengaturan → Bahasa Antarmuka** → pilih Bahasa Indonesia / English / Mandarin. Perubahan langsung berlaku, termasuk di layar login native Android/iOS.

## Membangun APK Android (GitHub Actions)

Cara ini sudah terbukti dan tidak butuh Android Studio maupun keystore untuk versi debug.

### Versi debug (paling cepat, tanpa keystore)

1. Buat repo baru di GitHub (misalnya `DL-Akun-Manager`), tanpa README.
2. Upload seluruh isi folder ini ke repo tersebut (pastikan `package.json` dan folder `.github` ada di root).
3. Buka tab **Actions** → workflow **Build installers** → **Run workflow** → pilih `android_variant: debug` → **Run workflow**.
4. Tunggu sampai hijau (sekitar 10–30 menit untuk build pertama), lalu unduh artifact **`android-universal-debug`** dan install `account-manager-debug.apk` di HP.

### Versi release (bertanda tangan, untuk pemakaian jangka panjang)

1. Buat keystore dan simpan 4 secret di repo (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) — jangan pernah membagikan keystore atau passwordnya.
2. Jalankan workflow yang sama dengan `android_variant: release`, lalu unduh artifact release-nya.
3. **Penting:** APK debug dan release memakai tanda tangan berbeda sehingga tidak bisa saling menimpa. Sebelum uninstall versi debug, export dulu cadangan `.dlam` dari dalam aplikasi (**Saya → Sinkronisasi terenkripsi → Cadangan terenkripsi**), lalu setelah install versi release, impor cadangan tersebut.

Pemeriksaan update di dalam aplikasi mengarah ke repo `mamatreborn/DL-Akun-Manager` — publikasikan Release di repo itu agar fitur update otomatis menemukan versi baru.

## Catatan penting

- **Identifier aplikasi `com.dl.akunmanager`** — identifier internal, nama paket Cargo (`dl-akun-manager`), nama library Rust (`dl_akun_manager_lib`), dan paket plugin Android (`com.dl.akunmanager`) sudah memakai identitas baru. **Dampaknya:** APK baru tidak bisa menimpa APK lama (identifier dan tanda tangan berbeda) — uninstall dulu APK lama setelah export cadangan `.dlam`, lalu install yang baru dan impor cadangannya. Data desktop lama di folder `com.ldjx.accountmanager` juga tidak terbawa otomatis; pakai cadangan `.dlam` untuk memindahkannya.
- **Kunci bahasa & skema sinkronisasi baru** — kunci penyimpanan bahasa kini `dl.akunmanager_language` (pengaturan bahasa lama dari kunci `maam_language` dibaca sekali lalu dipindah otomatis) dan skema konfigurasi cloud kini `dlam-cloud-cfg://` (kode konfigurasi lama `maam-cloud-cfg://` tetap diterima saat impor).
- **Grup lama yang sudah memakai skill bawaan** masih menyimpan instruksi skill versi lama (Mandarin). Skill baru yang ditambahkan dari preset akan memakai instruksi Bahasa Indonesia. Untuk memperbarui skill lama, hapus lalu tambahkan lagi dari preset.
- **Bahasa sistem AI di dalam chat** mengikuti layanan masing-masing; yang di-Indonesia-kan adalah antarmuka aplikasi, pesan sistem, dan instruksi skill bawaan.
- **Tidak ada komunitas/sponsor** — bila nanti ingin menambahkan grup atau donasi sendiri, tambahkan lewat pengaturan atau hubungi pengembang.

## Struktur repo

- `src/` — antarmuka aplikasi (TypeScript + CSS), termasuk `src/locales/id.ts` (katalog Bahasa Indonesia) dan `src/i18n.ts`
- `src-tauri/` — backend Rust/Tauri, termasuk plugin `account-session` (Android/iOS native)
- `browser-extension/` — ekstensi Pendamping Chrome (sudah berbahasa Indonesia)
- `relay-worker/` — worker Cloudflare opsional untuk sinkronisasi cloud
- `docs/screenshots/` — tangkapan layar versi 0.6.0 (tampilan lama, sebelum rebrand)

## Lisensi

Lihat `LICENSE`.
