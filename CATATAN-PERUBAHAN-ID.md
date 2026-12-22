# Catatan Perubahan — DL Akun Manager v0.7.22-ID

## v0.7.22-ID — 🌐 bahasa English tidak bocor lagi: semua menu/fitur ikut terjemah

- **Bug bahasa English diperbaiki menyeluruh.** Sebelumnya memilih **English** di **Pengaturan aplikasi** masih menyisakan teks Bahasa Indonesia, contohnya label **Tampilan — tema** dan penjelasan **Warna aksen** ("Mengubah warna utama aplikasi: tombol Kirim, chip aktif, ikon tab Saya, tautan, dan indikator aktif — tema gelap maupun terang. Tersimpan di perangkat ini saja.") padahal tombol Cancel/Save/System sudah Inggris. Akarnya: kunci terjemahan fitur-fitur baru (0.7.16–0.7.21) belum masuk kamus bahasa, jadi aplikasi menampilkan teks aslinya. Sekarang **400 kunci baru** masuk kamus: contoh di atas jadi **Appearance — theme**, **Accent color**, dan "Changes the app's main color: the Send button, active chips, the Me tab icon, links, and active indicators — in both dark and light themes. Stored on this device only."
- **Yang ikut beres di mode English**: semua tab **Pengaturan aplikasi** (Umum/AI & Latar Belakang/Notifikasi pesan/Ekstensi & Saluran/Jaringan & Diagnostik/Tentang), **Saya** (Kontrol Desktop, Wajib VPN/Proxy/kill switch, Prompt Terjadwal, Pintasan prompt/templat ⚡, Backup otomatis terjadwal, Kunci Aplikasi PIN, Galeri media grup), **Kontak/Pesan/Ganti Akun** (filter Semua Akun/Bisa Dipakai/Kuota Menipis/Perlu Login, cek kesehatan + IP keluar, label akun, profil tampilan satu nama satu warna, nama warna preset), **Pengaturan akun → Jaringan lanjutan** (Mode koneksi Langsung/Proxy/Proxy Pool/WireGuard, alasan terblokir kill switch, impor file .conf WireGuard), **grup** (galeri media, pencarian pesan, pilihan interaktif, preset skill), **Browser** (termasuk placeholder alamat di browser native Android/iOS), placeholder kolom ketik, modal persetujuan + riwayat **Kontrol Desktop**, toast/dialog/notifikasi, nama hari/bulan, dan preset suara notifikasi. Istilah lama tidak diganti (Saya = Me, Kontak = Contacts, Pesan = Messages, Langsung = Direct, Ganti Akun = Switch Account). Mode **Bahasa Indonesia tampil persis seperti v0.7.21**; ganti bahasa tetap langsung berlaku dan tersimpan seperti sebelumnya.
- **Pesan dari backend ikut diterjemahkan**: 124 pesan error/notice/status backend yang paling sering tampil ditambah ke peta terjemahan, aturan pola pesan bertemplate (mis. "Tidak menemukan akun Cue yang sesuai", "Gagal membuka folder: …") sekarang benar-benar jalan di mode English (sebelumnya tidak pernah terpakai), dan **notifikasi sistem** buatan backend (grup selesai, peringatan sesi/kuota/cookie, tes notifikasi, pratinjau balasan) mengikuti bahasa UI terpilih. Toolbar/dialog native Android/iOS (Ganti Akun dll.) memang sudah dwibahasa dan tetap begitu.
- **Tes penjaga anti-bocor baru** (`tests/i18n.test.mjs`): memindai seluruh `src/*.ts` dan gagal bila ada kunci terjemahan yang hilang dari kamus, string UI Bahasa Indonesia telanjang di luar kamus, kamus English/Indonesia tidak sepasang, atau string native Kotlin/Swift di luar pola dwibahasa — dengan daftar pengecualian beralasan (nama layanan, kata kunci protokol aksi, log console, nama file, prompt instruksi ke AI). Terbukti gagal saat string bocor disuntikkan sementara, lalu lolos lagi sesudah dikembalikan.
- **Batas jujur**: teks dari layanan eksternal/WebView (halaman Muse/Hark/Cue/Xiaodou/Dot, isi balasan AI, nama grup/akun buatanmu, isi templat/skill yang sudah tersimpan, dan catatan perubahan ini) tidak diterjemahkan — itu isi konten, bukan menu aplikasi. Prompt instruksi Kontrol Desktop yang dikirim sebagai pesan grup ke AI tetap Bahasa Indonesia supaya perilaku protokol aksinya tidak berubah (modal persetujuan, riwayat, dan toast-nya sudah Inggris). Error protokol backend yang sangat dalam/jarang masih bisa tampil Bahasa Indonesia; yang paling sering tampil sudah diterjemahkan. Ekstensi Pendamping Browser punya pemilih bahasa sendiri (mengikuti bahasa Chrome, bisa diganti tombol EN/ID di panelnya), tidak mengikuti pengaturan bahasa aplikasi. Verifikasi di komputer pengembangan: `npm run build` lolos + 10 file tes (83 pemeriksaan) lolos; Rust/Kotlin/Swift tidak dikompilasi di sini (tidak ada cargo/Android SDK/Xcode), jadi bukti akhir tetap build GitHub Actions + tes di HP: pilih English lalu kelilingi Saya, Pengaturan aplikasi semua tab termasuk Warna aksen, Kontak, Pengaturan akun, grup, Browser, toast/dialog; lalu kembali Bahasa Indonesia dan cek tetap Indonesia.

---

# Catatan Perubahan — DL Akun Manager v0.7.21-ID

## v0.7.21-ID — 🧹 Pengaturan akun & Agen API/CLI dirapikan: satu nama + satu warna (tidak dobel lagi)

- **Pengaturan akun sekarang persis mockup yang disetujui**: pratinjau profil di atas (foto/inisial + nama tampilan, nama/email asli tampil kecil di bawahnya "asli: … · email tetap", tombol **📷 Pilih foto** / **Hapus foto**), lalu **satu kolom Nama tampilan**, **Label akun** teks saja, dan **satu pemilih Warna (avatar + chip label)** preset + warna bebas. Kolom nama atas yang dobel dengan nama custom dan pemilih **Warna label** terpisah dihapus. Nama custom yang diisi menang; kosongkan kolomnya untuk kembali ke nama/email asli — nama asli tidak dihapus dari data, hanya tidak lagi jadi kolom kedua.
- **Agen API / CLI ikut dirapikan** (**Saya → Agen API / CLI → Ubah**): satu kolom **Nama tampilan** (nama asli agen tampil kecil di pratinjau), satu pemilih **Warna**, foto tetap ada. Tambah agen baru tetap satu kolom nama agen + foto/warna opsional, tidak dobel.
- **Aturan migrasi warna lama**: akun yang dulu punya warna label dan warna profil berbeda sekarang memakai **warna profil sebagai warna tunggal** (avatar dan chip label jadi sewarna itu). Bila warna profil kosong, **warna label lama menjadi warna tunggalnya** (avatar ikut warna chip yang dulu dipilih). Keduanya kosong berarti warna bawaan. Penyatuan ini langsung berlaku di Kontak, Pesan, Pindah Cepat/Ganti Akun, grup (anggota + gelembung pengirim), filter label, dan Detail tanpa harus membuka Pengaturan akun dulu; saat kamu menekan **Simpan**, kedua field warna di data diselaraskan ke warna tunggal itu. Pilihan **Tanpa warna (bawaan)** sekarang bertahan (tidak hidup lagi jadi biru saat modal dibuka ulang).
- **Data & backup aman**: backup `.dlam` lama tetap terbaca/diimpor (termasuk yang warna label dan warna profilnya berbeda, dan yang belum punya profil sama sekali), backup baru tetap membawa nama, foto, dan warna profil. Perbaikan crash impor + anti-blank v0.7.20 dan **Warna aksen hanya di Saya → Pengaturan aplikasi → Umum** tidak berubah.
- **Batas jujur**: verifikasi di komputer pengembangan berupa `npm run build` + semua tes unit lolos (termasuk tes baru migrasi satu warna, penyelarasan warna saat Simpan, dan audit satu-nama-satu-warna) + audit tata letak statis Pengaturan akun tema gelap/terang skala 70/100/150% (pratinjau ellipsis + tombol membungkus, swatch membungkus, tanpa overflow) — screenshot headless tidak tersedia di lingkungan ini dan Rust tidak dikompilasi penuh di sini, jadi bukti akhir tetap build GitHub Actions + tes di HP: buka Pengaturan akun (satu nama, satu warna, nama asli kecil di pratinjau), ganti warna lalu cek avatar + chip label sewarna di Kontak/Pesan/grup, kosongkan nama lalu cek kembali ke nama asli, dan **Saya → Agen API / CLI → Ubah** satu nama satu warna.

---

# Catatan Perubahan — DL Akun Manager v0.7.20-ID

## v0.7.20-ID — 🛠️ perbaikan crash sesudah impor .dlam + layar blank putih + lebih ringan/cepat

- **Crash "Uncaught RangeError: Maximum call stack size exceeded" sesudah impor .dlam diperbaiki.** Akarnya: fungsi nama tampilan akun (baru di v0.7.19) memakai dirinya sendiri sebagai nama cadangan, jadi setiap layar yang menampilkan nama akun (Kontak, Pesan, grup, Ganti Akun) berputar tanpa akhir sampai stack habis — impornya sendiri berhasil, yang gagal adalah menampilkan datanya. Sekarang nama custom profil tampil bila diisi, selain itu nama/email asli; backup lama tanpa profil tetap tampil normal. Sesudah impor .dlam data langsung tampil, tanpa toast error.
- **Buka aplikasi tidak lagi blank putih.** Render pertama yang gagal di v0.7.19 membuat layar kosong total. Sekarang ada pengaman render: bila menyusun layar gagal, tampilan sebelumnya dipertahankan dengan pesan Bahasa Indonesia yang jelas, dan bila layar masih kosong tampil layar pemulihan dengan tombol **Coba lagi** / **Muat ulang aplikasi** — data akun tidak hilang. Pesan teknis mentah seperti "Uncaught ..." tidak lagi ditampilkan ke pengguna (detailnya hanya ke log), dan error global tidak lagi memicu render berantai.
- **Warna aksen hanya di Pengaturan aplikasi.** Bagian Warna aksen yang terbuka di daftar **Saya** dihapus; pemilih preset + warna bebas tetap berfungsi penuh di **Saya → Pengaturan aplikasi → Umum → Warna aksen**. Baris menu Saya lain tidak berubah.
- **Lebih ringan dan responsif:** listener pemilih templat ⚡ yang menumpuk di document setiap render (bocor memori, sentuhan makin berat) sekarang dicabut tiap render; pencarian Pesan/Kontak/desktop tidak lagi me-render ulang seluruh aplikasi tiap ketikan (debounce 120 ms, sama seperti pencarian grup); tab Saya menghitung ringkasan dasbor/kesehatan sekali per render (sebelumnya 2–3 kali); buka aplikasi lebih cepat karena listener non-kritis dan bahasa native tidak lagi menahan layar pertama; logo aplikasi/provider diperkecil ke ukuran tampil sebenarnya (bundle frontend terukur turun ±804 KB / ±20%, RAM decode logo jauh lebih kecil) sehingga APK lebih kecil.
- **Batas jujur:** angka ukuran di atas dari bundle frontend hasil `npm run build` di komputer pengembangan (dist 4.034.469 → 3.230.056 byte), bukan APK final — ukuran APK persisnya terlihat dari artefak GitHub Actions. Rust tidak disentuh di versi ini; bukti akhir tetap build Actions + tes di HP: impor .dlam lalu data tampil tanpa error/blank, tutup-buka aplikasi, tab Browser, Saya tanpa Warna aksen di luar, Pengaturan aplikasi → Umum ada Warna aksen dan berfungsi.

---

# Catatan Perubahan — DL Akun Manager v0.7.19-ID

## v0.7.19-ID — 🎨 tema aksen warna sendiri + 👤 profil custom setiap Agent (nama, foto, warna)

- **Warna aksen sendiri** di **Saya → Warna aksen** (juga **Pengaturan aplikasi → Umum → Warna aksen** di desktop/HP): preset Hijau (bawaan), Biru, Ungu, Pink, Oranye, Merah, Teal, plus **Warna bebas** lewat pemilih warna. Warna pilihan langsung mengubah warna utama aplikasi — tombol Kirim, chip aktif, ikon tab Saya, tautan/aksen, dan indikator aktif — di tema gelap maupun terang, semua platform. Tersimpan per perangkat; tombol **Kembali ke bawaan (hijau)** mengembalikan warna asal. Teks di atas warna aksen (mis. tulisan Kirim) otomatis putih/hitam mengikuti kontras luminansi warna pilihan, jadi tetap terbaca walau memilih warna terang seperti kuning.
- **Profil tampilan setiap Agent**: buka **Edit akun** (Kontak → ketuk akun → Pengaturan akun) atau **Saya → Agen API / CLI → Ubah**, bagian **👤 Profil tampilan** dengan pratinjau: **nama tampilan custom** (kosong = nama/email asli), **foto/avatar** (📷 Pilih foto — dipotong persegi di tengah, diperkecil maks 256px, disimpan lokal terkompresi; **Hapus foto** kembali ke inisial berwarna), dan **warna profil** (preset + warna bebas) untuk inisial/avatar dan penanda. Berlaku untuk akun web maupun agen API/CLI.
- **Tampil konsisten** di Kontak, Pesan, Pindah Cepat/Ganti Akun, kepala grup & daftar anggota, gelembung pengirim grup, pemilih anggota grup, dan Detail. Di Detail dan Edit akun, nama/email asli tetap terlihat. Ini **profil tampilan saja — tidak mengubah email/login** dan tidak mengubah nama di layanan asalnya.
- **Ikut backup .dlam**: nama, warna, dan foto profil tersimpan di record akun/agent sehingga ikut ekspor/impor cadangan dan sinkronisasi. Backup lama tanpa field profil tetap bisa diimpor (tampil nama asli + inisial), dan mengimpor backup lama tidak menghapus profil yang sudah diatur di perangkat ini. Foto profil hanya ada di perangkat ini kecuali kamu memindahkannya lewat backup .dlam.
- **Batas jujur**: warna aksen tersimpan per perangkat (tidak ikut backup/sinkronisasi); foto maks 256×256px terkompresi (file asal maks 20 MB, hasil simpan dibatasi ±300 KB); Rust tidak bisa dikompilasi penuh di komputer pengembangan ini (pustaka sistem desktop tidak ada) — bukti compile adalah build GitHub Actions + tes di HP. Verifikasi di sini: `npm run build` + semua tes unit lolos (termasuk tes baru kontras aksen, fallback nama tampilan, avatar opsional di backup lama), fungsi normalisasi profil Rust diuji standalone, dan audit tata letak pemilih warna/pratinjau profil pada skala 70/100/150% (membungkus rapi, nama panjang ellipsis, tanpa overflow) — screenshot headless tidak tersedia di lingkungan ini, jadi tampilan akhir tetap perlu dicek di HP.

