# DL Akun Manager

**DL Akun Manager** adalah aplikasi pengelola banyak akun AI dalam satu tempat — pindah akun cepat, tiap akun terisolasi, dan semua bisa dipakai bareng dalam satu grup chat. Dibangun dengan Tauri 2 untuk macOS, Windows, Android, dan iOS.

Versi ini (**v0.7.6-ID**) adalah penyesuaian Multi-Agent Account Manager v0.6.0 untuk pengguna berbahasa Indonesia: **antarmuka berbahasa Indonesia**, nama baru **DL Akun Manager**, dan fitur Komunitas AI dihapus.

## Yang baru di v0.7.6-ID

- **Baris IP kartu Kontak tidak lagi ganda** — IP keluar + lokasi kini tampil sekali saja di baris 🌐 persisten (dengan tombol ⟳), di Kontak desktop maupun HP; baris kesehatan tetap status sesi/kuota/jalur. Data, probe, dan perilaku cek tidak berubah.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.7.5-ID

- **Kontrol Desktop diperbaiki dari bukti lapangan** — sesi kini dimulai lewat **dialog tugas**: tulis "Tugas untuk AI" (wajib) dan pilih anggota pelaksana bila grup lebih dari satu; tugas itu dikirim bersama screenshot awal di prompt sesi, bukan pesan biasa terpisah. Prompt sesi menegaskan AI terhubung ke komputer lewat aplikasi ini (bukan hanya Chrome) dan wajib membalas **satu JSON aksi saja**, tanpa teks lain/pilihan interaktif.
- **Pengingat format otomatis** — bila AI membalas teks biasa/pilihan interaktif/penolakan selama sesi, aplikasi mengirim pengingat format + contoh JSON (maks 2 kali per putaran, tidak dihitung putaran), lalu berhenti dengan keterangan jujur bila tetap tidak patuh. Screenshot hasil menyertakan pengingat satu baris. Keamanan tidak berubah: persetujuan per aksi, daftar blokir, berhenti darurat, batas putaran, sakelar utama, PIN.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.7.4-ID

- **🌐 Jaringan lanjutan (Proxy & WireGuard)** — pengaturan proxy/pool dan WireGuard di modal tambah/edit akun kini satu bagian yang bisa dilipat; tertutup bawaan dan terbuka otomatis bila akun sudah punya proxy/pool/WireGuard. Judul lipatan menampilkan status WireGuard saja, tanpa isi config.
- **WireGuard sejak tambah akun** — config `.conf` bisa ditempel saat menambah akun dan diterapkan saat "Buat dan buka", sebelum halaman login dibuka, jadi login pertama sudah lewat tunnel. Config rusak ditolak dan akun tidak tercipta. Di edit akun, Impor/Simpan dan Hapus WireGuard tetap seperti sebelumnya. Config berisi PrivateKey: jangan dibagikan ke siapa pun.
- **Chip 🛡️ WireGuard di Kontak** — kartu akun ber-WireGuard menampilkan chip hijau di tab Kontak (HP + desktop); ketuk chip membuka pengaturan akun itu dengan bagian jaringan langsung terbuka.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.7.3-ID

- **Kontrol Desktop (versi dasar, khusus Windows/macOS/Linux)** — anggota grup bisa melihat screenshot layar dan mengusulkan aksi (klik, ketik, tombol, gulir) lewat JSON; bawaan MATI dan **selalu tanya persetujuanmu** per aksi, atau otomatis kecuali daftar blokir aplikasi (bawaan Keychain Access + 1Password). Ada putaran maks, tombol Hentikan kontrol, pintasan berhenti darurat Ctrl+Shift+Esc (Cmd+Shift+Esc di macOS), banner sesi aktif, dan riwayat aksi. Atur di Saya → 🖥️ Kontrol Desktop; mulai sesi dari tombol 🖥️ di grup. Di Android/iOS fitur ini tidak tersedia. macOS butuh izin Screen Recording + Accessibility; Linux Wayland terbatas. Gunakan hanya grup/akun tepercaya — AI yang mengontrol bisa melihat layar dan bertindak.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.7.2-ID

- **Draft per grup** — ketikan di kolom grup (dan chat personal per akun) tersimpan otomatis, bertahan pindah grup/tab dan setelah aplikasi ditutup; terkirim = draft bersih; ikon ✎ menandai percakapan berdraft. Lampiran tidak ikut draft.
- **Variabel templat** — templat Pintasan prompt boleh berisi `{{durasi}}`; saat disisipkan lewat ⚡ atau `/`, aplikasi menanyakan isinya satu-satu dan mengingat nilai terakhir.
- **Pencarian pesan grup ditingkatkan** — daftar hasil (pengirim, jam, cuplikan tersorot), ketuk hasil melompat dan menyorot bubble asalnya, termasuk pesan lama di luar 60 terakhir.
- **Backup otomatis terjadwal** — `.dlam` tersimpan sendiri harian/mingguan ke folder Download saat aplikasi terbuka (menyusul sekali bila terlewat), nama bertanggal, tombol Backup sekarang. Atur di Saya.
- **Label akun** — label teks bebas + 8 warna dari edit akun; chip berwarna di Kontak, Pesan, dan pemilih anggota grup; filter label di Kontak; label ikut backup `.dlam`.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.7.1-ID

