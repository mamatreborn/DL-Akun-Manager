<div align="center">

<img src="src-tauri/icons/icon.png" alt="Logo DL Akun Manager" width="128" height="128">

# 🔐 DL Akun Manager

### Semua akun AI-mu dalam satu tempat — terisolasi, terhubung, terkendali.

Pindah akun sekali ketuk, jalankan banyak AI dalam satu grup,
dan atur jalur koneksi tiap akun sampai ke VPN-nya sendiri.

![Versi](https://img.shields.io/badge/versi-v0.7.22--ID-12b76a?style=for-the-badge)
![Platform](https://img.shields.io/badge/Android%20%C2%B7%20iOS%20%C2%B7%20Windows%20%C2%B7%20macOS-2563eb?style=for-the-badge)
![Bahasa](https://img.shields.io/badge/antarmuka-Bahasa%20Indonesia%20%2F%20English-f59e0b?style=for-the-badge)
![Lisensi](https://img.shields.io/badge/lisensi-Apache--2.0-6b7280?style=for-the-badge)

</div>

---

## ✨ Fitur utama

| Fitur | Kegunaan |
| --- | --- |
| 👥 **Multi akun terisolasi** | Tiap akun AI punya sesi sendiri, tidak saling tercampur |
| 🔄 **Segarkan halaman sungguhan** | Reload di WebView yang sama, chat & sesi dipertahankan; **Muat ulang paksa** terpisah hanya bila halaman macet |
| 💬 **Grup Multi AI** | Mode **Paralel · Relai · Tinjauan · Komandan**, sebut anggota dengan `@nama`; di HP/tablet anggota Muse/Hark menjawab lewat koneksi langsung otomatis |
| 🌐 **Mode koneksi per akun** | 🌐 Langsung · 🧦 Proxy · 🔀 Proxy Pool · 🛡️ WireGuard (VPN) |
| 🚫 **Kill switch Wajib VPN/Proxy** | Aplikasi menolak berfungsi tanpa VPN/WireGuard/proxy |
| 🖥️ **Kontrol Desktop** | AI di grup melihat layar dan bertindak, dengan persetujuanmu per aksi |
| 🔐 **Kunci aplikasi (PIN)** | Layar kunci sebelum isi terlihat, kunci otomatis, 5× salah jeda 30 detik |
| 🩺 **Cek kesehatan + IP kartu** | Sesi, kuota, jalur, dan IP keluar tampil di kartu akun, tanpa membakar kuota; akun kedaluwarsa tetap tampil dengan tombol Login ulang, tidak hilang dari daftar |
| 🖼️ **Galeri media grup** | Semua gambar & video grup dalam satu grid, unduh dan bagikan sekali tap |
| 📝 **Draft per grup** | Ketikan tersimpan otomatis, bertahan setelah aplikasi ditutup |
| ⚡ **Templat prompt sekali-tap** | Simpan spec favorit, variabelnya ditanyakan saat disisipkan |
| 🔍 **Pencarian pesan grup** | Cari kata, ketuk hasil, langsung melompat ke bubble asalnya |
| 💾 **Backup otomatis + `.dlam`** | Cadangan terjadwal ke Download, ekspor/impor terenkripsi |
| 🏷️ **Label akun berwarna** | Tandai "utama", "render video", "render foto" supaya tidak tertukar |
| 🎨 **Tema aksen + profil Agent** | Warna utama aplikasi pilihan sendiri (Saya → Pengaturan aplikasi → Umum → Warna aksen) dan profil tampilan tiap akun/agen API-CLI: satu nama tampilan, foto, satu warna (avatar + chip label) — ikut backup `.dlam`, tidak mengubah login |
| ⏰ **Prompt Terjadwal** | Prompt otomatis sekali/harian/mingguan ke grup atau akun |
| 📚 **Buku Catatan Global** | Catatan bersama yang bisa dibaca dan ditulis anggota grup |
| 🌍 **Browser dalam aplikasi** | Halaman web tetap di dalam aplikasi, unduhan masuk folder Download |
| 🔔 **Notifikasi grup selesai** | Satu ringkasan saat semua anggota selesai menjawab |

---

## 🚀 Cara pakai singkat

1. **Tambah akun** lewat tombol **+**, lalu login seperti biasa.
2. Atur **mode koneksi** akun di **🌐 Jaringan lanjutan** — bisa sejak sebelum login pertama.
3. Buat **grup Multi AI**: Kontak → Grup Multi-AI **+**, pilih anggota, kirim pesan.
4. Pindah akun cepat dari daftar **Pesan/Kontak**, atau pintasan `Ctrl/⌘ + 1–9` di desktop.
5. Pengaturan lengkap ada di tab **Saya**.

---

## 🛡️ Mode koneksi & kill switch

Tiap akun memilih jalurnya sendiri di **🌐 Jaringan lanjutan**:

```text
🌐 Langsung    → jaringan biasa, tanpa perantara
🧦 Proxy       → lewat satu proxy HTTP/SOCKS5
🔀 Proxy Pool  → rotasi otomatis dari kumpulan proxy
🛡️ WireGuard   → VPN per akun di dalam aplikasi
                 (tempel config, atau 📁 Impor file .conf)
```

Nyalakan **Saya → 🛡️ Wajib VPN/Proxy (kill switch)** dan akun mode
Langsung benar-benar tidak punya akses internet — bukan cuma tulisan
terblokir:

```text
Kill switch aktif
  └─ akun mode Langsung ──► ⛔ WebView/chat yang terbuka langsung ditutup,
  │                            login, chat, grup, cek kesehatan/IP ditolak
  └─ mode tanpa pengaturan ─► ⛔ ikut terblokir (fail-closed)
  └─ Proxy / Pool / WireGuard ► ✅ jalan lewat jalurnya sendiri
```

Gerbangnya di backend dan berlaku sejak aplikasi dibuka: ganti mode ke
Langsung/tidak valid saat sakelar aktif juga langsung menutup WebView
akun itu. Cek kesehatan/IP akun terblokir ikut ditolak (itu akses
internet juga), begitu juga agen eksternal API/CLI, cek/unduh
pembaruan, tautan luar, browser ringan, sinkron cloud/WebDAV/relay,
dan mengambil node langganan dari URL — semuanya tidak punya jalur
Proxy/WireGuard. Yang tetap boleh hanya yang lokal: PIN, pengaturan
(termasuk mematikan sakelar), edit mode, backup/restore lokal,
galeri/pencarian lokal, hapus akun, sinkron LAN lokal, menempel isi
langganan, dan menguji alamat proxy/pool yang diisi.

Mode yang pengaturannya belum benar tidak diam-diam jatuh ke koneksi
langsung. Bukti jalurnya benar-benar jalan: baris 🌐 IP di kartu akun
jalur valid setelah **🩺 Cek kesehatan**. Batas jujur: aplikasi tidak
bisa memutus/mendeteksi VPN sistem pihak ketiga (mis. Avira), jadi
akun Langsung tetap terblokir walau VPN sistem menyala.

> ⚠️ **Peringatan:** config WireGuard berisi `PrivateKey` — itu rahasia.
> Jangan dibagikan ke siapa pun, dan jangan dikirim ke layanan mana pun.

---

## 🖥️ Kontrol Desktop

Khusus **Windows · macOS · Linux**. AI di grup bisa mengontrol seluruh
desktop-mu — aplikasi apa pun yang terbuka, bukan hanya di dalam
DL Akun Manager — dengan rem tetap di tanganmu.

1. Nyalakan sakelar di **Saya → 🖥️ Kontrol Desktop**
   (bawaan mati, kebijakan "Selalu tanya saya").
2. Di grup, ketuk tombol **🖥️ Kontrol Desktop**, isi **Tugas untuk AI**,
   pilih anggota pelaksana.
3. AI membalas satu perintah aksi, **modal persetujuan** menampilkan
   aksinya persis — Izinkan atau Tolak.
4. Hasilnya berupa screenshot baru, lalu AI melanjutkan sampai selesai.

Perintah aksi dari AI berbentuk JSON, contohnya:

```json
{"aksi": "klik", "x": 500, "y": 300}
{"aksi": "ketik", "teks": "halo dari AI"}
{"aksi": "selesai", "ringkasan": "Tugas selesai"}
```

> 🛑 **Berhenti darurat:** tombol **⏹ Hentikan kontrol**, atau
> `Ctrl+Shift+Esc` (`Cmd+Shift+Esc` di macOS) — sesi langsung berhenti.
> Daftar blokir aplikasi (bawaan Keychain Access + 1Password) tidak
> akan disentuh AI. Gunakan hanya grup dan akun tepercaya.

---

## ⌨️ Templat prompt ⚡

Simpan prompt favorit sebagai templat, sisipkan sekali tap lewat tombol
**⚡** atau pintasan `/`. Variabel di dalam kurung kurawal ganda
ditanyakan isinya saat disisipkan:

```text
Buatkan video {{durasi}} detik tentang {{topik}},
gaya {{gaya}}, rasio 9:16, tanpa teks di layar.
```

Nilai terakhir diingat sebagai usulan, jadi spec berikutnya tinggal
disesuaikan — tidak perlu mengetik ulang dari nol.

---

## 📁 Impor config & backup

| Kebutuhan | Caranya |
| --- | --- |
| 🛡️ Config WireGuard | **📁 Impor file .conf** di tambah/edit akun, atau tempel manual — ditinjau dulu sebelum tersimpan |
| 💾 Cadangan data | Ekspor/impor file `.dlam` terenkripsi dari tab **Saya** |
| ⏰ Backup otomatis | Harian/mingguan ke folder Download, tanpa perlu diingat |

```text
dl-akun-backup-otomatis-20261219-0830.dlam
```

---

## ❓ Tanya-jawab singkat

<details>
<summary><b>Apakah WireGuard di sini butuh aplikasi VPN lain?</b></summary>

Tidak. WireGuard-nya berjalan di dalam aplikasi per akun — cukup impor
file `.conf` dari penyedia VPN-mu. Itu juga berarti VPN sistem pihak
ketiga tidak terdeteksi aplikasi ini; yang dijaga kill switch adalah
mode koneksi di dalam aplikasi.

</details>

<details>
<summary><b>Apakah Kontrol Desktop bisa dijalankan dari HP?</b></summary>

Tidak. Kontrol Desktop hanya di Windows/macOS/Linux, karena yang
dikontrol adalah desktop tempat aplikasi berjalan. Di HP pengaturannya
menampilkan keterangan itu dengan jujur, dan sakelarnya nonaktif.

</details>

<details>
<summary><b>Apakah cek kesehatan membakar kuota chat?</b></summary>

Tidak. Cek kesehatan hanya menguji sesi, kuota, dan jalur koneksi
akun — tidak ada pesan chat yang dikirim.

</details>

---

## 📦 Platform

| 📱 Android | 🍎 iOS | 🪟 Windows | 💻 macOS |
| :---: | :---: | :---: | :---: |
| ✅ | ✅ | ✅ | ✅ |

Detail perubahan tiap versi ada di `CATATAN-PERUBAHAN-ID.md`.

<div align="center">

**DL Akun Manager v0.7.22-ID** · Antarmuka Bahasa Indonesia / English · Dibangun dengan Tauri 2

📄 Lisensi [Apache-2.0](LICENSE)

</div>