---

# Catatan Perubahan — DL Akun Manager v0.7.18-ID

## v0.7.18-ID — 🤖 Android: placeholder kolom ketik rapi saat standby + pembatas status bar browser/halaman akun jelas di tema hitam & putih

- **Placeholder kolom ketik grup tidak lagi berantakan saat standby** (bukti screenshot grup KERJA BAKTI tema gelap: teks placeholder membungkus dua baris dan baris kedua tertutup tepi bawah kolom). Akarnya: tinggi standby kolom 38px lebih kecil dari isi satu barisnya sendiri (font 16px × line-height 1.45 + padding + border ≈ 41px) dan placeholder-nya terlalu panjang untuk lebar kolom yang tersisa di samping tombol +/⚡/catatan/Kirim. Sekarang di Android tinggi standby memuat tepat satu baris utuh (42px, line-height 1.35), placeholder grup dipersingkat menjadi "Pesan grup — @ / prompt" (di skala zoom 125–150% "Pesan grup — @ anggota, / prompt") dan selalu satu baris, tombol +/⚡/catatan/Kirim sejajar rapi. Berlaku juga di obrolan ringan/pribadi ("Kirim pesan ke …" utuh satu baris; nama penerima sangat panjang dipotong ellipsis, tidak membungkus). Di layar sempit/zoom besar (lebar CSS ≤380px, mis. HP 360dp atau 412dp pada zoom ≥110%) kolom ketik mengambil satu baris penuh di atas deret tombol supaya placeholder tetap utuh. Mengetik banyak baris sekarang kolomnya tumbuh mengikuti isi sampai batas maksimum lalu menggulir di dalam kolom (sebelumnya tetap pendek dan menggulir). Tema gelap & terang, skala 70–150%. Khusus Android untuk tata letaknya — iOS/desktop tidak berubah selain placeholder grup seluler yang lebih pendek.
- **Browser dalam aplikasi Android: ada pembatas jelas antara status bar sistem dan bilah alamat, di tema hitam maupun putih** (bukti screenshot google.com tema terang: jam/ikon status bar bertumpuk latar putih bilah alamat, footer halaman tertutup navigasi sistem). Akarnya: BrowserActivity selalu memakai bilah terang hardcoded dan jarak atas tebakan `status_bar_height` tanpa menghormati inset sistem yang sebenarnya, tanpa inset bawah sama sekali, dan ikon status bar tidak disesuaikan tema aplikasi. Sekarang latar bilah mengikuti tema aplikasi (gelap/terang, dicerminkan dari jalur `setStatusBarAppearance` yang sudah ada), ikon status bar/navbar kontras benar (terang di tema gelap, gelap di tema terang), bilah alamat mulai di bawah inset status bar/cutout yang sebenarnya, ada garis pemisah di bawah bilah, kapsul alamat berbingkai, dan isi/footer halaman berhenti di atas navigasi sistem (naik di atas keyboard saat mengetik alamat).
- **Halaman akun Web Android pola yang sama diperbaiki**: bilah atas (Kembali/Ganti Akun/Muat ulang), kepala popup, dan banner unduhan mengikuti tema aplikasi dan ikon status bar tidak lagi dipaksa satu mode — inset atas/bawah/keyboard yang sudah benar di halaman ini tidak diubah.
- **Batas jujur**: Kotlin tidak bisa dikompilasi penuh di komputer pengembangan ini — bukti compile adalah build GitHub Actions + tes di HP Android asli (grup standby placeholder utuh, browser tema hitam & putih status bar terpisah jelas, footer tidak tertutup navigasi). Verifikasi di sini: `npm run build` + semua tes unit lolos, pengukuran lebar placeholder terhadap lebar kolom pada 412dp skala 70/100/125/150% (metrik font konservatif) muat satu baris.

---

# Catatan Perubahan — DL Akun Manager v0.7.17-ID

## v0.7.17-ID — 📱 bilah atas akun iOS adaptif (Ganti Akun tidak lagi terjepit) + cookie mode obrolan ringan iOS terbaca lagi + grup seluler Muse/Hark selalu koneksi langsung + gelembung error tidak pecah per suku kata

- **Ganti Akun di iOS sebenarnya sudah ada sejak v0.6.2/v0.6.4** (tombol native di bilah atas WebView akun + dialog daftar akun, setara Android) — ia hanya terjepit tidak terlihat: tiga tombol teks penuh (← Kembali / ⇄ Ganti Akun / Muat ulang) + judul panjang melebihi lebar potret ±390pt, judul dipaksa di tengah (centerX) sehingga tombol yang terpotong ("Mu…lang"), dan tombol menempel ke tepi layar sehingga di lanskap masuk area notch.
- **Bilah atas native iOS sekarang adaptif**: semua tombol/judul menghormati safe-area kiri/kanan (notch lanskap), judul mengisi ruang di antara Kembali dan tombol kanan dan menyusut dengan ellipsis tengah (tombol tidak pernah terpotong), target sentuh minimal 44×44pt, tinggi bilah 52pt potret / 48pt lanskap. Mode dipilih dari lebar aman terukur: teks penuh "← Kembali · ⇄ Ganti Akun · Muat ulang" bila muat dengan judul terbaca (lanskap), ikon saja ⇄/↻ di kanan pada potret sempit (Kembali tetap teks; layar sangat sempit ketiganya ikon) dengan label aksesibilitas nama penuh. Rotasi/resize menyesuaikan bilah tanpa mengikat ulang sesi. Kepala popup (domain + Tutup) juga safe-area + target sentuh 44pt. Logika sesi/ganti akun/muat ulang/kembali tidak berubah.
- **Header frontend iOS** (obrolan ringan, Browser/daftar, grup) tidak overflow di skala zoom 70–150% potret+lanskap: identitas/judul menyusut ellipsis, tombol operasi (termasuk ⇄ Ganti Akun) membungkus terlihat penuh alih-alih geser keluar layar, target sentuh ≥40px, bantalan safe-area kiri/kanan, popover Ganti Akun tidak keluar layar. Di lanskap lebar header obrolan ringan menjadi satu baris. Semua aturan khusus iOS — Android dan desktop tidak berubah.
- **Cookie mode obrolan ringan iOS diperbaiki** (bukti foto: login Web hidup, kirim "halo" di mode ringan menjawab "Masuk ulang — Cookie login tidak terbaca"). Akar masalah: di iOS 17+ cookie login hanya hidup di `WKWebsiteDataStore` WebView akun, sedangkan export cookie untuk protokol ringan membuat instance dataStore baru yang bisa tidak melihat cookie sesi itu, dan sinkron cookie ke penyimpanan aplikasi dimatikan di iOS 17+. Sekarang satu instance dataStore per akun dipakai bersama oleh WebView dan export/import/copy cookie, cookie disinkron otomatis dari WebView yang hidup (saat login terkonfirmasi, halaman selesai muat, kembali/tutup/ganti akun) sebagai cadangan export, dan cadangan dibersihkan saat logout terkonfirmasi/hapus profil. Alur yang diharapkan: login di Web → kembali → buka obrolan ringan → kirim pesan langsung dijawab tanpa login ulang.
- **Grup di HP/tablet sekarang benar-benar menjawab** (bukti iPhone lanskap: kirim "halo" ke grup Muse, balasan berlabel "Terblokir" berisi pesan generik "Perangkat seluler hanya mendukung koneksi langsung…"). Akarnya dua lapis: cookie login iOS yang tidak terbaca (sama dengan akar mode ringan di atas — sudah diperbaiki), dan jalur grup seluler yang masih digerbangi sakelar koneksi langsung/obrolan ringan padahal di seluler koneksi langsung adalah satu-satunya jalur (tidak ada cadangan WebView seperti desktop), jadi sakelar mati — misalnya tersinkron dari desktop — membuat grup mati total. Sekarang di Android/iOS anggota grup Muse/Hark/Cue/Xiaodou/Dot **selalu memakai koneksi langsung protokol** tanpa langkah tersembunyi; sakelar di Pengaturan tetap dihormati di desktop (mati = cadangan WebView) dan ada penjelasan jujurnya di layar Pengaturan seluler. Kill switch Wajib VPN/Proxy tidak berubah: akun terblokir tetap ditolak sebelum pesan grup terkirim.
- **Pesan error grup spesifik per penyebab**: cookie login kosong di seluler sekarang berstatus **Masuk ulang** dengan teks "Cookie login tidak terbaca — buka akun ini di Web, pastikan sudah login, lalu kembali dan coba lagi" (sama seperti Cue/Xiaodou/Dot dan mode ringan), akun anggota yang sudah dihapus disebut apa adanya, dan label status error grup diganti "Terblokir" → **"Gagal terkirim"** agar tidak menyesatkan. Pesan generik lama dihapus.
- **Gelembung error/status tidak lagi pecah per suku kata** (grup + obrolan ringan, potret+lanskap, skala 70–150%): kotak error yang tadinya sebaris dengan deret tombol (Coba lagi/Sinkronkan balasan/Lihat) merebut lebar sampai teks terjepit selebar suku kata; sekarang di seluler teks utuh bertumpuk di atas tombol yang membungkus rapi, gelembung error/status punya lebar minimum wajar, dan kata tidak dipecah. Pratinjau komputer (markup meniru aplikasi + CSS asli, iPhone 390×844/844×390 skala 70/90/100/125/150%): nol kata pecah, nol overflow, tombol utuh di dalam gelembung — CSS lama mereproduksi 15–22 kata pecah pada ukuran yang sama.
- **Batas jujur**: Swift tidak bisa dikompilasi di komputer pengembangan ini — bukti akhir adalah build GitHub Actions + tes di iPhone asli (potret/lanskap, skala 70/100/150%, login Web → obrolan ringan kirim "halo"; login Web → grup Muse kirim "halo" harus dijawab; gelembung error bila dipicu teksnya utuh). Pratinjau komputer (Chrome headless, header frontend ukuran iPhone 390×844/844×390 skala 70/100/150% + simulasi lebar bilah native) bersih dari overflow/tombol terpotong.

---

# Catatan Perubahan — DL Akun Manager v0.7.16-ID

## v0.7.16-ID — 📱 tata letak iOS responsif di semua skala zoom UI 70–150%, potret + lanskap

- **Akar masalah** (bukti foto iPhone v0.7.15, zoom 90%): tata letak seluler dirancang untuk lebar potret ±390pt. Di lanskap daftar Kontak/Pesan/Saya satu kolom melebar sepenuh layar sehingga ruang kosong besar di kanan tiap baris, filter "Bisa Dipakai"/"Tampilan ringkas" terjepit, tombol + melayang jauh, dan modal Pengaturan aplikasi menempel separuh kiri. Zoom iOS memakai pageZoom WKWebView, jadi lebar CSS efektif berubah mengikuti skala (potret 557px pada 70% sampai 260px pada 150%; lanskap 1206px sampai 563px) — breakpoint baru memakai lebar/tinggi CSS efektif itu.
- **Lanskap lebar (≥600px CSS, skala 70–125%)**: Kontak menjadi kolom kategori berdampingan dua kolom seimbang (tiga kolom pada ≥1024px/skala 70–80%), Pesan dua/tiga kolom, Saya profil sepenuh lebar + dua kelompok menu berdampingan, Browser terpusat selebar wajar, gelembung obrolan grup tidak melebar sepenuh layar. Semua pill filter terlihat penuh membungkus rapi, tombol Tampilan ringkas utuh di ujung kanan, tombol + kategori ukuran sentuh 30px menempel di kepala kategorinya.
- **Modal selalu lebar wajar terpusat** (Pengaturan aplikasi 680px, Tambah/Edit akun, grup, sinkron, dasbor 640px, dialog lain termasuk kill switch 560px; tidak pernah melebihi layar) dengan bantalan safe-area notch/home indicator, isi bisa digulir di lanskap pendek (tinggi CSS sampai 260px pada skala 150%), tab Pengaturan dan baris Bahasa/Zoom font & UI tidak lagi terjepit di kiri. Overlay obrolan langsung layar-penuh tidak berubah.
- **Potret skala besar (≤360px CSS, skala 125–150%)**: semua pill filter membungkus terlihat penuh, baris pengaturan/proxy/tombol modal membungkus tanpa tumpang tindih atau terpotong, sub-baris akun (IP/lokasi/mode) membungkus, label nav bawah tetap terbaca. Potret normal (90–100%) tampil seperti sebelumnya.
- **Lanskap pendek (tinggi ≤500px CSS)**: kepala, pencarian, bilah filter, dan nav bawah dipadatkan agar isi tetap terjangkau; nav bawah tetap di atas home indicator dan bantalan safe-area kiri/kanan (notch) dihormati di semua layar dan modal.
- **Tidak berubah**: hanya CSS tata letak/skala khusus iOS (`:root[data-platform="ios"] .wx-mobile`) — Android dan desktop tidak tersentuh, tidak ada id elemen, logika, fitur, atau data tersimpan yang berubah. Pratinjau komputer (Chrome headless, lebar iPhone 390/844pt pada skala 70/90/100/125/150%) bersih dari overflow horizontal di Kontak/Pesan/Saya/modal Pengaturan/Tambah akun/grup/kill switch; bukti akhir tetap tes di iPhone asli.

---

# Catatan Perubahan — DL Akun Manager v0.7.15-ID

## v0.7.15-ID — 🛡️ kill switch benar-benar menutup: WebView akun terblokir ditutup seketika, semua jalur internet tanpa jalur sah ditolak di backend