- **Galeri media grup** — tombol 🖼️ di header grup (HP + desktop) membuka semua gambar dan video grup itu dalam grid thumbnail, terbaru di atas, lengkap dengan nama anggota dan jamnya. Filter Semua/Gambar/Video, tap untuk pratinjau besar (video diputar di tempat), Unduh ke folder Unduhan, Bagikan, dan "Lihat pesan" untuk melompat ke bubble asalnya. Media yang tautannya kedaluwarsa tampil sebagai placeholder jujur.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.7.0-ID

- **Kunci aplikasi (PIN)** — PIN 4–6 digit tersimpan sebagai hash ber-salt, layar kunci tampil sebelum isi aplikasi terlihat, kunci otomatis (saat dibuka / 1 / 5 / 15 menit tidak aktif / ke latar belakang), 5× salah PIN jeda 30 detik. Atur di Saya → Kunci Aplikasi (PIN). Kunci layar, bukan enkripsi data; lupa PIN berarti reset data.
- **Notifikasi grup selesai** — satu notifikasi ringkasan saat semua anggota grup selesai menjawab ("Grup X selesai — 3 balasan selesai, 1 gagal"), klik membuka grupnya; tidak tampil bila grup itu sedang dibuka. Bisa dimatikan di Pengaturan → Notifikasi pesan.
- **Cek kesehatan akun** — tombol "🩺 Cek semua akun" di tab Kontak: sesi, kuota, dan jalur jaringan (Langsung/Proxy/Pool/WireGuard) diuji tanpa mengirim pesan, jadi kuota tidak terbakar. Titik status hijau/kuning/merah + keterangan + jam cek di kartu akun, hasil tersimpan.
- **IP keluar tampil di kartu akun** — IP + negara/kota + jenis jalur + jam cek terakhir, diperbarui setiap cek kesehatan/Uji proxy/Ganti IP, tombol ⟳ per kartu.
- **Buka langsung dashboard** — aplikasi kini selalu mendarat di tab Pesan (setelah PIN bila aktif), bukan memulihkan chat personal terakhir.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.9-ID

- **WireGuard per akun** — impor file `.conf` WireGuard untuk tiap akun: tunnel userspace ke SOCKS5 lokal, tanpa memakai slot VPN Android, mengutamakan di atas proxy/pool. Hanya TCP, satu peer.
- **Prompt Terjadwal** — prompt otomatis ke grup/akun sekali/harian/mingguan selama aplikasi terbuka, menyusul sekali saat aplikasi dibuka lagi.
- **Templat prompt sekali-tap** — tombol ⚡ di kolom ketik grup & personal menyisipkan templat di posisi kursor; pesan yang sudah terkirim bisa disimpan jadi templat; batas isi 4.000 karakter. Pintasan `/` tetap bekerja.
- **Perbaikan grup** — kolom ketik pas di atas keyboard/navbar, video baru di grup tampil dan bisa diputar di bubble, ikon status bar terbaca di mode gelap.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.8-ID

- **Grup Multi AI lebih ringan** — render digabung per frame saat streaming, markdown pesan di-cache, daftar pesan dirender 60 terakhir dulu (tombol "Tampilkan pesan lama"), dan semua perintah + panggilan plugin mobile kini berbatas waktu sehingga tombol tidak lagi mati selamanya saat backend macet.
- **Lebih hemat** — polling berhenti saat aplikasi di latar, refresh proxy ditunda setelah boot, profil Cargo dioptimalkan (release LTO tipis; debug opt-level 1 karena APK debug yang dipasang di HP).
- **Keamanan** — file data dibuat dengan izin 0600 di unix, Safe Browsing WebView Android eksplisit, skema berbahaya tidak diteruskan dari browser dalam aplikasi.
- **Jam ala WhatsApp di grup** — HH:MM kecil di pojok bubble + pemisah tanggal Hari ini/Kemarin/tanggal.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.7-ID

- **Browser kini tetap di dalam aplikasi** — halaman dibuka di WebView milik aplikasi sendiri (bukan Chrome/Safari), lengkap dengan tombol kembali/maju/muat ulang, bilah alamat, dan tombol tutup; di Android unduhan masuk ke folder Download.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.6-ID

