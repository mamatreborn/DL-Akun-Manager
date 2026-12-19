# 🔐 DL Akun Manager

![Versi](https://img.shields.io/badge/versi-v0.7.8--ID-12b76a)
![Platform](https://img.shields.io/badge/platform-Android%20%C2%B7%20iOS%20%C2%B7%20Windows%20%C2%B7%20macOS-2563eb)
![Bahasa](https://img.shields.io/badge/antarmuka-Bahasa%20Indonesia-f59e0b)

**Semua akun AI-mu dalam satu tempat** 🚀 — pindah akun sekali ketuk, tiap akun terisolasi, dan semuanya bisa bekerja bareng dalam satu grup chat multi-AI. Antarmuka Bahasa Indonesia, dibangun dengan Tauri 2.

## ✨ Fitur utama

- 👥 **Multi akun terisolasi** — tiap akun AI punya sesi sendiri, tidak saling tercampur.
- 💬 **Grup Multi AI** — mode **Paralel · Relai · Tinjauan · Komandan**, sebut anggota dengan `@nama`.
- 🌐 **Mode koneksi per akun** — 🌐 Langsung · 🧦 Proxy · 🔀 Proxy Pool · 🛡️ WireGuard (VPN), dipilih jelas di Jaringan lanjutan.
- 🚫 **Kill switch Wajib VPN/Proxy** — aplikasi menolak berfungsi tanpa VPN/WireGuard/proxy.
- 🖥️ **Kontrol Desktop** — AI di grup melihat layar dan bertindak (klik, ketik, gulir) dengan persetujuanmu per aksi. Windows/macOS/Linux.
- 🔐 **Kunci aplikasi (PIN)** — layar kunci sebelum isi terlihat, kunci otomatis, 5× salah jeda 30 detik.
- 🩺 **Cek kesehatan + IP kartu** — sesi, kuota, jalur, dan IP keluar selalu tampil di kartu akun, tanpa membakar kuota.
- 🖼️ **Galeri media grup** — semua gambar & video grup dalam satu grid, unduh dan bagikan sekali tap.
- 📝 **Draft per grup** — ketikan tersimpan otomatis, bertahan setelah aplikasi ditutup.
- ⚡ **Templat prompt sekali-tap** — simpan spec favorit, variabelnya ditanyakan saat disisipkan.
- 🔍 **Pencarian pesan grup** — cari kata, ketuk hasil, langsung melompat ke bubble asalnya.
- 💾 **Backup otomatis + `.dlam`** — cadangan terjadwal ke folder Download, ekspor/impor terenkripsi.
- 🏷️ **Label akun berwarna** — tandai "utama", "render video", "render foto" supaya tidak tertukar.
- ⏰ **Prompt Terjadwal** — prompt otomatis sekali/harian/mingguan ke grup atau akun.
- 📚 **Buku Catatan Global** — catatan bersama yang bisa dibaca dan ditulis anggota grup.
- 🌍 **Browser dalam aplikasi** — halaman web tetap di dalam aplikasi, unduhan masuk folder Download.
- 🔔 **Notifikasi grup selesai** — satu ringkasan saat semua anggota selesai menjawab.

## 🚀 Cara pakai singkat

1. **Tambah akun** lewat tombol **+**, lalu login seperti biasa.
2. Atur **mode koneksi** akun di **🌐 Jaringan lanjutan** — bisa sejak sebelum login pertama.
3. Buat **grup Multi AI**: Kontak → Grup Multi-AI **+**, pilih anggota, kirim pesan.
4. Pindah akun cepat dari daftar **Pesan/Kontak**, atau pintasan `Ctrl/⌘ + 1–9` di desktop.
5. Pengaturan lengkap ada di tab **Saya**.

## 🛡️ Mode koneksi & kill switch

Tiap akun memilih jalurnya sendiri:

```text
🌐 Langsung    → jaringan biasa, tanpa perantara
🧦 Proxy       → lewat satu proxy HTTP/SOCKS5
🔀 Proxy Pool  → rotasi otomatis dari kumpulan proxy
🛡️ WireGuard   → VPN per akun di dalam aplikasi (tempel config .conf)
```

Nyalakan **Saya → 🛡️ Wajib VPN/Proxy (kill switch)** dan akun mode Langsung langsung terblokir — tidak bisa login, chat, atau ikut grup sampai modenya diganti. Mode tanpa pengaturan yang benar ikut terblokir, tidak diam-diam jatuh ke koneksi langsung.

> ⚠️ Config WireGuard berisi PrivateKey — rahasia, jangan dibagikan ke siapa pun.

## 🖥️ Kontrol Desktop

Khusus **Windows · macOS · Linux**. AI di grup bisa mengontrol seluruh desktop-mu — aplikasi apa pun yang terbuka, bukan hanya di dalam DL Akun Manager — dengan rem tetap di tanganmu.

1. Nyalakan sakelar di **Saya → 🖥️ Kontrol Desktop** (bawaan mati, kebijakan "Selalu tanya saya").
2. Di grup, ketuk tombol **🖥️ Kontrol Desktop**, isi **Tugas untuk AI**, pilih anggota pelaksana.
3. AI membalas satu perintah aksi, **modal persetujuan** menampilkan aksinya persis — Izinkan atau Tolak.
4. Berhenti kapan saja: tombol **⏹ Hentikan kontrol** atau `Ctrl+Shift+Esc` (`Cmd+Shift+Esc` di macOS).

Perintah aksi dari AI berbentuk JSON, contohnya:

```json
{"aksi": "klik", "x": 500, "y": 300}
{"aksi": "ketik", "teks": "halo dari AI"}
{"aksi": "selesai", "ringkasan": "Tugas selesai"}
```

Daftar blokir aplikasi (bawaan Keychain Access + 1Password) tidak akan disentuh AI. Gunakan hanya grup dan akun tepercaya — AI yang mengontrol bisa melihat layar dan bertindak.

## ⌨️ Templat prompt ⚡

Simpan prompt favorit sebagai templat, sisipkan sekali tap lewat tombol **⚡** atau pintasan `/`. Variabel di dalam kurung kurawal ganda ditanyakan isinya saat disisipkan:

```text
Buatkan video {{durasi}} detik tentang {{topik}},
gaya {{gaya}}, rasio 9:16, tanpa teks di layar.
```

Nilai terakhir diingat sebagai usulan, jadi spec berikutnya tinggal disesuaikan.

## 📦 Platform

| 📱 Android | 🍎 iOS | 🪟 Windows | 💻 macOS |
| :---: | :---: | :---: | :---: |
| ✅ | ✅ | ✅ | ✅ |

Detail perubahan tiap versi ada di `CATATAN-PERUBAHAN-ID.md`.

## 📄 Lisensi

Apache-2.0 — lihat `LICENSE`.