- **Akar masalah** (bukti foto 2026-12-20 01:38): kill switch v0.7.8 hanya hidup di frontend — banner menulis akun terblokir, tetapi WebView akun yang sudah login tetap terbuka dan kolom kirim pesan masih ada. Sekarang sakelar **persisten di backend** (pengaturan aplikasi, nilai lama frontend dimigrasikan sekali) dan gerbangnya di lapisan terdalam: Rust untuk desktop/protokol, cermin native Android untuk activity WebView.
- **WebView ditutup seketika**: menyalakan sakelar sementara chat terbuka, mengganti mode akun ke Langsung/tidak valid, menghapus pool/WireGuard yang dipakai, atau membuka aplikasi dengan sakelar aktif — WebView akun terblokir langsung ditutup (desktop: entri WebView terisolasi + popup dihancurkan, slot aktif dibersihkan; Android: activity akun ditutup tanpa menyimpan halaman, halaman parkir dibuang, gerbang native mencegah restore/buka ulang). Tidak ada halaman web akun terblokir yang tampil atau bisa diketik. Akun jalur valid tidak disentuh; mematikan sakelar atau mengganti mode ke jalur valid membuka kembali normal.
- **Semua jalur jaringan akun terblokir ditolak di backend dengan alasan jujur**: buka/login WebView (termasuk login Cue/Hark/Dot/Xiaodou, impor cookie/token, QR/SMS/SSO), kirim grup (termasuk kirim ulang, sinkron balasan, giliran antre/failover, persetujuan), chat protokol/obrolan ringan (termasuk giliran antre dan persetujuan), Prompt Terjadwal, Kontrol Desktop (sesi berjalan dihentikan bila pelaksana/grupnya terblokir), **cek kesehatan dan IP probe akun terblokir sekarang ikut ditolak** (sebelumnya masih diizinkan), Ganti IP, tes proxy kosong/langsung, segarkan/prewarm, sinkron diam-diam, dan status/kuota latar. Agen eksternal API/CLI ikut terblokir selama sakelar aktif (jaringan sistem, tanpa mode Proxy/WireGuard).
- **Jaringan aplikasi tanpa jalur aman ikut ditolak**: cek/unduh pembaruan (tidak ada jalur Proxy/WireGuard untuknya), tautan luar, browser ringan, situs resmi, sinkron cloud/WebDAV/relay, mengambil node langganan dari URL, login WeChat iLink, serta media/avatar/pratinjau PDF jarak jauh di UI utama (media lokal/cache tetap bisa dibuka). Kanal IM dan browser bridge dihentikan/tidak dimulai selama sakelar aktif (pengaturannya tetap tersimpan).
- **Tetap boleh (lokal)**: kunci PIN, pengaturan termasuk mematikan sakelar, edit akun/mode, backup/restore lokal, galeri/pencarian lokal, hapus akun/bersihkan data lokal, sinkron LAN lokal, menempel isi langganan, menguji alamat proxy/pool yang diisi (trafik lewat proxy itu sendiri), dan cek kesehatan/IP akun jalur valid lewat jalurnya.
- **Batas jujur**: aplikasi tidak bisa memutus/mendeteksi VPN sistem pihak ketiga (mis. Avira) — akun Langsung tetap terblokir walau VPN sistem menyala. Akun Proxy/Pool/WireGuard yang valid tetap internet lewat jalurnya sendiri, dan aplikasi tidak bisa membuktikan server proxy/VPN benar-benar meneruskan trafik sebelum koneksi pertama. Permintaan yang sudah benar-benar terkirim sebelum sakelar dinyalakan tidak bisa ditarik kembali; giliran antre berikutnya ditolak dan WebView ditutup. Di iOS tidak ada activity terpisah/cermin native Android — gerbang backend+frontend yang berlaku.
- **Tidak berubah**: id elemen lama, kunci PIN, mode koneksi per akun, data tersimpan, dan perilaku saat sakelar mati (persis v0.7.14).

---

# Catatan Perubahan — DL Akun Manager v0.7.14-ID

## v0.7.14-ID — unduhan SDK/NDK Android tahan gangguan jaringan (retry otomatis)