- **Browser ringan di bilah bawah HP** — tombol baru (ikon globe) di antara Pesan dan Kontak: bilah alamat (URL atau kata kunci → Google), tautan cepat (Google, Muse, GitHub), dan 8 riwayat terakhir. Halaman dibuka di browser in-app (Android: Chrome Custom Tabs; iOS: Safari).
- **Widget Muse di obrolan grup diperbaiki** — token `[[hatch_widget:...]]` tidak lagi tampil sebagai teks mentah; ada tombol lompat ke chat langsung tempat pilihan dirender.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.5-ID

- **Boot tidak lagi blank** — bila backend tidak membalas dalam 10 detik, tampil layar error dengan tombol Coba lagi (sebelumnya layar kosong tanpa tombol apa pun).
- **Tombol tidak lagi diam-diam mati** — perintah yang sedang berjalan kini dilacak per perintah; satu perintah lambat tidak lagi membekukan semua tombol lain.
- **Pencarian chat lebih ringan** — ketikan di-debounce 150 ms; file data disimpan sebagai JSON compact (~30–40% lebih kecil).
- **Hemat baterai** — sinkronisasi latar 60 detik dijeda saat aplikasi tidak fokus; pre-warm akun ditunda 3 detik setelah buka.
- **Tombol QR WeChat, Hapus Pool, dan polling status IM** — flag yang macet dibersihkan; polling tidak menumpuk.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di v0.6.4-ID

- **Buku Catatan Global berbahasa Indonesia** — instruksi AI untuk direktori catatan kini berbahasa Indonesia.
- **Simpan ke folder Download di HP** — ekspor chat/catatan, media, dan diagnosis kini ditulis langsung ke folder Download (Android/iOS), bukan lagi unduhan blob yang gagal diam-diam.
- **Periksa pembaruan berbahasa Indonesia** — semua pesan dan error dari pemeriksa pembaruan kini berbahasa Indonesia.
- **Sisa bahasa Mandarin dihapus** — string Mandarin yang masih tersisa di backend diterjemahkan ke Indonesia (teks dari penyedia AI tetap diterjemahkan otomatis saat tampil).
- **APK debug lebih kecil** — kini hanya arsitektur arm64 (sekitar seperempat ukuran sebelumnya); simbol debug juga dihapus di build debug.
- **Ganti Akun di chat Webview** — tombol di header webview native kini menampilkan daftar akun yang pernah login, ketuk langsung pindah (seperti di grup chat).
- **Bar bawah grup chat ringkas saat keyboard muncul** — bilah mode dan chip target disembunyikan sementara saat mengetik.
- Detail lengkap: `CATATAN-PERUBAHAN-ID.md`.

## Yang baru di versi sebelumnya

- **v0.6.3-ID** — kunci lookup Mandarin diganti Bahasa Indonesia; format cadangan baru `.dlam` (`dlam-sync://`, `dlam-cloud-cfg://`, cadangan `.maam` lama tetap bisa diimpor); Ganti Akun di dalam chat diperbaiki; notifikasi bisa diperluas; Simpan File sinkronisasi terenkripsi diperbaiki; tab Tentang dengan pengembang **mamatreborn**.
- **v0.6.2-ID** — hanya Bahasa Indonesia (default) dan English; notifikasi full Bahasa Indonesia; tampilan ringkas diperbaiki; ikon gembok berlian biru.
- **v0.6.1-ID** — Bilah Pindah Cepat, filter akun, Bahasa Indonesia default, nama baru, Komunitas AI dihapus.

## Layanan yang didukung

| Layanan | Keterangan |
| --- | --- |
| **Muse · Meta** | Sesi terisolasi, kanal protokol native, detail kuota |
| **Hark** | Protokol native, login PKCE, sinkronisasi batas harian/bulanan |
| **Cue (`cue.im`)** | RPC native + Socket.IO, login Google OAuth, multi-peran |
| **Xiaodou (Doubao)** | Protokol native, login SMS / QR / Cookie |
| **ChatGPT · Dot** | OAuth OpenAI PKCE, batas 5 jam/mingguan, saldo Credits |
| **API / CLI / situs kustom** | API kompatibel OpenAI, CLI lokal, situs ChatGPT / Claude / Gemini |

## Fitur utama

