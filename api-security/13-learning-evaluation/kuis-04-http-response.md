---
description: "Kuis Modul 04 — HTTP Response: status code dan maknanya, Location, caching data pribadi, open redirect, pagination, dan problem details RFC 9457."
related:
  - api-security/04-http-response/01-anatomi-http-response.md
  - api-security/04-http-response/03-standard-error-response-rfc-9457.md
---

# Kuis 04 — HTTP Response

Kuis ini menguji pemahaman Modul 04. Materi yang diuji:
[Anatomi HTTP response](../04-http-response/01-anatomi-http-response.md),
[Redirect, caching, dan pagination](../04-http-response/02-redirect-caching-dan-pagination.md),
[Standard error response (RFC 9457)](../04-http-response/03-standard-error-response-rfc-9457.md), dan
[Galeri response per kondisi](../04-http-response/04-galeri-response-per-kondisi.md).

```quiz
id: api-m04-q01
type: http
level: dasar
question: "Apa makna response berikut bagi client?"
code: |
  HTTP/1.1 201 Created
  Location: /v1/loans/L-2041
  Content-Type: application/json
  Cache-Control: no-store

  {"loanId": "L-2041", "bookId": "B-1024", "dueDate": "2027-01-06", "status": "active"}
lang: http
options:
  - text: "Resource pinjaman baru berhasil dibuat, dan alamatnya ditunjuk oleh header `Location`."
    correct: true
    why: "`201` menyatakan resource baru sudah ada. `Location` memberi URI yang dapat dipakai untuk merujuknya."
  - text: "Request diterima tetapi masih diproses di antrean."
    why: "Itu makna `202 Accepted`."
  - text: "Client harus dialihkan ke `/v1/loans/L-2041` untuk menyelesaikan pembuatan."
    why: "`Location` pada `201` bukan perintah redirect seperti pada kelas `3xx`."
  - text: "Response boleh disimpan di cache bersama karena berisi data baru."
    why: "`Cache-Control: no-store` justru melarang penyimpanan, karena isinya data pribadi."
explanation: "Pilih status code sesuai maknanya di RFC 9110 agar client bereaksi dengan benar."
```

```quiz
id: api-m04-q02
type: matching
level: dasar
question: "Cocokkan kondisi dengan status code yang paling tepat."
pairs:
  - left: "JSON di body rusak dan tidak dapat diparse"
    right: "400 Bad Request"
  - left: "Body dikirim dalam format yang tidak didukung endpoint"
    right: "415 Unsupported Media Type"
  - left: "JSON valid, tetapi `durationDays` melebihi batas aturan"
    right: "422 Unprocessable Content"
  - left: "Buku sudah dipinjam habis sehingga keadaan tidak memungkinkan"
    right: "409 Conflict"
  - left: "Client mengirim terlalu banyak request dalam waktu singkat"
    right: "429 Too Many Requests"
explanation: "Pilihan antara `400` dan `422` untuk validasi perlu konsisten di seluruh API dan didokumentasikan."
```

```quiz
id: api-m04-q03
type: truefalse
level: dasar
statement: "Bila sebuah endpoint selalu menjawab `200 OK`, dapat disimpulkan endpoint itu aman."
answer: false
explanation: "Status code hanya meringkas hasil satu request. `200` dapat menyertai response yang membocorkan data milik orang lain. Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya kerentanan."
```

```quiz
id: api-m04-q04
type: http
level: menengah
question: "Response untuk profil anggota yang sedang login ini memiliki masalah apa?"
code: |
  HTTP/1.1 200 OK
  Content-Type: application/json
  Cache-Control: public, max-age=3600

  {"memberId": "M-77", "displayName": "Rina", "email": "rina@contoh.example", "phone": "+62-812-0000-0077"}
lang: http
options:
  - text: "`public` mengizinkan cache bersama menyimpan data pribadi, sehingga data dapat tersaji untuk orang lain; seharusnya `no-store` atau minimal `private`."
    correct: true
    why: "Data pribadi tidak boleh disimpan di cache bersama seperti CDN atau proxy."
  - text: "Tidak ada masalah karena response memakai HTTPS."
    why: "HTTPS melindungi perjalanan data, bukan keputusan cache tentang siapa yang boleh menerima salinannya."
  - text: "Masalahnya hanya `max-age` yang terlalu pendek."
    why: "Masalah utamanya adalah izin `public`, bukan durasinya."
  - text: "Seharusnya memakai status `201 Created`."
    why: "Membaca profil yang sudah ada tepat memakai `200`."
explanation: "Kebijakan cache adalah keputusan keamanan. Untuk data pribadi, gunakan `Cache-Control: no-store`."
```