- **Build Android tidak lagi langsung merah karena unduhan rusak** (bukti Build installers #37: Windows, macOS, dan iOS hijau, Android merah di langkah "Install Android SDK and NDK" — unduhan NDK r28c rusak di tengah jalan, `Error on ZipFile unknown archive` pada 33%; bukan error kode aplikasi). Langkah instalasi SDK/NDK di workflow sekarang mencoba `sdkmanager` sampai **3 kali** dengan jeda bertambah (30 lalu 60 detik), membersihkan sisa unduhan (`.temp`) dan folder paket setengah jadi di antara percobaan agar arsip rusak tidak terbawa ke percobaan berikutnya, dan hanya meminta paket yang belum terpasang lengkap — paket yang sudah ada di runner dengan versi persis sama tidak diunduh ulang. Bila 3 percobaan tetap gagal, job tetap merah jujur dengan baris error yang jelas di log.
- **Tidak berubah**: semua fitur dan perilaku v0.7.13 di aplikasi (perubahan hanya di workflow build Android + nomor versi), varian build, target, nama artifact (`android-arm64-debug`/`android-universal-release`), dan job Windows/macOS/iOS.

---

# Catatan Perubahan — DL Akun Manager v0.7.13-ID

## v0.7.13-ID — perbaikan build desktop (Windows/macOS) dari Build installers #36

- **Build Windows dan macOS merah di Build installers #36** (Android dan iOS hijau, APK/IPA dari run itu tetap bisa dipakai): dua error compile Rust `E0499 cannot borrow locked as mutable more than once` di jalur Segarkan halaman desktop baru v0.7.12 — catatan galat halaman dibersihkan selagi entri WebView masih dipinjam secara mutabel. Sekarang urutan aksesnya dibalik (catatan galat dibersihkan dulu, baru entri dipinjam), perilaku Segarkan tidak berubah sama sekali: reload sungguhan di WebView yang sama, akun kedaluwarsa tetap tampil, status sesi web/protokol dan cookie rotasi sama seperti v0.7.12.
- **Tidak berubah**: semua fitur dan perilaku v0.7.12, id elemen, kunci PIN, mode koneksi/kill switch, Kontrol Desktop, data tersimpan, dan perilaku HP.

---

# Catatan Perubahan — DL Akun Manager v0.7.12-ID

## v0.7.12-ID — akun kedaluwarsa tidak hilang dari daftar, Segarkan = reload sungguhan, status sesi tidak salah baca, cookie rotasi ditulis balik

- **Akun tidak lagi hilang dari Kontak/Pesan saat sesi kedaluwarsa** (bukti video Windows 2026-12-19, akun Muse TEST AGENT): akar masalahnya filter tampilan, bukan data terhapus — filter cepat tersimpan "Bisa Dipakai" hanya meloloskan akun berstatus online, jadi begitu status berubah kedaluwarsa akun tersaring keluar dan daftar menulis "Muse · Meta 0". Sekarang akun yang perlu login ulang **selalu tampil** di Kontak, Pesan, dan ganti akun cepat, filter cepat apa pun yang aktif, juga tidak disembunyikan filter label Kontak (pencarian teks yang diketik sendiri dan filter platform Pesan tetap berlaku). Akun kedaluwarsa tampil dengan tanda **Masuk ulang** dan tombol **Login ulang** di baris Kontak/Pesan desktop maupun HP. Cek kesehatan dan Segarkan tidak pernah menghapus data akun.
- **Segarkan halaman = reload sungguhan di WebView yang sama**: dulu tombol Segarkan (header dan Aksi cepat) menutup WebView lalu membuat sesi baru dari awal — muncul "Memuat <akun>" lama dan bisa jatuh ke halaman login walau chat tadi hidup. Sekarang halaman saat ini dimuat ulang di tempat (`location.reload`), halaman chat dan sesi dipertahankan, tanpa layar memuat. Jalan pemulihan terpisah **Muat ulang paksa (bila halaman macet)** ada di Aksi cepat panel Detail dengan konfirmasi dua langkah ("Klik lagi untuk muat ulang paksa — halaman dibuat ulang, bisa kembali ke login") — hanya pakai bila halaman benar-benar macet. Mode Obrolan ringan tetap hanya menyegarkan status protokol; tombol Muat ulang native di HP tidak berubah.
- **Status sesi tidak salah baca**: dulu jalur protokol yang menjawab kedaluwarsa langsung menetapkan "Sesi kedaluwarsa" + notifikasi Windows, walau halaman chat terbukti masih login. Sekarang dua sumber bukti diselaraskan dengan aturan tetap: bila halaman web terbukti login tetapi jalur protokol kedaluwarsa, statusnya **"Sesi web hidup — jalur protokol perlu login ulang"** (chat tetap bisa dipakai, akun tetap online, tidak ada notifikasi kedaluwarsa); notifikasi kedaluwarsa hanya bila benar-benar kedaluwarsa. Hasil cek kesehatan menampilkan keadaan yang sama apa adanya.
- **Cookie rotasi jalur protokol ditulis balik**: `Set-Cookie` dari respons protokol (penyegaran status, cek kesehatan, giliran grup/obrolan) dulu dibuang, sehingga cookie sesi yang dirotasi server tidak pernah sampai ke profil WebView dan jalur protokol berikutnya memakai cookie basi. Sekarang cookie rotasi disimpan di simpanan aplikasi per akun, dipasang ke profil WebView hanya bila lebih baru dari login manual dan nilai di WebView belum berubah sejak permintaan dikirim (domain/path/expires/secure/httpOnly dihormati sejauh API platform mengizinkan), dan dipakai jalur protokol berikutnya. Nilai cookie tidak pernah ditulis ke log, UI, atau notifikasi; cookie rotasi lama dibuang saat cookie diimpor manual/disinkronkan, data akun dibersihkan, atau akun dihapus. Batas jujur: di desktop non-Windows/macOS tidak ada API baca cookie profil yang sudah ada, jadi pemasangan di sana hanya dijaga waktu login manual; cookie tetap tersimpan dan dipakai jalur protokol.
- **Tidak berubah**: id elemen lama, kunci PIN, mode koneksi per akun, kill switch Wajib VPN/Proxy (Segarkan/Muat ulang paksa dan Login ulang tetap melewati gerbangnya), Kontrol Desktop, data tersimpan, dan perilaku HP.

---

# Catatan Perubahan — DL Akun Manager v0.7.11-ID

## v0.7.11-ID — tombol Aksi cepat panel Detail bisa diklik walau popover Ganti Akun terbuka

- **Akar masalah dari bukti foto Windows 2026-12-19** (mode Obrolan ringan, popover "Pilih akun untuk beralih" terbuka): tombol **Aksi cepat** di panel Detail kanan — Sematkan akun, Ubah nama/proxy/Cookie, Beralih ke mode web terisolasi, Salin Cookie — dan tombol **Cek ulang / Login ulang** di bagian Kesehatan akun terasa tidak bisa diklik. Tombol-tombol itu sebenarnya punya handler yang sama seperti di permukaan lain dan tidak dinonaktifkan di mode ringan; yang menelan klik adalah lapisan backdrop transparan sepenuh layar milik popover Ganti Akun (fixed, inset 0, z-index 59, di atas panel Detail yang tanpa z-index). Klik pertama ke mana pun hanya menutup popover, tombol di bawahnya tidak pernah menerima klik itu.
- **Perbaikan**: backdrop sepenuh layar dihapus. Klik di luar popover kini ditangani satu listener capture global yang hanya menutup popover, lalu klik yang sama tetap diteruskan ke tombol tujuannya — jadi satu klik pada Aksi cepat langsung bekerja sekaligus menutup popover, di mode Obrolan ringan maupun mode web terisolasi, desktop maupun HP. Klik tombol Ganti Akun tetap membuka/menutup popover, klik akun di dalam popover tetap berpindah akun seperti sebelumnya.
- **Tidak berubah**: handler dan fungsi tiap tombol Aksi cepat/Cek ulang/Login ulang (jalur yang sama seperti sebelumnya, bukan sistem kedua), id elemen, kunci PIN, mode koneksi/kill switch, Kontrol Desktop, data tersimpan, dan backend Rust (frontend saja).

---

# Catatan Perubahan — DL Akun Manager v0.7.10-ID

## v0.7.10-ID — ikon menu Saya satu warna + catatan perubahan sinkron satu sumber

- **Ikon menu Saya seragam satu warna** (bukti foto HP 2026-12-19): Kesehatan akun, Prompt Terjadwal, Backup otomatis terjadwal, Kontrol Desktop, dan Wajib VPN/Proxy (kill switch) sebelumnya emoji berwarna campur ikon garis hijau. Sekarang kelimanya ikon garis satu warna yang sama dengan ikon menu lain (hati+denyut, jam alarm, floppy, monitor, perisai) dan semua ikon Saya disamakan ukurannya — aksen hijau yang sama di mode terang dan gelap. Ikon yang sama di rail desktop (Backup/Kontrol/VPN wajib), judul modal fitur itu, tombol Jadwal, dan tombol Cek kesehatan juga diseragamkan. Teks, urutan, fungsi, dan id tidak berubah; emoji di dalam teks pemberitahuan dan label mode koneksi (chip) tetap seperti sebelumnya.
- **Catatan perubahan di aplikasi sinkron**: Pengaturan aplikasi → Tentang sebelumnya menampilkan catatan lama era 0.6.8 di bawah judul versi berjalan. Sekarang judul mengikuti versi aplikasi dan isinya dibaca dari satu sumber yang sama dengan file catatan perubahan repo ini (versi berjalan + tiga versi sebelumnya: mode koneksi per akun 0.7.7, kill switch Wajib VPN/Proxy 0.7.8, perbaikan layout modal Tambah akun + impor file .conf WireGuard + tombol Tampilan ringkas rapi 0.7.9, ikon Saya seragam 0.7.10), jadi tidak basi lagi selama file ini diperbarui tiap rilis. Dijaga tes `tests/changelog.test.mjs` yang memastikan bagian teratas file ini sama dengan versi aplikasi.
- **Tidak berubah**: kunci PIN, mode koneksi/kill switch, Kontrol Desktop (termasuk dialog tugasnya), data tersimpan, dan backend Rust (frontend saja).
- **README diperbarui** — header tengah berlogo aplikasi + tagline + badge versi/platform/bahasa/lisensi, tabel fitur utama, berbagai blok kode (mode koneksi, alur kill switch, JSON aksi Kontrol Desktop, templat variabel, nama file backup), blockquote peringatan PrivateKey dan berhenti darurat, tabel impor config & backup, serta tanya-jawab singkat yang bisa dilipat. Dokumentasi saja, versi aplikasi tetap v0.7.10-ID, tidak perlu build ulang.

---

# Catatan Perubahan — DL Akun Manager v0.7.9-ID

## v0.7.9-ID — perbaiki tumpang tindih modal akun + impor file .conf WireGuard + tombol ringkas sejajar filter

- **Teks Mode koneksi tidak lagi tumpang tindih tombol** (bukti foto HP 2026-12-19): di modal tambah/edit akun, teks petunjuk di bawah tombol Mode koneksi (Langsung/Proxy/Proxy Pool/WireGuard) sebelumnya mulai di belakang tombol baris kedua dan terbaca kacau di semua mode. Penyebabnya margin negatif teks petunjuk dan `display:flex` pada bagian lipat `<details>` Jaringan lanjutan yang tidak andal di WebView Android. Sekarang bagian itu memakai aliran blok dengan jarak eksplisit, tidak ada isi modal yang menyusut di bawah tinggi alaminya, label tombol mode/footer/baris proxy membungkus rapi, dan modal bisa digulir sampai tombol Batal/Buat dan buka (atau Simpan di edit akun) di semua skala tampilan 70–150% dan lebar layar.
- **📁 Impor file .conf WireGuard**: tombol baru di bagian WireGuard pada tambah akun **dan** edit akun. Membuka pemilih file (mekanisme yang sama seperti lampiran/suara/cadangan), membaca isi file teks `.conf`, dan mengisikannya ke textarea WireGuard yang sama untuk ditinjau — nama file ditampilkan dan **belum tersimpan** sampai Buat dan buka / Simpan / Impor-Simpan WireGuard ditekan, dengan validasi yang sama seperti tempel manual (config rusak tetap ditolak saat simpan). Isi config hanya dibaca di perangkat ini, tidak dikirim ke mana pun; peringatan rahasia PrivateKey tetap tampil. File kosong, bukan teks (biner), atau lebih besar dari 64 KB ditolak dengan pesan jelas Bahasa Indonesia. Kembali dari pemilih file tidak langsung mengunci PIN (pengecualian alur eksternal, dibatasi batas idle/5 menit).
- **Tombol Tampilan ringkas sejajar baris filter** (bukti foto HP 2026-12-19): di tab Pesan dan Kontak tombol itu sebelumnya menggantung sendiri di kanan baris kedua bawah chip filter (Semua Akun/Bisa Dipakai/Kuota Menipis/Perlu Login). Sekarang chip filter berada di satu baris yang bisa digulir horizontal dan tombol **Tampilan ringkas/standar** tetap sejajar di ujung kanan baris yang sama, konsisten Pesan + Kontak (dan desktop) di semua skala tampilan. Fungsinya tidak berubah.
- **Tidak berubah**: mode koneksi dan kill switch, kunci PIN (selain pengecualian pemilih file di atas), Kontrol Desktop, data tersimpan, dan backend Rust (frontend saja).

---

# Catatan Perubahan — DL Akun Manager v0.7.8-ID

## v0.7.8-ID — 🛡️ Wajib VPN/Proxy (kill switch)

- **README ditulis ulang** — lebih ringkas dan menarik dengan emoji dan blok kode contoh (mode koneksi, JSON aksi Kontrol Desktop, templat variabel); bagian lama yang tidak lagi relevan dihapus. Dokumentasi saja, versi aplikasi tetap v0.7.8-ID, tidak perlu build ulang.
- **Sakelar global di Saya**: sel **🛡️ Wajib VPN/Proxy (kill switch)** di Saya (HP) dan tombol 🛡️ VPN wajib di rail kiri (desktop) membuka modal pengaturan yang sama. Bawaan **mati**, tersimpan lokal di perangkat ini (pola Prompt Terjadwal/backup otomatis/Kontrol Desktop). Modalnya memuat keterangan jujur dan, saat aktif, daftar akun yang sedang terblokir beserta alasannya.
- **Akun Langsung terblokir saat aktif**: membuka chat personal/login WebView ditolak dengan layar jelas + tombol **Buka Jaringan lanjutan akun ini** (jalur chip mode yang sama); kirim pesan grup yang melibatkan akun terblokir (target terpilih, @mention, kanal otomatis, atau semua anggota) ditolak **sebelum terkirim** dan menyebut akunnya, draft tetap utuh; Prompt Terjadwal ke akun/grup terblokir tidak jalan dan alasannya tercatat di status jadwal itu; sesi Kontrol Desktop tidak mulai bila pelaksana/grupnya terblokir (kontrol lokalnya sendiri tidak terpengaruh, pengiriman ke grup mengikuti aturan grup). Gerbang yang sama menutup kirim ulang/sinkron balasan grup, persetujuan grup/personal, impor Cookie, bersihkan sesi/masuk ulang, dan login dot/xiaodou.
- **Fail-closed**: mode Proxy/Pool/WireGuard yang pengaturannya kosong/hilang (alamat proxy kosong, pool belum dipilih atau sudah dihapus, config WireGuard kosong) ikut terblokir saat sakelar aktif dengan alasan yang disebut — tidak pernah diam-diam jatuh ke jalur Langsung. Logika murni `killSwitchBlockReason`/`killSwitchDraftBlockReason` di `src/connectionMode.ts`, diuji `tests/killSwitch.test.mjs`.
- **Tambah/edit akun**: selama sakelar aktif tombol **🌐 Langsung** nonaktif + keterangan, tambah akun mulai dari mode Proxy/WireGuard dan login pertama wajib Proxy/Pool/WireGuard. Edit akun lama mode Langsung tetap bisa dibuka untuk mengganti mode (tidak terkunci keluar dari perbaikan); menyimpan tetap Langsung ditolak dengan pesan jelas.
- **Indikator**: strip merah di atas daftar Kontak dan Pesan (HP + desktop, sekali tiap permukaan) saat sakelar aktif, menyebut jumlah akun terblokir; chip kartu Kontak akun terblokir menjadi **⚠️ Langsung — terblokir** (mode lain tanpa config: ⚠️ mode — terblokir), tetap satu chip per kartu, ketuk membuka Jaringan lanjutan.
- **Tetap boleh saat aktif**: membuka aplikasi, kunci PIN, pengaturan (termasuk mematikan sakelar ini), edit akun/mode, backup/restore, galeri/pencarian lokal, hapus akun. (Cek kesehatan/IP akun terblokir yang di versi ini masih diizinkan sudah ditolak sejak v0.7.15.) **Sakelar mati = perilaku persis v0.7.7.**
- **Batas jujur**: aplikasi tidak bisa membuktikan server VPN/proxy benar-benar meneruskan trafik sebelum koneksi pertama — cek kesehatan/IP di kartu akun adalah buktinya. VPN sistem pihak ketiga (mis. Avira) berjalan di tingkat sistem dan tidak terdeteksi aplikasi ini, jadi akun mode Langsung tetap terblokir walau VPN sistem menyala. (Batas versi ini — WebView yang sudah terbuka belum ditutup dan gerbangnya frontend saja — sudah diperbaiki di v0.7.15: WebView akun terblokir ditutup seketika dan gerbangnya di backend.)

---

# Catatan Perubahan — DL Akun Manager v0.7.7-ID

## v0.7.7-ID — Mode koneksi eksplisit per akun (Langsung / Proxy / Proxy Pool / WireGuard (VPN))

- **Pemilih Mode koneksi**: bagian 🌐 Jaringan lanjutan di modal tambah + edit akun kini diawali pemilih **Mode koneksi** (🌐 Langsung / 🧦 Proxy / 🔀 Proxy Pool / 🛡️ WireGuard (VPN)). Memilih mode menampilkan hanya pengaturan mode itu: Proxy = alamat + Uji dan cek IP (+ relai global di desktop), Pool = pilihan pool + node + uji, WireGuard = tempel `.conf` + Impor/Hapus seperti sebelumnya, Langsung = keterangan jaringan sistem. Judul lipatan menampilkan mode terpilih.
- **Mode terpilih benar-benar dipakai**: field `connectionMode` baru tersimpan per akun. Jalur efektif backend (`resolve_account_effective_proxy`, satu pintu untuk chat protokol, WebView, cek kesehatan, dan probe IP) membaca mode itu saja, mengalahkan prioritas lama WireGuard > pool > proxy > langsung di semua jalur — termasuk grup isolasi WebView, zona waktu pool, rantai relai, badge proxy, modal pool, dan impor Cookie. Pengaturan mode lain yang tersimpan **tidak dihapus**, hanya tidak dipakai selama mode lain aktif. Mode terpilih yang pengaturannya hilang adalah error jujur, bukan diam-diam jatuh ke jalur lain (pool kosong/dihapus dari tempat lain tidak lagi diam-diam langsung; menghapus pool aktif menjatuhkan mode ke config tersimpan berikutnya).
- **Migrasi data lama**: akun lama tanpa field mode terbaca persis seperti sebelumnya (ber-WireGuard → WireGuard, ber-pool → Pool, ber-proxy → Proxy, selain itu Langsung), tidak ada config yang hilang. Label akun tetap bekerja; mode ikut backup `.dlam` karena field-nya di record akun, dan backup lama tanpa mode tetap terbaca.
- **Chip mode Kontak**: chip kecil mode aktif di kartu Kontak HP + desktop untuk Proxy/Pool/WireGuard (Langsung tanpa chip agar kartu bersih), menyatu menggantikan chip 🛡️ WireGuard v0.7.4 — tidak dobel. Ketuk chip membuka edit akun dengan Jaringan lanjutan terbuka. Baris 🌐 IP dan cek kesehatan menyebut mode/jalur yang sama persis dengan pemilih; pindah mode memicu cek kesehatan sekali agar baris IP langsung segar.
- **Keterangan jujur VPN** di Jaringan lanjutan: WireGuard di aplikasi ini adalah VPN per akun di dalam aplikasi, bukan VPN sistem seluruh HP/PC; aplikasi VPN lain (mis. Avira) berjalan di tingkat sistem dan tidak diatur dari sini. Isi config/PrivateKey tetap hanya tampil di textarea yang sudah ada.
- **Tambah akun sebelum login**: mode + pengaturannya berlaku sejak login pertama seperti WireGuard v0.7.4; mode WireGuard dengan config rusak/kosong (juga Proxy tanpa alamat, Pool tanpa pool) ditolak dan akun tidak tercipta. Di edit akun, menekan Simpan pada mode WireGuard ikut menyimpan config draft yang berubah (tervalidasi), tidak wajib tombol Impor terpisah.
- **Tidak berubah**: kunci PIN, Kontrol Desktop, label, backup otomatis, dan perilaku akun lama yang tidak disentuh modenya.

---

# Catatan Perubahan — DL Akun Manager v0.7.6-ID

## v0.7.6-ID — baris IP kartu Kontak tidak lagi ganda

- **Akar masalah dari bukti lapangan 2026-12-18**: kartu akun Kontak desktop menampilkan baris IP yang sama dua kali berturut-turut. Di kode, baris IP persisten (`renderAccountExitIpLineHtml`) dipanggil dua kali berurutan di templat baris Kontak desktop; ringkasan kesehatan sendiri tidak memuat IP/lokasi. Di kartu Kontak HP baris IP persisten justru belum tampil.
- **Perbaikan**: panggilan ganda di desktop dihapus; baris 🌐 IP persisten (IP · lokasi · jalur · jam · ⟳) kini tampil sekali di Kontak desktop dan HP, di bawah baris kesehatan (sesi/kuota/jalur).
- **Tidak berubah**: data tersimpan, probe IP, cek kesehatan, dan perilaku tombol ⟳.

---

# Catatan Perubahan — DL Akun Manager v0.7.5-ID

## v0.7.5-ID — perbaikan protokol Kontrol Desktop (dialog tugas, prompt keras, pengingat format)

- **Akar masalah dari bukti lapangan 2026-12-18 (Windows)**: sesi aktif putaran 0/20, tetapi AI membalas teks biasa + pilihan interaktif, lalu menolak tugas "buka notepad" dengan alasan hanya terhubung Chrome. Di kode lama prompt sesi hanya menyebut "tugas dari pesan pengguna terakhir" tanpa tugas yang sebenarnya, tombol mulai tidak menanyakan tugas, dan balasan tidak valid diabaikan sambil menunggu tanpa batas.
- **Dialog tugas**: ketuk 🖥️ Kontrol Desktop membuka dialog "Tugas untuk AI" (wajib isi, maks 2.000 karakter; kosong ditolak) + pilihan anggota pelaksana bila grup >1 anggota. Tugas dikutip jelas di prompt sesi dan banner sesi; pesan sesi hanya ditujukan ke anggota pelaksana terpilih, dan hanya balasan anggota itu yang diproses.
- **Prompt sesi diperkeras**: menegaskan AI TERHUBUNG ke komputer pengguna lewat DL Akun Manager (aplikasi yang screenshot + klik/ketik), melarang penolakan "tidak bisa/hanya Chrome", mewajibkan balasan satu JSON aksi saja tanpa teks/penjelasan/pilihan interaktif/widget, daftar aksi + contoh persis, ukuran screenshot + koordinat piksel, ragu = `{"aksi":"screenshot"}`, selesai = `{"aksi":"selesai","ringkasan":"..."}`.
- **Pengingat format otomatis**: balasan tidak valid selama sesi menunggu aksi memicu pengingat singkat (contoh JSON benar + tugas diulang) maks 2 kali per putaran, tidak dihitung putaran aksi; tetap tidak valid = sesi berhenti dengan keterangan di banner/riwayat/grup. Token widget `[[hatch_widget:...]]` dibuang sebelum parsing.
- **Screenshot hasil** menyertakan pengingat satu baris "Balas hanya satu JSON aksi berikutnya."
- **Tidak berubah**: persetujuan per aksi, daftar blokir, berhenti darurat, batas putaran, sakelar utama bawaan mati, kunci PIN, mesin Rust desktop. Tes parsing/protokol diperluas 12 → 18 (penolakan teks, pilihan interaktif, tugas kosong, prompt, pengingat maks 2x).

---

# Catatan Perubahan — DL Akun Manager v0.7.4-ID

## v0.7.4-ID — jaringan lanjutan terlipat, WireGuard sejak tambah akun, chip Kontak

- **Bagian lipat 🌐 Jaringan lanjutan (Proxy & WireGuard)**: blok proxy/pool yang sudah ada dan blok WireGuard di modal tambah/edit akun kini satu `<details>`; tertutup bawaan, terbuka otomatis bila akun yang diedit sudah punya WireGuard/proxy/pool, dan keadaan lipat bertahan saat render ulang (mis. hasil uji proxy). Judul lipatan hanya menampilkan status ("🛡️ WireGuard terpasang"/"diisi"), tidak pernah isi config.
- **WireGuard di modal tambah akun**: textarea yang sama kini tersedia saat menambah akun, dengan petunjuk jujur bahwa config diterapkan saat "Buat dan buka", sebelum halaman login dibuka, plus tombol Hapus isian (belum ada yang tersimpan, jadi tidak ada tombol Impor/Simpan di mode tambah). Backend `add_account` menerima `wireguard_config` opsional: divalidasi penuh sebelum akun dibuat (config rusak = error, akun tidak tercipta) dan disimpan ke record sebelum sesi/login dibuka, termasuk jalur impor Cookie. Kosong = perilaku lama persis.
- **Peringatan rahasia**: kedua mode menampilkan peringatan config berisi PrivateKey dan tidak boleh dibagikan. Isi config hanya tampil di textarea edit yang sudah ada.
- **Chip 🛡️ WireGuard di kartu Kontak** (desktop + HP, bukan daftar Pesan/pemilih grup): hanya tampil bila config terpasang; ketuk membuka pengaturan akun itu dengan bagian jaringan lanjutan langsung terbuka.
- **Tidak berubah**: Impor/Simpan/Hapus WireGuard di edit akun, Matikan WireGuard dari detail kesehatan, baris IP/jalur, proxy pool, uji proxy, dan kunci PIN.

---

# Catatan Perubahan — DL Akun Manager v0.7.3-ID

## v0.7.3-ID — Kontrol Desktop versi dasar (Windows/macOS/Linux)

- **Perbaikan build Android (run #31 merah, macOS/Windows/iOS hijau)**: diagnosis dari diff + reproduksi lokal — crate desktop baru (enigo/xcap/image) terbukti tidak masuk graf dependensi Android (`cargo tree --target aarch64-linux-android`), plugin global-shortcut tetap desktop-only, dan `cargo check` Android arm64 + armv7 dengan NDK r28c lolos; tidak ditemukan penyebab kode. Workflow Android diperkeras: APK debug hanya dibangun untuk target aarch64 (satu-satunya yang diunduh), jeda retry 60 detik, dan baris error persis dari log ditampilkan bila gagal. Perilaku fitur tidak berubah.

- **Pengaturan 🖥️ Kontrol Desktop** (Saya, tombol rail desktop): sakelar utama bawaan MATI, kebijakan persetujuan "Selalu tanya saya" (bawaan) / "Otomatis semua (hanya daftar blokir)", putaran maks bawaan 20 (0 = tanpa batas), daftar blokir aplikasi satu per baris (bawaan Keychain Access + 1Password), pintasan berhenti darurat Ctrl+Shift+Esc (Cmd+Shift+Esc macOS), peringatan keamanan, catatan izin macOS, riwayat aksi sesi terakhir. Tersimpan di `dl.desktop_control.v1`. Di Android/iOS: keterangan jujur tidak tersedia, kontrol nonaktif.
- **Sesi di grup**: tombol 🖥️ Kontrol Desktop di header grup (desktop, sakelar ON, tidak terkunci PIN, satu sesi pada satu waktu) mengirim prompt sistem + screenshot awal sebagai lampiran; AI membalas satu blok JSON aksi per putaran (`screenshot/klik/klik_kanan/klik_dobel/gerak/ketik/tombol/gulir/selesai`), divalidasi ketat (koordinat dalam batas screenshot, teks maks 2.000, gulir 1–20, tombol daftar putih). Banner sesi aktif + tombol ⏹ Hentikan kontrol selalu terlihat.
- **Persetujuan**: kebijakan selalu-tanya menampilkan modal aksi persis (termasuk teks yang akan diketik) — Izinkan menjalankan, Tolak menghentikan sesi. Setelah aksi, screenshot hasil dikirim kembali ke grup. Aksi screenshot berikutnya juga lewat persetujuan pada kebijakan selalu-tanya.
- **Mesin Rust desktop saja** (enigo untuk input, xcap untuk screenshot layar utama lebar maks 1.600 JPEG di memori, tidak disimpan ke disk): koordinat dipetakan dari piksel screenshot ke layar asli; daftar blokir dicocokkan ke jendela aktif (judul/proses: Windows + macOS + Linux X11; Wayland murni bisa kosong) dan aksi yang cocok ditolak sebelum jalan. Berhenti darurat, mematikan sakelar, atau PIN mengunci menghentikan sesi.
- **Batas**: layar utama saja; macOS butuh izin Screen Recording + Accessibility; Linux Wayland screenshot/input bisa ditolak portal; di Windows Ctrl+Shift+Esc juga membuka Task Manager; kontrol jarak jauh antar perangkat belum ada.

---

# Catatan Perubahan — DL Akun Manager v0.7.2-ID

## v0.7.2-ID — draft per grup, variabel templat, pencarian grup, backup otomatis, label akun

- **Draft per grup 📝**: ketikan composer grup per grup dan chat personal per akun tersimpan otomatis ke localStorage (`dl.composer_drafts.v1`), bertahan pindah grup/tab dan setelah aplikasi ditutup; terkirim membersihkan draft, gagal kirim mengembalikan teks; indikator ✎ di daftar percakapan/Kontak. Lampiran tidak ikut draft.
- **Variabel templat ⚡**: templat boleh berisi `{{nama_variabel}}`; sisip lewat ⚡ atau `/` membuka modal isi variabel (variabel berulang ditanya sekali, nilai terakhir diingat di `dl.template_var_values.v1`, Batal tidak menyisipkan); tanpa variabel perilaku seperti sebelumnya.
- **Pencarian pesan grup 🔍**: pencarian lama ditingkatkan dengan daftar hasil (pengirim + jam + cuplikan tersorot, maks 100 terbaru), ketuk hasil melompat + menyorot bubble termasuk di luar 60 pesan terakhir.
- **Backup otomatis terjadwal 💾**: Saya → Backup otomatis terjadwal; harian/mingguan ke folder Download (`dl-akun-backup-otomatis-YYYYMMDD-HHmm.dlam`), hanya saat aplikasi terbuka, catch-up sekali bila terlewat, tunduk kunci PIN, Backup sekarang, info backup terakhir. File otomatis lama tidak dihapus otomatis.
- **Label akun 🏷️**: label teks bebas (maks 24 karakter) + 8 warna dari edit akun; chip di Kontak, Pesan, pemilih anggota grup; filter label di Kontak; field opsional di data akun sehingga data/backup lama tetap terbaca, label ikut backup `.dlam`.

---

# Catatan Perubahan — DL Akun Manager v0.7.1-ID

## v0.7.1-ID — galeri media grup

- **Galeri media grup**: tombol ikon galeri di header grup HP + desktop (plus tombol berlabel di laci alat grup HP) membuka modal berisi semua gambar/video dari pesan grup itu, terbaru di atas, grid thumbnail dengan nama anggota pengirim + jam/tanggal; video berikon play + durasi setelah metadata terbaca. Filter Semua/Gambar/Video dengan jumlahnya.
- **Pratinjau**: tap item membuka pratinjau besar di modal yang sama (gambar penuh, video controls + autoplay), dengan Unduh ke Unduhan (jalur `save_cached_media_to_downloads` yang sudah ada; media tanpa cache lokal memakai "Buka tautan asli"), Bagikan lewat Web Share API bila perangkat mendukung, dan "Lihat pesan" yang menutup galeri, memperluas batas render bila perlu, lalu menggulir + menyorot bubble asalnya.
- **Sumber data**: tampilan atas `msg.media` yang sama dengan bubble (termasuk video hasil pemulihan riwayat); tidak ada penyimpanan media kedua dan tidak ada perintah Tauri baru. Media gagal dimuat/kedaluwarsa tampil placeholder "Tidak dapat dimuat".
- **Kinerja**: tampil awal 60 item + "Muat lebih banyak", thumbnail gambar lazy-load, video hanya preload metadata. Galeri tunduk kunci PIN yang sama (layar kunci menggantikan seluruh UI).

## v0.7.0-ID — kunci PIN, notifikasi grup selesai, cek kesehatan akun

- **Kunci aplikasi (PIN)**: PIN 4–6 digit, hash SHA-256 ber-salt 20.000 iterasi (`dl.app_lock.v1`), layar kunci menutupi seluruh UI sebelum isi terlihat (termasuk gerbang native Android agar chat personal tidak sempat tampil), kunci otomatis saat dibuka/1/5/15 menit tidak aktif/ke latar belakang, 5× salah jeda 30 detik persisten. Tanpa biometrik; kunci layar, bukan enkripsi data; lupa PIN = reset data.
- **Notifikasi grup selesai**: satu ringkasan per putaran grup (semua mode), jeda verifikasi 3,5 detik agar estafet tidak memicu prematur, tanpa isi pesan; menggantikan notifikasi per anggota bila aktif; tidak tampil bila grup sedang dibuka dan aplikasi di depan; klik membuka grup. Pengaturan di Pengaturan → Notifikasi pesan (default aktif).
- **Cek kesehatan akun**: tombol di Kontak (HP + desktop) dan pintasan di Saya; menguji jalur efektif (WireGuard > pool > proxy > langsung) + sesi/kuota lewat refresh status ringan, tanpa mengirim pesan chat. Titik status hijau/kuning/merah/abu-abu + keterangan + jam cek di kartu, hasil tersimpan `dl.account_health.v1`; detail akun berisi rincian + Cek ulang/Login ulang/Matikan WireGuard.
- **IP keluar di kartu akun**: IP + negara/kota + jenis jalur + jam cek, diperbarui oleh cek kesehatan, Uji proxy/pool, dan Ganti IP; tombol ⟳ per kartu; tanpa probe latar belakang.
- **Rute awal**: membuka aplikasi selalu mendarat di tab Pesan setelah PIN; layar chat akun Android menutup diri sebelum terlihat saat kembali dari latar belakang, kecuali kembali dari pemilih file/kamera.

## v0.6.9-ID — WireGuard per akun, Prompt Terjadwal, templat sekali-tap

- **WireGuard per akun**: impor `.conf` (satu peer), tunnel userspace (boringtun 0.7 + smoltcp) ke SOCKS5 lokal, tanpa slot VPN Android, mengutamakan di atas proxy/pool; hanya TCP, DNS lewat tunnel.
- **Prompt Terjadwal**: sekali/harian/mingguan ke grup atau akun, berjalan selama aplikasi terbuka, menyusul sekali saat dibuka lagi, tersimpan lokal per perangkat.
- **Templat prompt sekali-tap**: tombol ⚡ di composer grup & personal, sisip di posisi kursor tanpa menghapus ketikan, simpan pesan jadi templat dengan nama/pintasan usulan otomatis, batas isi 2.000 → 4.000 karakter; pintasan `/` tidak berubah.
- **Perbaikan**: jarak kolom ketik grup di atas keyboard/navbar, video grup (host media metaaivm.com/meta.ai, batas cache 25 MB, pemulihan media yang terlambat masuk riwayat), ikon status bar mode gelap.
- **Build**: boringtun 0.6 menabrak snow/curve25519-dalek; naik ke boringtun 0.7 + Cargo.lock baru (snow 0.9.7, dalek 4.1.3).

---

# Catatan Perubahan — DL Akun Manager v0.6.8-ID

Basis: v0.6.7-ID-fix4. Versi naik ke **0.6.8** (`package.json`, `tauri.conf.json`, `Cargo.toml`, `DL_APP_VERSION`). Empat permintaan Vivi: perbaiki crash/freeze grup Multi AI + loading lama + tombol tidak responsif; optimalkan kecepatan buka, RAM/baterai, ukuran APK; perkuat keamanan login/session + perbarui library usang; waktu ala WhatsApp di chat grup Multi AI. Tidak ada fitur yang dihapus; mekanisme login/cookie, ganti akun, dan kompatibilitas cadangan `.dlam`/`.maam` tidak diubah.

## v0.6.8-ID — grup lebih ringan, timeout di mana-mana, jam ala WhatsApp

### 1. Freeze/crash grup, loading lama, tombol tidak responsif
- Penyebab freeze utama ditemukan: saat banyak anggota streaming bersamaan, event snapshot bisa datang puluhan kali per detik dan **tiap event me-render ulang seluruh layar** (termasuk markdown semua pesan). Kini render snapshot digabung: maksimal satu render per frame (`requestAnimationFrame` + dirty flag), snapshot terbaru yang dipakai.
- HTML markdown pesan grup kini di-cache per pesan — hanya pesan yang isinya berubah (sedang streaming) yang di-parse ulang.
- Daftar pesan grup dirender 60 pesan terakhir dulu; tombol **"Tampilkan pesan lama (n)"** membuka 60 berikutnya tanpa membuat posisi scroll melompat. Pencarian grup tetap menampilkan semua hasil cocok.
- Status anggota (sibuk/perlu login ulang) dihitung sekali jalan, bukan memindai semua pesan untuk tiap anggota di tiap render.
- **Timeout untuk semua perintah**: navigasi/ganti akun 30 dtk, kirim pesan grup 60 dtk, sinkron/coba lagi balasan 120 dtk, perintah lain 90 dtk, persetujuan grup 60 dtk. Invoke yang hang tidak lagi membuat tombol Kirim/tombol lain mati selamanya — setelah timeout tampil pesan error berbahasa Indonesia dan tombol hidup lagi. Operasi backend yang terlanjur jalan tidak dibatalkan; hasilnya tetap masuk lewat snapshot berikutnya.
- Perintah yang sama yang masih berjalan dan diketuk lagi kini memberi pemberitahuan "Perintah yang sama masih berjalan, tunggu sebentar." — sebelumnya ditolak diam-diam sehingga terasa seperti tombol tidak merespons.
- **Timeout panggilan plugin mobile (Rust)**: semua 19 metode plugin kini berbatas waktu (export cookie 20 dtk — ini di jalur grup; fetch/HTTP 75 dtk; buka sesi 60 dtk; simpan ke Unduhan 120 dtk; QR 300 dtk; login web 600 dtk; unduh+pasang APK 900 dtk; lain-lain 30 dtk). Sebelumnya tidak ada satu pun timeout di sisi Rust, jadi thread UI native yang macet bisa membuat turn grup menggantung tanpa batas.
- Riwayat grup dipangkas ke 120 pesan terakhir juga di jalur update (relay/komandan/watcher menambah pesan tanpa lewat jalur kirim). Koreksi catatan lama: batas grup sebenarnya **120**, bukan 80 — angka 80 adalah batas chat langsung.
- Perbaikan crash kecil: log trace Cue memotong teks per char (sebelumnya slice byte bisa panic di batas UTF-8).

### 2. Kecepatan buka, RAM/baterai, ukuran APK
- Profil Cargo release: `lto = "thin"`, `codegen-units = 1`, `opt-level = "s"` — binari release lebih kecil dan cepat (LTO tipis memberi sebagian besar manfaat LTO penuh dengan waktu build CI jauh lebih singkat). `panic` sengaja **tidak** diubah ke `abort` (pemulihan mutex-poison v0.6.5 butuh unwind).
- Profil Cargo dev: `opt-level = 1` — APK debug adalah yang benar-benar dipasang di HP, jadi kode Rust kini teroptimasi ringan (lebih cepat, `.so` lebih kecil daripada tanpa optimasi) dengan tambahan waktu build CI yang masih wajar. Konsekuensi: build Actions bisa sedikit lebih lama.
- Polling berhenti saat aplikasi di latar: poll QR Xiaodou (2 dtk), poll status IM (2 dtk), dan cek pembaruan berkala (30 mnt) kini dilewati saat `document.hidden` — hemat baterai; saat aplikasi kembali terlihat/fokus, pengecekan berjalan lagi seperti sebelumnya.
- Refresh kesehatan proxy ditunda 2,5 dtk setelah boot agar tidak berebut CPU/jaringan dengan render pertama (cek pembaruan sudah ditunda 3 dtk sejak sebelumnya, pre-warm 3 dtk).
- Build frontend dikunci eksplisit: minify aktif, tanpa sourcemap, tanpa laporan gzip. `pdfjs-dist` ternyata **sudah** lazy-load (chunk terpisah ±501 kB, tidak membebani buka aplikasi) — tidak diubah.
- Tidak ada dependensi npm/Rust yang jelas tak terpakai (semua terverifikasi dipakai), jadi tidak ada yang dihapus. Angka RAM/baterai/ukuran APK sebelum-sesudah tetap harus diukur dari artifact Actions + HP; tidak ada klaim angka di sini.

### 3. Keamanan login/session + library
- File data `accounts.json` (berisi api key, kata sandi sync, token) kini dibuat dengan izin **0600** di unix — tidak lagi bisa dibaca pengguna lain di mesin yang sama (desktop). Di HP sandbox aplikasi sudah privat.
- Safe Browsing WebView Android diaktifkan eksplisit (browser dalam aplikasi + webview akun); akses file/content WebView memang sudah mati sejak sebelumnya.
- Browser dalam aplikasi tidak lagi meneruskan skema berbahaya ke aplikasi lain (`intent:`, `file:`, `content:`, `javascript:`, `data:`, `blob:` di Android; `file:`/`javascript:`/`data:`/`blob:` di iOS) — tautan `tel:`/`mailto:` dan deep link aplikasi lain tetap bekerja.
- Log respons persetujuan Muse tidak lagi men-dump isi respons (hanya status HTTP).
- Library npm diperiksa (`npm outdated`): `@tauri-apps/api` 2.12.5 adalah versi 2.12.x terakhir (2.12.6 tidak ada untuk paket api) sehingga sudah selaras dengan CLI/Rust 2.12.6; `pdfjs-dist` 6.5.438 terbaru; TypeScript 5.9.3 dan Vite 6.4.6 adalah yang terbaru di jalur mayornya (TypeScript 7/Vite 8 adalah lompatan mayor yang belum teruji — tidak diambil). `npm audit` tidak bisa dijalankan dari lingkungan build ini (endpoint ditolak), jadi status kerentanan npm belum terverifikasi.
- Library Rust/Android **tidak** dinaikkan membabi buta: Tauri tetap dipin `=2.12.6`, dan menaikkan rand/base64/sha2/serde_yaml (deprecated upstream) atau AndroidX tanpa bisa mengompilasi lokal berisiko mematahkan build CI + jalur kripto/sync. Daftar kandidatnya dicatat untuk dinaikkan satu per satu dengan pengujian. `Cargo.lock` yang basi (versi aplikasi masih 0.6.1) diselaraskan ke 0.6.8; versi dependensi di lock akan ditulis ulang Cargo saat build CI.
- Cleartext HTTP **sengaja tetap diizinkan**: dibutuhkan sinkronisasi LAN, endpoint API kustom `http://` (mis. Ollama lokal), dan membuka situs `http://` di browser dalam aplikasi. Mempersempitnya akan mematahkan fitur-fitur itu.

### 4. Waktu ala WhatsApp di grup Multi AI
- Tiap bubble grup (pesan sendiri dan balasan anggota) kini menampilkan jam kecil **HH:MM** (24 jam) di pojok kanan bawah bubble. Waktu memakai `createdAtMs` yang memang sudah tersimpan; pesan lama tanpa waktu valid tidak diberi jam karangan.
- Pemisah tanggal ala WhatsApp saat hari berganti: **Hari ini** / **Kemarin** / mis. **12 Des 2026**. Pemisah waktu 5-menitan yang lama di grup digantikan pemisah tanggal ini; chat langsung tidak diubah tampilannya.

### Yang TIDAK diubah / ditunda (butuh pengujian atau keputusan terpisah)
- Emit snapshot penuh per potongan streaming di Rust (clone seluruh store) — perbaikan besar berikutnya adalah emit delta per pesan; rilis ini menggabung render di frontend dan memangkas riwayat, tapi biaya clone snapshot di Rust masih ada.
- Tulis store (fsync) masih di dalam lock global dan lampiran masih di-decode di dalam lock saat kirim grup — memindahkannya keluar lock menyentuh banyak jalur dan butuh pengujian native.
- Enkripsi `accounts.json` saat diam (at-rest) dan redaksi rahasia dari snapshot frontend: belum dikerjakan — formulir editor anggota API/WebDAV masih membaca nilai tersimpan dari snapshot, jadi redaksi sepihak akan mengosongkan isian saat menyimpan. Perlu desain khusus (flag "terisi" + jalur simpan yang tidak menimpa).
- Minify/R8 release Android tidak bisa diatur dari repo: `src-tauri/gen/android` dibuat di CI dari template Tauri dan tidak di-commit, jadi pengaturan release-nya adalah bawaan template. Mengendalikannya berarti meng-commit folder generate itu atau mem-patch-nya di CI.
- Kenaikan library Rust (rand, base64, sha2, serde_yaml→pengganti, tokio-tungstenite) dan AndroidX (core-ktx, activity-ktx, browser, zxing lama): dicatat sebagai kandidat, dinaikkan satu per satu dengan build CI sebagai bukti.
- Verifikasi: `npm run build` (tsc + vite) lolos lokal. Rust/Kotlin/Swift/Android/iOS **belum terkompilasi lokal** (tidak ada cargo/java di mesin ini) — GitHub Actions adalah pemeriksaan native yang sebenarnya, lalu tes di HP.

## v0.6.7-ID-fix4 — impor .dlam tidak bisa + batas atas browser

- Masalah impor: tombol "Pilih File" di HP tidak bisa memilih file `.dlam` — atribut `accept=".dlam,..."` membuat pemilih file Android mengabaikan file berekstensi tak dikenal sehingga file cadangan tampak tidak bisa dipilih. Perbaikan: filter `accept` dihapus dari pemilih file, jadi semua file tampil dan `.dlam` bisa dipilih. Jalur tempel isi file dan dekripsi tidak diubah.
- Deskripsi cadangan: setelah file dipilih (atau isi ditempel), kini tampil deskripsi cadangan di bawah pemilih file — jumlah akun, tanggal ekspor, dan platform asal — dibaca dari header amplop terenkripsi tanpa perlu kata sandi, supaya isi cadangan bisa dipastikan sebelum dekripsi.
- Batas atas browser: bilah atas browser Android kini berlatar abu-abu muda, supaya ada batas yang jelas dengan status bar sistem (sebelumnya keduanya sama-sama putih sehingga terlihat menyatu). Jarak atas setinggi status bar dari fix3 tetap dipertahankan, begitu juga garis pemisah di bawah bilah.
- Catatan: permintaan optimalisasi RAM dan ukuran APK tidak dikerjakan di rilis ini — audit ukuran APK sebelumnya tidak menghasilkan laporan, dan yang sudah bisa dilakukan sudah ada di v0.6.4/v0.6.5 (APK debug arm64 saja, strip simbol, JSON store ringkas, dan perbaikan performa). Zip ini kumulatif dan sudah mencakup fix3, jadi fix3 tidak perlu dipasang terpisah.

## v0.6.7-ID-fix3 — ikon revisi (elemen lebih kecil) + bilah browser menutupi status bar

- Ikon dibuat ulang dari gambar revisi Vivi (elemen tengah lebih kecil, ruang biru gelap lebih lega) ke semua 55 file ikon yang sama seperti fix2: logo dalam aplikasi, ikon Tauri + Windows + `icon.ico`/`icon.icns`, semua `ic_launcher` Android, 18 ikon AppIcon iOS, dan ikon ekstensi browser. Zip fix2 yang lama sudah tidak berlaku — pakai fix3 ini.
- Masalah: bilah atas browser Android menempel di ujung atas layar sehingga bertumpuk dengan status bar sistem (jam, ikon notifikasi, baterai), seperti terlihat di screenshot Vivi. Penyebab: `BrowserActivity` menggambar konten dari y=0 tanpa jarak untuk status bar.
- Perbaikan: bilah atas kini diberi jarak atas setinggi status bar sistem (`status_bar_height`, cadangan 24dp bila tidak terbaca), jadi bilah alat duduk tepat di bawah status bar. iOS tidak diubah — bilah di sana sudah menempel ke `safeAreaLayoutGuide` sehingga sudah benar.

## v0.6.7-ID-fix2 — ganti semua ikon aplikasi ke ikon baru

- Ikon lama (gembok pixel-art) diganti semua dengan ikon baru kiriman Vivi (tiga sosok, perisai robot, tombol +, panah melingkar, latar biru gelap) di 55 file: logo dalam aplikasi `public/logos/app-logo.png`, ikon utama Tauri `icon.png` + `32/64/128/256` + 9 logo Square Windows + `StoreLogo.png`, `icon.ico` (16/32/48/64/128/256) dan `icon.icns` (macOS), semua `ic_launcher`/`ic_launcher_round`/`ic_launcher_foreground` Android (mdpi–xxxhdpi) + `android-foreground.png`, 18 ikon AppIcon iOS, dan ikon ekstensi browser (32/64/128). Semua ukuran dan nama file dipertahankan seperti sebelumnya; hanya gambarnya yang diganti.

## v0.6.7-ID-fix1 — bilah atas browser berantakan

- Masalah: bilah atas `BrowserActivity` tampil tidak rapi — tombol ‹ › ↻ ✕ berupa kotak abu-abu lebar (Button bawaan punya lebar minimum dan latar sendiri), sehingga bilah alamat jadi sempit dan URL terpotong hanya `https://`.
- Perbaikan: tombol bilah atas kini memakai TextView (mengukur selebar isi, tanpa latar abu-abu); bilah alamat berbentuk kapsul abu-abu muda dengan padding yang cukup; ditambah garis pemisah tipis di bawah bilah atas. Tombol kembali/maju yang tidak aktif kini dibuat redup supaya jelas. Bilah alamat tidak lagi ditimpa saat pengguna sedang mengetik (teks URL hanya diperbarui bila bilah tidak fokus), dan mengetuknya langsung memilih semua teks supaya bisa ketik URL baru.

- Masalah: di v0.6.6, mengetuk Buka membuka Chrome Custom Tabs (Android) / Safari (iOS) — tampilannya UI browser sistem dan terasa pindah ke aplikasi lain.
- Perbaikan: halaman kini dibuka di WebView milik aplikasi sendiri — Android: `BrowserActivity` baru (WebView + bilah alamat, tombol kembali/maju/muat ulang/tutup, bilah progres, unduhan via DownloadManager ke folder Download); iOS: `BrowserViewController` baru (WKWebView + bilah alat yang sama). Navigasi http/https tetap di WebView; tautan skema lain (mis. `tel:`, `mailto:`) dibuka ke aplikasi terkait.
- Perintah `open_light_browser` kini memanggil metode plugin baru `openBrowserWebView` di kedua platform; jalur login `open_auth_tab` (Custom Tabs untuk OAuth) tidak diubah. Metode iOS lama `openBrowserTab` (Safari) dihapus.
- Batasan: cookie/sesi browser ini terpisah dari sesi akun (tidak memakai profil akun); iOS belum menangani unduhan (WebView tidak mengunduh otomatis).

## v0.6.6-ID-fix2 — build gagal di semua platform: izin `allow-open-light-browser` tidak ada

- Masalah: run Actions fix1 gagal di keempat platform (Windows, macOS, Android, iOS) dengan `failed to build app` — padahal run v0.6.6 sebelumnya hijau. Penyebabnya: `manager.json` (fix1) mereferensikan izin `allow-open-light-browser`, tapi izin itu tidak pernah dibuat. Di proyek ini, izin perintah tidak dibuat otomatis dari `#[tauri::command]` saja: `src-tauri/build.rs` punya daftar `APP_COMMANDS` yang dipakai `tauri-build` untuk membangkitkan file izin `src-tauri/permissions/autogenerated/<perintah>.toml`. `open_light_browser` tidak ada di daftar itu, jadi tidak ada file izinnya dan validasi capabilities gagal di semua platform. (Bukti dari log: run berhenti tepat setelah dump daftar izin, dengan `failed to build app`.)
- Perbaikan: tambah `"open_light_browser"` ke `APP_COMMANDS` di `build.rs` (setelah `"open_external_url"`) dan tambah file `src-tauri/permissions/autogenerated/open_light_browser.toml` dengan format yang sama seperti perintah lain (`allow-`/`deny-`). Tidak ada perubahan lain. Pelajaran yang dicatat: perintah Tauri baru wajib didaftarkan di TIGA tempat — `invoke_handler` di `lib.rs`, `capabilities/manager.json`, DAN `APP_COMMANDS` di `build.rs`.

- Masalah: tab Browser tampil, tapi mengetuk Buka/tautan cepat menampilkan toast `open_light_browser not allowed. Command not found`. Penyebabnya: perintah Rust `open_light_browser` sudah terdaftar di `invoke_handler`, tapi belum masuk daftar izin Tauri (`src-tauri/capabilities/manager.json`) — di Tauri 2, perintah yang tidak ada di daftar itu ditolak dari webview meski kodenya ada dan build berhasil.
- Perbaikan: tambah `"allow-open-light-browser"` ke `manager.json`, tepat setelah `"allow-open-external-url"`. Tidak ada perubahan lain. Pelajaran untuk rilis berikutnya: perintah Tauri baru wajib didaftarkan di capabilities, bukan hanya di `invoke_handler`.

- Tombol baru **Browser** (ikon globe) di bilah bawah HP, di antara Pesan dan Kontak. Tab-nya berisi bilah alamat, tautan cepat, dan riwayat.
- Bilah alamat ala browser: ketik URL langsung (tanpa `https://` pun bisa — ditambahkan otomatis) atau ketik kata kunci, yang akan dicari di Google. Tombol Buka atau tombol Enter membuka halaman.
- Halaman dibuka di browser ringan di dalam aplikasi, bukan iframe (sebagian besar situs memblokir iframe): Android memakai Chrome Custom Tabs (lewat `openAuthTab` yang sudah ada), iOS memakai SFSafariViewController (metode plugin baru `openBrowserTab`). Keduanya punya bilah alamat dan navigasi bawaan. Hanya URL http/https yang dibuka; alamat lain ditolak dengan pesan error. **Diganti di v0.6.7**: browser kini memakai WebView aplikasi sendiri — Custom Tabs/Safari membuka UI browser sistem dan terasa pindah ke aplikasi lain.
- Tautan cepat: Google, Muse, GitHub. Riwayat: 8 URL terakhir (tersimpan di `localStorage`, bisa dihapus).
- Desktop: tab Browser hanya ada di HP; perintah `open_light_browser` di desktop mengembalikan error yang jelas ("hanya tersedia di HP").
- Batasan: riwayat dan draf alamat hanya tersimpan di perangkat (localStorage); tidak ada sinkronisasi antar-perangkat. Login/sesi di browser ringan terpisah dari sesi akun (Custom Tabs/Safari tidak memakai cookie akun DL Akun Manager).

## v0.6.5-ID-fix1 — widget Muse di obrolan grup tampil sebagai teks mentah

- Masalah: balasan anggota di obrolan grup yang membawa widget interaktif Muse (mis. pilihan "Versi koki / pilot / guru") tampil sebagai teks mentah `[[hatch_widget:widget-...]]` — di chat langsung (webview) widget yang sama dirender normal sebagai tombol pilihan. Penyebabnya: token itu hanya bisa dirender oleh aplikasi web Muse sendiri, karena data widget (label pilihan) ada di sana, bukan di teks balasan; renderer obrolan DL tidak mengenal token itu sehingga menampilkannya apa adanya.
- Perbaikan: renderer pesan (`renderMessageTextWithMentions`) kini menyembunyikan semua token `[[hatch_widget:...]]` dari tampilan — berlaku untuk obrolan grup, chat langsung, dan pratinjau catatan. Di obrolan grup, bila balasan membawa widget, tampil tombol "Pilihan interaktif — ketuk untuk buka chat langsung" yang memakai mekanisme lompat `[data-jump-provider]` yang sudah ada: ketuk membuka chat langsung anggota itu, tempat widget dirender secara native oleh aplikasi web Muse. Bila pengirim tidak diketahui/bukan anggota biasa, tampil catatan teks sebagai gantinya. Isi pesan asli di penyimpanan tidak diubah (salin pesan tetap menyalin teks asli).

Dua audit kode (startup/RAM/baterai + crash/freeze) menemukan pola yang sama: setiap perubahan state meng-clone seluruh store dan me-render ulang seluruh layar, riwayat pesan tanpa batas membesarkan file data, dan beberapa jalur tanpa timeout/flag yang macet. Yang diperbaiki di rilis ini (semua sudah diverifikasi langsung dari kode):

- Boot: `get_manager_state` kini dibatasi 10 detik; bila backend tidak membalas, tampil layar error statis dengan tombol Coba lagi — sebelumnya layar blank total tanpa tombol apa pun. Handler `unhandledrejection`/`window.onerror` global ditambahkan agar error tak tertangani muncul sebagai pemberitahuan, bukan layar diam.
- Tombol: flag `busy` global di `callCommand` diganti pelacakan per-command — satu perintah lambat tidak lagi membuat semua tombol lain diam-diam tidak merespons. Guard tampilan yang sudah ada tetap memakai "ada command berjalan".
- Pencarian chat (grup & langsung): input di-debounce 150 ms — sebelumnya tiap ketikan me-render ulang seluruh aplikasi.
- File data: `save_store_atomic` kini memakai JSON compact (`to_vec`, bukan `to_vec_pretty`) — file `accounts.json` menyusut ~30–40% dengan isi yang sama. Catatan: pesan grup SUDAH dibatasi 80/chat sejak lama (bukan tanpa batas seperti dugaan awal audit); cache media frontend juga SUDAH dibatasi 60 entri dengan eviction — keduanya tidak diubah.
- Baterai/startup: loop sinkronisasi 60 detik dijeda saat jendela tidak fokus (memakai flag `main_window_focused` yang sudah ada); pre-warm akun ditunda dari 600 ms ke 3 detik agar tidak berebut CPU dengan pembukaan akun pertama.
- Crash: 47 situs `.lock().unwrap()` di `session_manager.rs` (30) dan `platform.rs` (17) diganti `unwrap_or_else(|e| e.into_inner())` — satu panic tidak lagi meracuni mutex selamanya (crash loop sampai restart).
- Tombol macet: polling status IM 2 detik kini punya guard in-flight (tidak menumpuk bila Rust lambat); flag QR WeChat dibersihkan di semua jalur keluar (sebelumnya tombol QR mati sampai editor dibuka ulang); handler Hapus Pool kini memakai `finally` tanpa syarat.
- Catatan unduhan: insert langsung di ekspor cadangan dan "Simpan file .dlam" kini lewat `record_recent_download` (dipangkas ke 32 entri).

Yang TIDAK diubah di rilis ini (butuh keputusan/pengujian terpisah, dicatat sebagai tindak lanjut):
- Perombakan besar: snapshot diffing/render per-pesan, load store async setelah window tampil, pisah file riwayat dari `accounts.json`, timeout di semua plugin call Rust, karantina akun rusak saat migrasi, dan optimasi ukuran APK (pemeriksaan ukuran APK tidak dapat dilanjutkan di ronde ini — yang sudah ada dari v0.6.4, APK debug hanya arm64, tetap berlaku).
- Angka durasi buka/RAM/baterai dan ukuran APK arm64 hasil build tetap belum terukur — perlu dicek dari artifact Actions dan dari HP setelah install (sebelum/sesudah).

## v0.6.4-ID-fix1 — perbaikan kompilasi (build Actions v0.6.4 gagal di 4 platform)
Penyebabnya tiga kesalahan `cfg` dari v0.6.4 yang tidak terlihat dari `npm run build` (npm tidak mengompilasi Rust):
- `open_mobile_session` kehilangan `#[cfg(mobile)]`-nya karena fungsi baru `switchable_accounts_for_native_dialog` tersisip di antara atribut dan fungsi — di desktop `platform::mobile` tidak ada (`E0433` di Windows/macOS).
- Jalur simpan ke Download yang disatukan untuk semua platform memanggil tiga fungsi yang masih `#[cfg(desktop)]` saja: `sanitize_download_filename`, `record_recent_download`, `reveal_path_in_file_manager` (`E0599`/`E0425` di Android/iOS).
- Perbaikan: `#[cfg(mobile)]` dikembalikan ke `open_mobile_session`; dua fungsi murni (sanitasi nama file dan pencatat unduhan, isinya hanya string dan field yang ada di semua platform) dibuka untuk semua platform; `reveal_path_in_file_manager` diberi stub mobile yang mengembalikan error — pemanggil mengabaikan hasilnya, jadi menyimpan ke Download tetap berhasil. Tidak ada perubahan perilaku di desktop.

## v0.6.4-ID-fix2 — stub mobile `reveal_path_in_file_manager` memakai path lengkap
- Fix1 menyisakan satu error di iOS: stub mobile memakai tipe `Path` yang tidak diimpor di `platform.rs` untuk mobile (hanya impor desktop yang memilikinya). Stub kini memakai `&std::path::Path` lengkap — tidak perlu impor baru.

## v0.6.4-ID-fix3 — cadangan folder Desktop dihapus dari jalur simpan media HP
- Run fix1 di Android menyisakan satu error lagi (`E0599`): `save_cached_media_to_downloads` memakai `app.path().desktop_dir()` sebagai cadangan bila folder Download tidak ada — metode itu tidak ada di Android. Jalur cadangan kini dipisah per platform: desktop tetap memakai Download → Desktop → app data, HP memakai Download → app data. Sudah diperiksa: tidak ada metode `PathResolver` khusus desktop lain yang dipakai di jalur simpan HP (`download_dir()` ada di semua platform).

## v0.6.4-ID-fix4 — jalur salin APK debug diperbaiki (`arm64`, bukan `arm64-v8a`)
- Run fix3: kode Rust sudah lolos kompilasi dan 4 APK berhasil dibuat, tapi langkah `cp` di workflow gagal — folder hasil `--split-per-abi` bernama `arm64` (`outputs/apk/arm64/debug/app-arm64-debug.apk`), bukan `arm64-v8a` seperti yang ditulis di v0.6.4. Jalur salin diperbaiki ke `arm64/debug/*.apk`. Nama artifact tetap `android-arm64-debug`.

## v0.6.4-ID-fix5 — simpan media HP benar-benar ke folder Unduhan (MediaStore)
- Masalah: tombol "Simpan ke Unduhan" untuk media di HP menampilkan toast "Tersimpan di folder Unduhan: /data/user/0/com.dl.akunmanager/..." — file sebenarnya jatuh ke data aplikasi privat, bukan folder Unduhan. Penyebabnya: Android 11+ (scoped storage) memblokir tulis langsung ke jalur Download publik; `download_dir()` juga bisa mengembalikan jalur yang belum ada sehingga kode jatuh ke data aplikasi.
- Perbaikan: di Android, simpan media kini lewat MediaStore (metode baru `saveToDownloads` di plugin Kotlin, dipanggil dari Rust) — file benar-benar masuk folder Unduhan publik dan bisa dilihat di aplikasi Files; bila nama sudah ada, MediaStore memberi nama baru dan toast menampilkan nama sebenarnya. Desktop dan iOS tidak berubah (tetap tulis langsung ke folder Download).
- Catatan: ekspor chat dan simpan file cadangan (.dlam) masih memakai cara lama yang sama — bila di HP juga jatuh ke data aplikasi, kabari agar diperbaiki dengan cara yang sama.

## v0.6.4-ID-fix6 — unduhan gambar dari chat webview tidak lagi "Failed to fetch"
- Masalah: mengunduh gambar langsung dari chat (webview) gagal dengan toast merah "Unduhan gagal: Failed to fetch", padahal halaman sempat menampilkan "Media disimpan". Penyebabnya: gambar diunduh sebagai blob — halaman membuat URL blob, memicu unduhan, lalu segera mencabut URL-nya; sedangkan aplikasi baru membaca blob itu belakangan lewat `fetch(blobUrl)`, sehingga URL-nya sudah tidak berlaku.
- Perbaikan: blob kini dibaca SEGERA saat klik (fase capture, sebelum handler halaman sempat mencabut URL-nya) dan disimpan di cache halaman; proses unduhan memakai blob dari cache itu dulu (menunggu sampai 2 detik bila pre-fetch belum selesai), dan hanya fallback ke `fetch` langsung bila cache kosong. Penyimpanan ke folder Unduhan tetap lewat MediaStore seperti fix5. iOS tidak berubah (tidak ada jalur fetch blob yang sama).

## v0.6.4-ID-fix7 — ekspor chat dan cadangan .dlam HP benar-benar ke folder Unduhan
- Masalah: ekspor cadangan (.dlam) menampilkan "Tersimpan: /data/user/0/com.dl.akunmanager/account-manager-sync-....dlam" — file jatuh ke data aplikasi privat, bukan folder Unduhan. Sama seperti simpan media di fix5: tulis langsung ke jalur Download publik diblokir scoped storage Android.
- Perbaikan: helper baru `save_bytes_to_downloads` dipakai ekspor chat (.md, termasuk ekspor catatan), ekspor cadangan, dan tombol "Simpan file .dlam" — di Android bytes ditulis dulu ke file sementara lalu dipindahkan lewat MediaStore ke Unduhan publik (file sementara dihapus; bila MediaStore gagal, jatuh ke data aplikasi agar file tidak hilang). Di desktop/iOS perilaku sama seperti sebelumnya, termasuk deduplikasi nama dengan stempel waktu.

## v0.6.4-ID-fix8 — tombol Ganti Akun tidak lagi langsung kembali ke daftar
- Masalah: di HP yang baru punya 1 akun, tombol "Ganti Akun" di header chat langsung kembali ke daftar akun — persis seperti tombol "Akun". Penyebabnya: dialog ganti akun hanya muncul bila ada akun lain; bila daftar akun lain kosong, kode langsung memanggil kembali-ke-daftar.
- Perbaikan (Android dan iOS): bila belum ada akun lain, tampilkan dialog penjelas "Belum ada akun lain yang pernah login di perangkat ini. Akun aktif: ..." dengan tombol [Daftar Akun] dan [Batal] — chat tidak ditinggalkan kecuali pengguna memilih "Daftar Akun". Bila sudah ada 2 akun atau lebih, dialog tetap menampilkan daftar akun untuk pindah langsung seperti sebelumnya.

## v0.6.4-ID-fix9 — catatan perubahan di tab Tentang disinkronkan ke v0.6.4
- Masalah: tab Tentang masih menampilkan judul dan isi "Catatan perubahan v0.6.3" padahal aplikasi sudah v0.6.4 — daftarnya ditulis manual di `src/main.ts` dan tidak ikut diperbarui saat rilis.
- Perbaikan: isi daftar diganti dengan perubahan v0.6.4 (Buku Catatan Global berbahasa Indonesia; ekspor chat/catatan/media/.dlam ke Unduhan HP; unduhan gambar dari webview; pemeriksa pembaruan berbahasa Indonesia; sapu Mandarin −86%; dialog Ganti Akun native; APK debug arm64; bilah bawah grup saat keyboard; perintah mode grup berbahasa Indonesia). Judul kini mengikuti versi aplikasi (`displayVersion`) sehingga tidak tertinggal lagi di rilis berikut. Riwayat lengkap tetap ada di file ini.

## v0.6.4-ID — yang diubah

### 1. Buku Catatan Global berbahasa Indonesia
- `src-tauri/src/note_agent.rs`: seluruh prompt Direktori Buku Catatan Global (judul direktori, protokol baca-tulis, contoh aksi `note_action`, pesan "Buku Catatan saat ini kosong", penanda potongan, dan prompt balikan isi catatan) kini berbahasa Indonesia. Data uji di file yang sama juga diterjemahkan.
- Catatan yang sudah tersimpan tidak diubah isinya — yang diterjemahkan adalah instruksi dan label yang dikirim ke AI.

### 2. Simpan ke folder Download di HP (semua platform)
- `export_chat_markdown` (Rust): sebelumnya cabang mobile mengembalikan `(None, None)` sehingga frontend jatuh ke unduhan blob yang gagal diam-diam di WebView. Kini file `.md` ditulis langsung ke folder Download di semua platform, sama seperti sinkronisasi terenkripsi di v0.6.3. Pemberitahuan: "Percakapan diekspor ke folder Download: {nama}".
- `export_note_markdown`: ikut memakai jalur yang sama (ekspor catatan kini tersimpan ke Download); pemberitahuannya diganti menjadi "Catatan diekspor ke folder Download: {nama}".
- `save_cached_media_to_downloads`: sebelumnya cabang mobile langsung mengembalikan error "platform tidak didukung". Kini media tersimpan ke folder Download di HP juga.
- `export_protocol_capture`: tetap desktop saja — diagnosis ini memindai WebView Tauri desktop; di HP sesi berjalan di webview native sehingga laporannya akan kosong. Pesan error-nya kini berbahasa Indonesia.

### 3. Periksa pembaruan berbahasa Indonesia
- `src-tauri/src/updater.rs`: seluruh pesan dan error pemeriksa pembaruan (cek versi, unduh, verifikasi SHA-256, ekstrak, instal) diterjemahkan ke Bahasa Indonesia. Termasuk pesan "Repositori ini belum menerbitkan versi GitHub Release apa pun." yang tampil saat belum ada Release.

### 4. Sisa bahasa Mandarin dihapus (sapu detail)
- Hasil audit karakter CJK (`src/`, `src-tauri/src/`): **30.706 → 4.305 karakter (−86%)** di 21 file. `src/i18n.ts`: 159 kunci Mandarin mati dihapus dari peta terjemahan backend (sumber Rust-nya sudah Indonesia, jadi tidak pernah cocok lagi), 26 kunci dipertahankan, 34 pola mati dihapus per array. `npm run build` lolos setelah sapu.
- Yang SENGAJA dipertahankan (4.305 karakter, bukan UI): pola pencocokan teks yang DATANG dari penyedia AI/OS/situs (label kuota, pesan error penyedia, kata kunci mention `@semua`, selector situs, nama interface Windows) — itu yang membuat teks Mandarin dari penyedia terdeteksi/diterjemahkan; menghapusnya merusak deteksi kuota dan keamanan. Termasuk klaster kosakata kuota internal di `session_manager.rs` (kontrak data antar-file dengan `protocol_*.rs`); tampilannya tetap Indonesia lewat `tBackend`, dan menerjemahkannya sepihak akan memutus deteksi kuota — perlu sapuan terkoordinasi bila mau diterjemahkan.
- Perbaikan susulan setelah sapu: deteksi kuota di `src/main.ts` kini juga mencocokkan label Indonesia (`Habis`, `Kuota rendah`, `5 jam`, `minggu`/`bulan`) di samping pola Mandarin penyedia; alias placeholder baru `"Akun sudah login"` dikenali di samping `"已登录账号"` lama; dan `src/i18n.ts` mendapat entri English untuk 104 pesan guard "Hanya halaman pengelola akun…", 26 pesan Periksa pembaruan, plus 22 pola updater — supaya pengguna English tidak melihat teks Indonesia mentah untuk pesan-pesan itu.
- Batasan yang masih ada: sebagian pesan error protokol (Cue/Hark/Muse/Xiaodou/Dot) untuk pengguna English masih tampil Bahasa Indonesia; dan perintah `/mode` di grup chat kini memakai kata Indonesia (`paralel`, `peninjauan`, `estafet`, `komandan`, atau angka 1–4) — kata Mandarin lama tidak lagi dikenali. Laporan sapu lengkap: `MANDARIN_SWEEP_REPORT.md` (di luar zip).

### 5. APK debug lebih kecil + startup
- Workflow (`.github/workflows/release.yml`): build debug memakai `--split-per-abi` — APK kini hanya arsitektur **arm64** (dipakai hampir semua HP Android modern), sekitar seperempat ukuran universal 4 arsitektur (~1 GB → sekitar 250 MB, perkiraan). Artifact debug berganti nama menjadi `android-arm64-debug`; release tetap universal (`android-universal-release`).
- `src-tauri/Cargo.toml`: `[profile.dev] strip = true` — simbol debug juga dibuang di build debug (aplikasi tetap berjalan normal; hanya stack trace crash yang kurang detail).
- Startup: diperiksa — tidak ada pekerjaan berat yang menghalangi tampilan pertama (hydrate media-cache sudah malas/async, cek pembaruan ditunda 3 detik, tidak ada polling berulang). Kecepatan buka aplikasi didominasi inisialisasi WebView/Rust yang tidak bisa dipangkas dari sisi web; tidak ada klaim perbaikan yang tidak terukur.

### 6. Ganti Akun di chat Webview native
- Tombol Ganti Akun di header webview native (Android `AccountWebActivity`, iOS `AccountWebViewController`) kini menampilkan **dialog daftar akun yang pernah login** — seperti tampilan pindah akun di grup chat. Ketuk satu akun langsung pindah; ada pilihan "Daftar Akun" (perilaku lama: kembali ke daftar) dan "Batal". Jika tidak ada akun lain, tombol langsung kembali ke daftar seperti sebelumnya.
- Alurnya: Rust mengirim daftar akun di dalam payload sesi (`switchableAccounts`); native menampilkan dialog dan mengirim event baru `switchAccountRequested`; Rust menanganinya lewat jalur `switch_account` yang sama dengan popover Ganti Akun di web. Popup webview yang sedang terbuka tetap ditutup dulu (perilaku lama dipertahankan).

### 7. Bar bawah grup chat ringkas saat keyboard muncul
- `src/styles.css`: saat keyboard terbuka (`:root.ios-kb-open`), bilah mode dan chip target di composer grup disembunyikan sementara dan padding dipadatkan — hanya baris input + tombol kirim yang tampil, supaya daftar pesan tetap terlihat. Keduanya muncul lagi begitu keyboard ditutup.

### 8. README diringkas
- `README.md` dipangkas dari 112 baris menjadi sekitar 78 baris: riwayat v0.6.1–v0.6.3 diringkas ke satu bagian, tabel layanan dan fitur dipadatkan, dan baris kedaluwarsa "pilih Bahasa Indonesia / English / Mandarin" diperbaiki (Mandarin sudah dihapus di v0.6.2). Petunjuk build, peringatan identifier/cadangan, dan struktur repo tetap lengkap.

## v0.6.3-ID — yang diubah

### 1. Kunci lookup Mandarin diganti Bahasa Indonesia (1.236 kunci)
- `src/locales/en.ts` + `src/locales/id.ts`: semua 1.226 kunci yang tadinya Mandarin kini berbahasa Indonesia (9 kunci sudah non-Mandarin). Katalog EN/ID tetap identik: 1.236 kunci (tambah 1 kunci baru "File sudah tersimpan: {0}" + 6 kunci tab Tentang).
- `src/main.ts`: 1.515 pemakaian `t()`/`tHtml()` + 7 pemakaian bentuk multi-baris/ternary ditulis ulang ke kunci baru, termasuk kunci yang disimpan di variabel (`"Hari {0}%"`, `"Bln {0}%"`, `"Mgg {0}%"`). Label harfiah yang tampil ke pengguna juga diterjemahkan: preset zona waktu, label suara notifikasi, pil filter akun, dan "Ollama Lokal".
- Yang SENGAJA dipertahankan sebagai Mandarin: peta terjemahan pesan backend di `src/i18n.ts` (`BACKEND_EXACT_*`/`BACKEND_PATTERN_*`) — itu menerjemahkan string yang DATANG dari backend/penyedia (label kuota seperti `每日上限`, pesan error), jadi menghapusnya justru membuat teks Mandarin mentah tampil. Juga pola regex pencocokan teks kuota/error dari penyedia di `src/main.ts` (mis. `用尽`, `偏低`) dan kata kunci mention (`全体成员`, `所有人`) — itu pencocokan data, bukan kunci lookup. Parameter protokol ke penyedia (`locale: zh-CN`) tetap tidak diubah.

### 2. Format cadangan .dlam, skema dlam-sync://, impor dlam-cloud-cfg://
- File cadangan kini `.dlam` (`account-manager-sync-{ts}.dlam`), nama default sinkronisasi cloud `dlam-sync.dlam`, skema LAN/relay `dlam-sync://`, skema konfigurasi cloud `dlam-cloud-cfg://v1/`, magic bundle `DLAM_SYNC`.
- **Kompatibilitas lama dijaga:** impor tetap menerima file `.maam`, magic `MAAM_SYNC`, URI `maam-sync://`, dan kode `maam-cloud-cfg://` maupun `dl.akunmanager-cloud-cfg://`. Pemilih file menerima `.dlam,.maam,.json`. WebDAV/Gist mengenali kedua nama file. Jadi cadangan `.maam` Vivi yang sudah ada tetap bisa dipakai.
- Pesan error dekripsi/sinkronisasi di `src-tauri/src/sync_bundle.rs` kini Bahasa Indonesia di sumbernya, dengan terjemahan English di `BACKEND_EXACT_EN` (termasuk pola `Gagal membuat paket terenkripsi: {e}` dan `Gagal menyimpan file cadangan: {e}`).
- Lainnya yang ikut diganti ke `dlam`: nama animasi CSS (`maam-spin` → `dlam-spin`, dst.), nama class ObjC iOS (`MaamNavigationDelegate*` → `Dlam*`), file `maam_network_security_config.xml` → `dlam_network_security_config.xml`, env var `MAAM_RELAY_URL`/`MAAM_CUE_TRACE`/`MAAM_PROTOCOL_SMOKE_TEST` → `DLAM_*`, salt LAN `maam-lan-v1` → `dlam-lan-v1` (kedua perangkat harus sama-sama v0.6.3 untuk sinkronisasi LAN).
- Yang SENGAJA tidak diganti: kunci migrasi sekali-pakai yang membaca data lama (`maam_language`, `maam_*` di `src/i18n.ts`, `maam_ui_prefs` Android, `maam_ui_language`/`maam_ui_english` dan folder `maam_ios16_profiles` iOS) — mengubahnya justru memutus migrasi data lama.

### 3. Tombol Ganti Akun di dalam chat diperbaiki
- Penyebab: `openAccountSession()` menolak pindah akun bila ada modal terbuka (`modal.kind !== "none"`), sementara chat langsung di HP terbuka sebagai modal `cue-auth` — jadi ketukan akun di popover menutup popover tanpa berpindah. Tombol native Android/iOS dicek dan sudah berfungsi (Android: `setOnClickListener` kembali ke daftar akun; iOS: `handleBackTapped`).
- Perbaikan web: pindah akun kini diizinkan saat modal-nya adalah chat itu sendiri (`cue-auth`); setelah berhasil, modal diganti ke akun baru bila akun baru memakai native stage, kalau tidak modal ditutup supaya tampilan normal yang membuka sesi.
- Popover kini memakai daftar khusus `dlChatSwitchAccounts()` — semua akun yang pernah login dari provider aktif, TANPA filter cepat (filter "Siap dipakai" dsb. sebelumnya bisa membuat popover kosong). Item popover mendapat handler klik sendiri (`data-dl-chat-switch-pick`) dan dilewati binding baris umum supaya tidak dobel; backdrop transparan menutup popover saat ketuk di luar.

### 4. Bug notifikasi saat diperluas
- Penyebab: toast notifikasi (`#wx-top-toast`) tinggi tetap 32px dengan teks satu baris + ellipsis — teks panjang terpotong "..." tanpa cara membacanya.
- Perbaikan: ketuk toast untuk memperluas (teks penuh multi-baris, maks. 40vh, bisa di-scroll) dan ketuk lagi untuk menciutkan; tombol × tetap menutup. Pemberitahuan pembaruan tampil 12 detik (bukan 2,8 detik) supaya sempat dibaca.

### 5. Tombol Simpan File di Sinkronisasi terenkripsi diperbaiki
- Penyebab: `export_sync_bundle` di Rust hanya menulis file ke folder Download pada `#[cfg(desktop)]`; di HP `saved_path`/`download_id` kosong, dan tombol "Simpan File" mengandalkan unduhan blob `<a download>` yang tidak berjalan di WebView Android/iOS — gagal diam-diam.
- Perbaikan: Rust kini menulis file ke folder Download di semua platform (gagal tulis tetap fallback aman ke kosong). Perintah baru `save_sync_bundle_file` (Rust + `lib.rs`) untuk menyimpan ulang dari tombol. Di HP, tombol Simpan File: bila file sudah tersimpan saat ekspor, tampilkan lokasinya; bila belum, simpan lewat Rust dan tampilkan lokasi atau pesan error yang jelas. Tombol "Tampilkan lokasi file" disembunyikan di HP (reveal folder tidak didukung di sana; error-nya juga diterjemahkan ke Indonesia).

### 6. Kecepatan, RAM/baterai, ukuran APK, tampilan HP, keamanan, library
- Ukuran APK: `[profile.release] strip = true` di `src-tauri/Cargo.toml` (buang simbol debug). PDF sudah lazy-load (`dynamic import`), jadi tidak diubah. Tidak ada timer polling liar yang ditemukan (cek update 30 menit, status IM hanya saat tab Integrasi terbuka) — tidak ada yang perlu dimatikan.
- Tampilan HP: tombol header 30px → 40px (mobile), tombol footer modal min. 42px, chip pindah cepat min. 36px, item popover Ganti Akun min. 44px; nama akun panjang di popover kini ellipsis rapi; path file panjang di modal bisa wrap.
- Status loading/error lebih jelas: baris akun yang sedang beralih kini menampilkan spinner di avatar + denyut (sebelumnya hanya berubah warna latar).
- Keamanan: audit — tidak ada token/password/cookie di `localStorage` (hanya state UI) dan tidak ada kredensial di log (satu-satunya `console.warn` hanya nama file cache media). Sesi/cookie tetap di penyimpanan sisi Rust; peringatan kedaluwarsa cookie yang sudah ada tidak diubah.
- Library: `@tauri-apps/cli` 2.12.5 → 2.12.6 (patch, build lolos). `@tauri-apps/api` 2.12.5 sudah patch terbaru di lini 2.12.x. Yang SENGAJA tidak diambil: TypeScript 7.0.2, Vite 8.4.2, dan Tauri 2.13.0 — semuanya lompatan major yang butuh verifikasi kompilasi native (GitHub Actions) dan berisiko merusak build; `npm audit` juga tidak bisa dijalankan di sini (registry menolak: 403 policy_denied).

### 7. Pemberitahuan update + catatan perubahan + info pengembang
- Cek otomatis (3 detik setelah aplikasi dibuka) kini menampilkan toast Bahasa Indonesia saat ada pembaruan — "Pembaruan tersedia: v{0} — buka Pengaturan > Tentang untuk melihat catatan perubahan." — sekali per versi (disimpan di `localStorage`), badge di tombol Periksa pembaruan tetap ada sebagai pengingat. Modal pembaruan yang sudah ada tetap menampilkan catatan rilis dari GitHub.
- Tab baru **Pengaturan → Tentang**: logo + versi aplikasi, pengembang **mamatreborn** dengan ikon GitHub kecil yang membuka https://github.com/mamatreborn, catatan perubahan v0.6.3 berbahasa Indonesia, dan tombol Periksa pembaruan.

### Hotfix build (2026-12-08 — setelah run Actions #5 gagal)
- Run #5 (commit `9554f8c`) gagal di SEMUA job (macOS, Windows, Android, iOS) karena 2 error kompilasi Rust yang tidak terlihat dari `npm run build` (tidak ada toolchain Rust lokal):
  1. `error[E0425]` di `src-tauri/src/sync_bundle.rs:1325` — kode memakai `LEGACY_CLOUD_SYNC_CFG_PREFIX` (tunggal) yang tidak ada; konstanta yang benar adalah array `LEGACY_CLOUD_SYNC_CFG_PREFIXES` (berisi `dl.akunmanager-cloud-cfg://v1/` dan `maam-cloud-cfg://v1/`). Diperbaiki dengan mencoba tiap awalan (`find_map`). Ini satu-satunya error di desktop.
  2. `error[E0609]`/`E0599` di mobile (iOS: 9 error) — `download_counter` dan `recent_downloads` di `SessionManager` tadinya `#[cfg(desktop)]`, jadi tidak ada di build Android/iOS, sementara `export_sync_bundle`/`save_sync_bundle_file` v0.6.3 memakainya tanpa syarat. Diperbaiki dengan menghapus `#[cfg(desktop)]` dari kedua field (definisi + inisialisasi) — tipenya tidak spesifik platform, dan tombol "Tampilkan lokasi file" tetap disembunyikan di HP.
- Versi tetap **0.6.3** (hotfix build, bukan rilis baru).

### Hotfix build 2 (2026-12-08 — setelah run Actions #6 gagal)
- Run #6 (commit `60495bf`) gagal lagi di mobile (Android + iOS, 4 error) dengan `error[E0599]`: `no method named 'path' found for reference '&AppHandle'` di `src-tauri/src/session_manager.rs:17705` dan `:17709` (kode `app.path()` di `save_sync_bundle_file`; `export_sync_bundle` juga memakai pola yang sama). Penyebab: `use tauri::Manager;` di `session_manager.rs` tadinya `#[cfg(desktop)]`, jadi trait `Manager` yang menyediakan `path()` tidak ada di build mobile. Diperbaiki dengan menghapus `#[cfg(desktop)]` dari import tersebut — trait dipakai di semua platform sekarang.
- Desktop (macOS/Windows) tidak kena error ini karena import-nya memang ada di desktop.

### Verifikasi (yang bisa dicek lokal)
- `npm run build` (tsc + vite) lolos setelah tiap tahap; katalog EN/ID identik 1.236 kunci; tidak ada lagi `maam` di luar jalur kompatibilitas legacy/migrasi; tidak ada kunci Mandarin tersisa di pemakaian `t()`/`tHtml()`.
- Rust/Android/iOS TIDAK dikompilasi lokal (tanpa toolchain) — GitHub Actions tetap pemeriksa sebenarnya. Perilaku Ganti Akun dari modal cue-auth, tulis file di HP, dan toast update hanya bisa dipastikan lewat APK hasil build.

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