- **Isolasi multi-akun native** — data tiap akun terpisah (WKWebsiteDataStore di Apple, WebView2 di Windows, MULTI_PROFILE WebView di Android).
- **Grup multi-AI** — gabungkan akun web, protokol, dan API/CLI dalam satu grup; mode Paralel, Tinjauan, Relai A2A; `@anggota`, `@saluran`, `@semua`; konteks & skill bersama.
- **Sinkronisasi terenkripsi** — transfer LAN via QR (AES-256-GCM), WebDAV / Gist / Cloudflare Worker, file cadangan `.dlam`.
- **Proxy pool & jalur ganda** — proxy per akun, langganan Clash/Base64, `vmess / vless / ss / trojan / hysteria2 / tuic`, rotasi otomatis saat gagal.
- **Buku Catatan Global** — catatan Markdown yang bisa dibaca/ditulis AI di chat tunggal dan grup, tersinkronisasi antar perangkat.
- **Pengaturan lengkap** — bahasa, skala tampilan 70%–150%, notifikasi & suara, persetujuan otomatis, pintasan global, mode tray.
- **Pendamping Chrome** — ekstensi di `browser-extension/` memungkinkan akun di aplikasi mengendalikan Chrome lewat jembatan lokal yang aman.

## Cara memakai

1. Jalankan aplikasi, tambahkan akun lewat tombol **+** dan login seperti biasa.
2. Ketuk chip akun di **Bilah Pindah Cepat** (atau `Ctrl/⌘ + 1–9`) untuk berpindah akun.
3. Buat grup multi-AI: **Kontak → Grup Multi-AI +**, pilih anggota, kirim pesan dengan `@anggota` bila perlu.
4. Pengaturan ada di kiri bawah (desktop) atau tab **Saya → Pengaturan Aplikasi** (mobile). Bahasa default **Bahasa Indonesia**; ganti di **Pengaturan → Bahasa Antarmuka** (Indonesia / English).

## Membangun APK Android (GitHub Actions)

Tidak butuh Android Studio maupun keystore untuk versi debug.

### Versi debug (paling cepat, tanpa keystore)

1. Buat repo baru di GitHub (misalnya `DL-Akun-Manager`), tanpa README.
2. Upload seluruh isi folder ini ke repo tersebut (pastikan `package.json` dan folder `.github` ada di root).
3. Buka tab **Actions** → workflow **Build installers** → **Run workflow** → pilih `android_variant: debug` → **Run workflow**.
4. Tunggu sampai hijau (sekitar 10–30 menit untuk build pertama), lalu unduh artifact **`android-arm64-debug`** dan install `account-manager-debug.apk` di HP.

### Versi release (bertanda tangan, untuk pemakaian jangka panjang)

1. Buat keystore dan simpan 4 secret di repo (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) — jangan pernah membagikan keystore atau passwordnya.
2. Jalankan workflow yang sama dengan `android_variant: release`, lalu unduh artifact release-nya.
3. **Penting:** APK debug dan release memakai tanda tangan berbeda sehingga tidak bisa saling menimpa. Sebelum uninstall versi debug, export dulu cadangan `.dlam` dari dalam aplikasi (**Saya → Sinkronisasi terenkripsi → Cadangan terenkripsi**), lalu setelah install versi release, impor cadangan tersebut.

Pemeriksaan update di dalam aplikasi mengarah ke repo `mamatreborn/DL-Akun-Manager` — publikasikan Release di repo itu agar fitur update otomatis menemukan versi baru.

## Catatan penting

- **Identifier aplikasi `com.dl.akunmanager`** — APK baru tidak bisa menimpa APK lama (identifier dan tanda tangan berbeda). Uninstall dulu APK lama setelah export cadangan `.dlam`, lalu install yang baru dan impor cadangannya. Data desktop lama di folder `com.ldjx.accountmanager` tidak terbawa otomatis; pakai cadangan `.dlam`.
- **Kunci bahasa & skema sinkronisasi baru** — kunci penyimpanan bahasa kini `dl.akunmanager_language` (pengaturan lama dari `maam_language` dipindah otomatis) dan skema cloud kini `dlam-cloud-cfg://` (kode lama `maam-cloud-cfg://` tetap diterima saat impor).
- **Grup lama yang sudah memakai skill bawaan** masih menyimpan instruksi skill versi lama (Mandarin). Skill baru dari preset memakai instruksi Bahasa Indonesia. Untuk memperbarui skill lama, hapus lalu tambahkan lagi dari preset.
- **Bahasa sistem AI di dalam chat** mengikuti layanan masing-masing; yang di-Indonesia-kan adalah antarmuka aplikasi, pesan sistem, dan instruksi skill bawaan.

## Struktur repo

- `src/` — antarmuka aplikasi (TypeScript + CSS), termasuk `src/locales/id.ts` dan `src/i18n.ts`
- `src-tauri/` — backend Rust/Tauri, termasuk plugin `account-session` (Android/iOS native)
- `browser-extension/` — ekstensi Pendamping Chrome
- `relay-worker/` — worker Cloudflare opsional untuk sinkronisasi cloud

## Lisensi

Lihat `LICENSE`.