```quiz
id: api-m04-q05
type: single
level: menengah
question: "Endpoint login menerima parameter `returnTo` untuk mengarahkan pengguna setelah login. Desain mana yang mencegah *open redirect*?"
options:
  - text: "Hanya menerima path relatif milik sendiri atau tujuan yang ada di allow-list."
    correct: true
    why: "Tujuan redirect dibatasi pada lokasi yang memang dimiliki aplikasi."
  - text: "Menerima URL apa pun asalkan diawali `https://`."
    why: "Situs pihak lain juga memakai `https://`."
  - text: "Memeriksa apakah URL mengandung kata `perpustakaan`."
    why: "Pencocokan substring mudah salah karena kata itu dapat muncul di domain lain."
  - text: "Mengubah status redirect dari `302` menjadi `307`."
    why: "Pilihan status tidak mengubah ke mana pengguna dialihkan."
explanation: "Redirect ke tujuan yang ditentukan input pengguna harus divalidasi dengan allow-list."
```

```quiz
id: api-m04-q06
type: single
level: dasar
question: "Mengapa pagination wajib untuk endpoint daftar seperti katalog atau riwayat transaksi?"
options:
  - text: "Membatasi ukuran response dan beban server, sehingga satu request tidak dapat meminta data dalam jumlah tak terbatas."
    correct: true
    why: "Batas ukuran halaman adalah salah satu kontrol konsumsi sumber daya (API4:2023)."
  - text: "Agar data lebih sulit dibaca pengguna yang tidak berhak."
    why: "Pagination bukan kontrol otorisasi. Hak akses tetap diperiksa untuk setiap item."
  - text: "Karena HTTP tidak dapat mengirim lebih dari 100 item."
    why: "HTTP tidak membatasi jumlah item. Batasnya adalah keputusan desain."
  - text: "Agar response dapat memakai status `206 Partial Content`."
    why: "`206` adalah untuk *range request*, bukan pagination API pada umumnya."
explanation: "Tetapkan nilai bawaan dan maksimum `pageSize`, lalu tolak nilai di luar batas."
```

```quiz
id: api-m04-q07
type: http
level: menengah
question: "Pernyataan mana yang benar tentang response error berikut?"
code: |
  HTTP/1.1 404 Not Found
  Content-Type: application/problem+json
  Cache-Control: no-store

  {"type": "about:blank", "title": "Not Found", "status": 404}
lang: http
options:
  - text: "Ketika `type` bernilai `about:blank`, RFC 9457 menganjurkan `title` sama dengan reason phrase status code, seperti pada contoh ini."
    correct: true
    why: "`about:blank` berarti tidak ada informasi tambahan di luar makna status code itu sendiri."
  - text: "Response ini tidak valid karena problem details wajib memiliki `detail`."
    why: "`detail` bersifat opsional."
  - text: "Client harus mengunduh `about:blank` untuk membaca dokumentasi error."
    why: "`type` adalah identitas jenis masalah, bukan instruksi untuk diakses otomatis."
  - text: "Response ini membuktikan bahwa objek yang diminta tidak ada di basis data."
    why: "`404` dapat sengaja dipakai untuk menyembunyikan objek yang ada tetapi tidak boleh diakses."
explanation: "Problem details membuat format error konsisten. Status code saja tetap tidak membuktikan keadaan data di server."
```

```quiz
id: api-m04-q08
type: case
level: lanjut
question: "Perbaikan mana yang paling tepat?"
scenario: "Aplikasi Android menampilkan dialog 'Kuota penuh' bila teks `detail` pada response error mengandung kata 'kuota'. Setelah API menerjemahkan pesan error ke bahasa Inggris, dialog tidak pernah muncul lagi."
options:
  - text: "Client membuat keputusan berdasarkan status code dan `type` yang stabil, bukan teks `title` atau `detail`."
    correct: true
    why: "`type` adalah identitas jenis masalah yang stabil. Teks untuk manusia dapat berubah dan diterjemahkan."
  - text: "API dilarang menerjemahkan pesan error."
    why: "Pesan untuk manusia boleh dilokalkan. Yang salah adalah client bergantung pada teks itu."
  - text: "Client mencari kata 'quota' dan 'kuota' sekaligus."
    why: "Solusi itu rapuh dan akan rusak lagi saat teks berubah."
  - text: "API mengganti semua error menjadi `500` agar mudah dikenali."
    why: "Itu menghilangkan informasi yang dibutuhkan client untuk bereaksi."
explanation: "Kontrak error yang baik membedakan identitas masalah (untuk program) dari penjelasan (untuk manusia)."
```

Terakhir diverifikasi: 2026-12-24.
