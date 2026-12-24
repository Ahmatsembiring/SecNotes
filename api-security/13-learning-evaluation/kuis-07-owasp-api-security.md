---
description: "Kuis Modul 07 — OWASP API Security Top 10 2023: membedakan API1, API3, API5, API6, API7, dan API9, cara daftar disusun, Injection di edisi 2023, paparan properti berlebih, konsumsi sumber daya, alur bisnis, serta data dari API mitra."
related:
  - api-security/07-owasp-api-security/INDEX.md
---

# Kuis 07 — OWASP API Security Top 10 (2023)

Kuis ini menguji pemahaman Modul 07. Mulailah dari
[Indeks OWASP API Security Top 10](../07-owasp-api-security/INDEX.md), lalu buka artikel kategori yang
relevan dengan soal yang belum Anda kuasai.

```quiz
id: api-m07-q01
type: matching
level: dasar
question: "Cocokkan kategori OWASP API Security Top 10 2023 dengan inti masalahnya."
pairs:
  - left: "API1 Broken Object Level Authorization"
    right: "Akses ke objek tertentu tidak diperiksa kepemilikannya"
  - left: "API3 Broken Object Property Level Authorization"
    right: "Properti yang dibaca atau ditulis tidak dibatasi sesuai hak pemanggil"
  - left: "API5 Broken Function Level Authorization"
    right: "Fungsi atau rute administratif dapat dipanggil peran yang tidak berhak"
  - left: "API6 Unrestricted Access to Sensitive Business Flows"
    right: "Alur bisnis bernilai dapat dijalankan secara otomatis tanpa batas yang wajar"
  - left: "API7 Server Side Request Forgery"
    right: "Server mengambil sumber daya dari URL yang dipengaruhi input"
  - left: "API9 Improper Inventory Management"
    right: "Host, versi, atau aliran data API tidak tercatat dan tidak dikelola"
explanation: "Membedakan objek, properti, dan fungsi adalah kunci memahami tiga kategori otorisasi di daftar 2023."
```

```quiz
id: api-m07-q02
type: single
level: menengah
question: "Pernyataan mana yang benar tentang cara OWASP API Security Top 10 2023 disusun?"
options:
  - text: "Edisi 2023 tidak berbasis data kontribusi; tingkat prevalensi ditentukan melalui konsensus tim, dengan bantuan data publik seperti laporan bug bounty."
    correct: true
    why: "*Call for data* 2022 tidak menghasilkan data untuk analisis statistik. OWASP menyatakan bahwa karena edisi ini tidak berbasis data, prevalensi berasal dari konsensus anggota tim."
  - text: "Edisi 2023 adalah standar wajib yang harus dipenuhi seperti sertifikasi."
    why: "Daftar Top 10 adalah dokumen kesadaran risiko, bukan standar verifikasi. Untuk persyaratan terukur dipakai ASVS."
  - text: "Urutan kategori menunjukkan frekuensi temuan yang diukur secara statistik."
    why: "Peringkat memakai metodologi penilaian risiko dan konsensus, bukan statistik frekuensi murni."
  - text: "Edisi 2023 identik dengan edisi 2019."
    why: "Ada kategori yang digabung, diganti nama, dan ditambahkan, misalnya API3, API6, API7, dan API10."
explanation: "Memahami cara daftar disusun membantu Anda membaca peringkat risiko dengan kritis."
```

```quiz
id: api-m07-q03
type: truefalse
level: menengah
statement: "Injection tidak menjadi kategori tersendiri di OWASP API Security Top 10 2023 karena risiko itu sudah tidak relevan bagi API."
answer: false
explanation: "Injection tetap relevan. Daftar 2023 berfokus pada risiko yang khas API, sehingga Injection tidak berdiri sendiri. Aspeknya tetap muncul, misalnya pada API10 ketika data dari API mitra diteruskan ke interpreter tanpa validasi."
```

```quiz
id: api-m07-q04
type: http
level: menengah
question: "Endpoint daftar ulasan buku mengembalikan response berikut. Kategori mana yang paling relevan?"
code: |
  HTTP/1.1 200 OK
  Content-Type: application/json

  {"items": [{"reviewId": "RV-301", "rating": 5, "text": "Sangat informatif.",
    "reviewer": {"memberId": "M-81", "displayName": "Bayu", "email": "bayu@contoh.example", "phone": "+62-813-0000-0081", "address": "Jl. Kenanga 12, Bandung"}}]}
lang: http
options:
  - text: "API3 Broken Object Property Level Authorization, karena response membawa properti pribadi yang tidak dibutuhkan tampilan ulasan publik."
    correct: true
    why: "Ulasan publik cukup memuat profil publik penulis, misalnya `displayName`. Email, telepon, dan alamat adalah paparan properti berlebih."
  - text: "API1 Broken Object Level Authorization, karena ulasan dapat dibaca semua orang."
    why: "Ulasan memang publik. Masalahnya ada pada properti yang ikut terkirim, bukan pada akses ke objek ulasan."
  - text: "API4 Unrestricted Resource Consumption, karena response terlalu besar."
    why: "Ukurannya kecil; masalahnya adalah jenis data yang dikirim."
  - text: "Tidak ada masalah selama client tidak menampilkan email dan telepon."
    why: "Data yang sudah terkirim dapat dibaca siapa pun yang melihat response, walaupun tidak ditampilkan."
explanation: "Gunakan DTO per tampilan agar response hanya membawa properti yang memang dibutuhkan."
```

