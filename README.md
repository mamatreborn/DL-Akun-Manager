<div align="center">

# 🔐 DL Akun Manager ✨

### 🤖 Satu aplikasi, banyak akun AI, satu tim! 🚀

**DL Akun Manager** adalah aplikasi pengelola banyak akun AI dalam satu tempat — pindah akun secepat kilat ⚡, tiap akun terisolasi rapi 🧩, dan semua bisa dipakai bareng dalam satu grup chat 💬.
Dibangun dengan **Tauri 2** untuk 🍎 macOS, 🪟 Windows, 📱 Android, dan 📲 iOS.

![Versi](https://img.shields.io/badge/versi-v0.6.8--ID-blueviolet?style=for-the-badge)
![Bahasa](https://img.shields.io/badge/bahasa-Indonesia%20%7C%20English-success?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Android%20%7C%20iOS-orange?style=for-the-badge)

</div>

---

## 🌟 Yang baru di v0.6.8-ID

- 🪶 **Grup Multi AI lebih ringan** — render digabung per frame saat streaming, markdown pesan di-cache, daftar pesan dirender 60 terakhir dulu (tombol "Tampilkan pesan lama"), dan semua perintah + panggilan plugin mobile kini berbatas waktu sehingga tombol tidak lagi mati selamanya saat backend macet.
- 🔋 **Lebih hemat** — polling berhenti saat aplikasi di latar, refresh proxy ditunda setelah boot, profil Cargo dioptimalkan (release LTO tipis; debug opt-level 1 karena APK debug yang dipasang di HP).
- 🛡️ **Keamanan** — file data dibuat dengan izin 0600 di unix, Safe Browsing WebView Android eksplisit, skema berbahaya tidak diteruskan dari browser dalam aplikasi.
- 🕐 **Jam ala WhatsApp di grup** — HH:MM kecil di pojok bubble + pemisah tanggal Hari ini/Kemarin/tanggal.
- 📖 Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## 🆕 Yang baru di v0.6.7-ID

- 🌐 **Browser kini tetap di dalam aplikasi** — halaman dibuka di WebView milik aplikasi sendiri (bukan Chrome/Safari), lengkap dengan tombol kembali/maju/muat ulang, bilah alamat, dan tombol tutup; di Android unduhan masuk ke folder Download.
- 📖 Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## 🆕 Yang baru di v0.6.6-ID

- 🧭 **Browser ringan di bilah bawah HP** — tombol baru (ikon globe) di antara Pesan dan Kontak: bilah alamat (URL atau kata kunci → Google), tautan cepat (Google, Muse, GitHub), dan 8 riwayat terakhir. Halaman dibuka di browser in-app (Android: Chrome Custom Tabs; iOS: Safari).
- 🧩 **Widget Muse di obrolan grup diperbaiki** — token `[[hatch_widget:...]]` tidak lagi tampil sebagai teks mentah; ada tombol lompat ke chat langsung tempat pilihan dirender.
- 📖 Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## 🆕 Yang baru di v0.6.5-ID

- 🌅 **Boot tidak lagi blank** — bila backend tidak membalas dalam 10 detik, tampil layar error dengan tombol Coba lagi (sebelumnya layar kosong tanpa tombol apa pun).
- 👆 **Tombol tidak lagi diam-diam mati** — perintah yang sedang berjalan kini dilacak per perintah; satu perintah lambat tidak lagi membekukan semua tombol lain.
- 🔎 **Pencarian chat lebih ringan** — ketikan di-debounce 150 ms; file data disimpan sebagai JSON compact (~30–40% lebih kecil).
- 🔋 **Hemat baterai** — sinkronisasi latar 60 detik dijeda saat aplikasi tidak fokus; pre-warm akun ditunda 3 detik setelah buka.
- 📷 **Tombol QR WeChat, Hapus Pool, dan polling status IM** — flag yang macet dibersihkan; polling tidak menumpuk.
- 📖 Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## 🆕 Yang baru di v0.6.4-ID

- 📒 **Buku Catatan Global berbahasa Indonesia** — instruksi AI untuk direktori catatan kini berbahasa Indonesia.
- 📥 **Simpan ke folder Download di HP** — ekspor chat/catatan, media, dan diagnosis kini ditulis langsung ke folder Download (Android/iOS), bukan lagi unduhan blob yang gagal diam-diam.
- 🔄 **Periksa pembaruan berbahasa Indonesia** — semua pesan dan error dari pemeriksa pembaruan kini berbahasa Indonesia.
- 🇮🇩 **Sisa bahasa Mandarin dihapus** — string Mandarin yang masih tersisa di backend diterjemahkan ke Indonesia (teks dari penyedia AI tetap diterjemahkan otomatis saat tampil).
- 🪶 **APK debug lebih kecil** — kini hanya arsitektur arm64 (sekitar seperempat ukuran sebelumnya); simbol debug juga dihapus di build debug.
- 🔀 **Ganti Akun di chat Webview** — tombol di header webview native kini menampilkan daftar akun yang pernah login, ketuk langsung pindah (seperti di grup chat).
- ⌨️ **Bar bawah grup chat ringkas saat keyboard muncul** — bilah mode dan chip target disembunyikan sementara saat mengetik.
- 📖 Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## 🕰️ Yang baru di versi sebelumnya

- 🏷️ **v0.6.3-ID** — kunci lookup Mandarin diganti Bahasa Indonesia; format cadangan baru `.dlam` (`dlam-sync://`, `dlam-cloud-cfg://`, cadangan `.maam` lama tetap bisa diimpor); Ganti Akun di dalam chat diperbaiki; notifikasi bisa diperluas; Simpan File sinkronisasi terenkripsi diperbaiki; tab Tentang dengan pengembang **mamatreborn**.
- 💎 **v0.6.2-ID** — hanya Bahasa Indonesia (default) dan English; notifikasi full Bahasa Indonesia; tampilan ringkas diperbaiki; ikon gembok berlian biru.
- ⚡ **v0.6.1-ID** — Bilah Pindah Cepat, filter akun, Bahasa Indonesia default, nama baru, Komunitas AI dihapus.

---

## 🤝 Layanan yang didukung

| Layanan | Keterangan |
| --- | --- |
| ✨ **Muse · Meta** | Sesi terisolasi, kanal protokol native, detail kuota |
| 🦅 **Hark** | Protokol native, login PKCE, sinkronisasi batas harian/bulanan |
| 🎯 **Cue (`cue.im`)** | RPC native + Socket.IO, login Google OAuth, multi-peran |
| 🫘 **Xiaodou (Doubao)** | Protokol native, login SMS / QR / Cookie |
| 💬 **ChatGPT · Dot** | OAuth OpenAI PKCE, batas 5 jam/mingguan, saldo Credits |
| 🛠️ **API / CLI / situs kustom** | API kompatibel OpenAI, CLI lokal, situs ChatGPT / Claude / Gemini |

## 🎁 Fitur utama

- 🧱 **Isolasi multi-akun native** — data tiap akun terpisah (WKWebsiteDataStore di Apple, WebView2 di Windows, MULTI_PROFILE WebView di Android).
- 👥 **Grup multi-AI** — gabungkan akun web, protokol, dan API/CLI dalam satu grup; mode Paralel, Tinjauan, Relai A2A; `@anggota`, `@saluran`, `@semua`; konteks & skill bersama.
- 🔒 **Sinkronisasi terenkripsi** — transfer LAN via QR (AES-256-GCM), WebDAV / Gist / Cloudflare Worker, file cadangan `.dlam`.
- 🌍 **Proxy pool & jalur ganda** — proxy per akun, langganan Clash/Base64, `vmess / vless / ss / trojan / hysteria2 / tuic`, rotasi otomatis saat gagal.
- 📒 **Buku Catatan Global** — catatan Markdown yang bisa dibaca/ditulis AI di chat tunggal dan grup, tersinkronisasi antar perangkat.
- 🎛️ **Pengaturan lengkap** — bahasa, skala tampilan 70%–150%, notifikasi & suara, persetujuan otomatis, pintasan global, mode tray.
- 🧭 **Pendamping Chrome** — ekstensi di `browser-extension/` memungkinkan akun di aplikasi mengendalikan Chrome lewat jembatan lokal yang aman.

## 🎮 Cara memakai

1. ▶️ Jalankan aplikasi, tambahkan akun lewat tombol **+** dan login seperti biasa.
2. ⚡ Ketuk chip akun di **Bilah Pindah Cepat** (atau `Ctrl/⌘ + 1–9`) untuk berpindah akun.
3. 👥 Buat grup multi-AI: **Kontak → Grup Multi-AI +**, pilih anggota, kirim pesan dengan `@anggota` bila perlu.
4. ⚙️ Pengaturan ada di kiri bawah (desktop) atau tab **Saya → Pengaturan Aplikasi** (mobile). Bahasa default **Bahasa Indonesia**; ganti di **Pengaturan → Bahasa Antarmuka** (Indonesia / English).

## 📌 Catatan penting

- 🆔 **Identifier aplikasi `com.dl.akunmanager`** — APK baru tidak bisa menimpa APK lama (identifier dan tanda tangan berbeda). Uninstall dulu APK lama setelah export cadangan `.dlam`, lalu install yang baru dan impor cadangannya. Data desktop lama di folder `com.ldjx.accountmanager` tidak terbawa otomatis; pakai cadangan `.dlam`.
- 🗝️ **Kunci bahasa & skema sinkronisasi baru** — kunci penyimpanan bahasa kini `dl.akunmanager_language` (pengaturan lama dari `maam_language` dipindah otomatis) dan skema cloud kini `dlam-cloud-cfg://` (kode lama `maam-cloud-cfg://` tetap diterima saat impor).
- 🧠 **Grup lama yang sudah memakai skill bawaan** masih menyimpan instruksi skill versi lama (Mandarin). Skill baru dari preset memakai instruksi Bahasa Indonesia. Untuk memperbarui skill lama, hapus lalu tambahkan lagi dari preset.
- 🗣️ **Bahasa sistem AI di dalam chat** mengikuti layanan masing-masing; yang di-Indonesia-kan adalah antarmuka aplikasi, pesan sistem, dan instruksi skill bawaan.

---

<div align="center">

## ⚖️ Lisensi

Lihat `LICENSE`.

### 💙 Dibuat dengan ❤️ oleh **mamatreborn** 🇮🇩

</div>