```quiz
id: api-m07-q05
type: http
level: menengah
question: "Request berikut menghasilkan response berisi 100.000 judul buku dalam satu kali jawab. Perbaikan mana yang paling tepat?"
code: |
  GET /v1/catalog/books?pageSize=100000 HTTP/1.1
  Host: api.perpustakaan.example
  Accept: application/json
lang: http
options:
  - text: "Menetapkan batas maksimum `pageSize` (misalnya 50) dan menolak nilai di luar batas dengan error validasi."
    correct: true
    why: "Batas jumlah item per halaman adalah salah satu batas yang dianjurkan untuk mencegah API4 Unrestricted Resource Consumption."
  - text: "Mewajibkan login untuk katalog publik."
    why: "Pengguna yang login tetap dapat meminta 100.000 item bila tidak ada batas."
  - text: "Menyembunyikan parameter `pageSize` dari dokumentasi."
    why: "Parameter tetap berfungsi walaupun tidak didokumentasikan."
  - text: "Mengompresi response dengan gzip."
    why: "Kompresi mengurangi ukuran transfer, tetapi tidak membatasi beban query dan pemrosesan."
explanation: "Batas sumber daya mencakup ukuran halaman, ukuran body, waktu eksekusi, dan biaya operasi tertentu."
```

```quiz
id: api-m07-q06
type: case
level: lanjut
question: "Desain mana yang paling tepat untuk melindungi alur pendaftaran acara populer?"
scenario: "Kursi acara diskusi buku EV-12 terbatas 50 orang. Pada rilis sebelumnya, semua kursi habis dalam beberapa detik oleh sejumlah kecil akun yang mendaftar secara otomatis, sementara anggota lain tidak mendapat kesempatan."
options:
  - text: "Mengubah alur menjadi undian setelah masa pendaftaran ditutup, dengan satu pendaftaran per anggota terverifikasi."
    correct: true
    why: "Undian menghilangkan keuntungan kecepatan otomatis, dan batas per anggota terverifikasi membatasi akun ganda."
  - text: "Menambah kapasitas server agar semua request dilayani lebih cepat."
    why: "Server yang lebih cepat justru melayani otomasi lebih cepat juga."
  - text: "Menyembunyikan tanggal pembukaan pendaftaran."
    why: "Kerahasiaan jadwal tidak bertahan lama dan merugikan anggota yang sah."
  - text: "Memblokir semua request dengan `User-Agent` yang tidak dikenal."
    why: "`User-Agent` dapat diisi bebas, sehingga kontrol ini mudah dilewati."
explanation: "API6 diselesaikan dengan memahami nilai bisnis alur dan merancang aturan bersama tim bisnis."
```

```quiz
id: api-m07-q07
type: truefalse
level: dasar
statement: "Menurut API10:2023, data yang diterima dari API mitra harus divalidasi dan diperlakukan sebagai input yang tidak tepercaya, walaupun mitranya dikenal baik."
answer: true
explanation: "API mitra dapat disusupi, salah konfigurasi, atau berubah tanpa pemberitahuan. Validasi skema, batas ukuran, timeout, dan larangan mengikuti redirect secara buta melindungi sistem Anda."
```

```quiz
id: api-m07-q08
type: single
level: menengah
question: "Host `beta-api.perpustakaan.example` masih aktif dan terhubung ke basis data produksi, padahal tidak ada tim yang merasa memilikinya. Kategori dan langkah mana yang paling tepat?"
options:
  - text: "API9 Improper Inventory Management: catat pemilik dan tujuan setiap host, lalu hentikan dan hapus host yang tidak lagi dibutuhkan."
    correct: true
    why: "Host tanpa pemilik biasanya tidak mendapat pembaruan dan kontrol yang sama dengan produksi."
  - text: "API8 Security Misconfiguration: cukup tambahkan header keamanan di host beta."
    why: "Header tidak menyelesaikan masalah utama, yaitu host yang tidak terkelola."
  - text: "API2 Broken Authentication: ganti semua kata sandi pengguna."
    why: "Tidak ada indikasi masalah autentikasi pada skenario ini."
  - text: "Tidak perlu tindakan selama host tidak ditautkan dari website."
    why: "Host dapat ditemukan tanpa tautan, misalnya dari catatan DNS atau sertifikat."
explanation: "Inventaris yang lengkap mencakup host, versi, lingkungan, pemilik, dan aliran data ke pihak ketiga."
```

Terakhir diverifikasi: 2026-12-24.
