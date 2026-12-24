---
description: "Kuis Modul 12 — Studi kasus Perpustakaan Nusantara dan DompetKu: dompet sumber dari token, payout yang berakhir 504, status pembayaran denda, perilaku kunci idempotensi, webhook duplikat, undian acara, impor data mitra, dan rekonsiliasi."
related:
  - api-security/12-case-studies/01-studi-kasus-perpustakaan-digital.md
  - api-security/12-case-studies/02-studi-kasus-dompet-digital.md
---

# Kuis 12 — Studi Kasus

Kuis ini menguji kemampuan menerapkan seluruh materi pada dua studi kasus fiktif:
[Studi kasus perpustakaan digital](../12-case-studies/01-studi-kasus-perpustakaan-digital.md) dan
[Studi kasus dompet digital](../12-case-studies/02-studi-kasus-dompet-digital.md).

```quiz
id: api-m12-q01
type: single
level: menengah
question: "Pada endpoint `POST /v1/transfers` DompetKu, mengapa client tidak mengirim ID dompet sumber?"
options:
  - text: "Dompet sumber selalu diambil dari subjek token, sehingga tidak ada nilai dari client yang dapat diarahkan ke dompet orang lain."
    correct: true
    why: "Keputusan desain ini menghapus satu peluang API1 sepenuhnya, karena tidak ada ID dompet sumber yang perlu diperiksa."
  - text: "Agar ukuran body lebih kecil."
    why: "Ukuran body bukan alasan desain ini."
  - text: "Karena ID dompet sumber dikirim melalui query string."
    why: "ID dompet sumber tidak dikirim sama sekali, di bagian mana pun."
  - text: "Karena pemeriksaan otorisasi dilakukan di aplikasi Android."
    why: "Otorisasi selalu ditegakkan di server."
explanation: "Cara terbaik mencegah manipulasi parameter adalah tidak menerima parameter itu sama sekali bila nilainya dapat diturunkan dari token."
```

```quiz
id: api-m12-q02
type: case
level: lanjut
question: "Bagaimana aplikasi sebaiknya menanggapi kondisi ini?"
scenario: "Pengguna DompetKu meminta penarikan saldo ke rekening BA-4410 melalui `POST /v1/payouts` dengan `Idempotency-Key`. Aplikasi menerima `504 Gateway Timeout`. Belum diketahui apakah penarikan sudah tercatat."
options:
  - text: "Menampilkan status 'menunggu konfirmasi', lalu mengulang request dengan `Idempotency-Key` yang sama atau memeriksa status payout."
    correct: true
    why: "Dengan kunci yang sama, server mengembalikan hasil pertama (misalnya `202` dengan PO-6620) bila request awal sudah selesai, sehingga tidak ada penarikan ganda."
  - text: "Menampilkan 'Penarikan gagal' dan meminta pengguna mencoba lagi dengan kunci baru."
    why: "Bila penarikan pertama sebenarnya sudah tercatat, kunci baru dapat menghasilkan penarikan ganda."
  - text: "Mengulang request dengan kunci baru setiap detik sampai berhasil."
    why: "Kunci baru menghilangkan perlindungan idempotensi, dan pengulangan cepat menambah beban."
  - text: "Menganggap penarikan berhasil karena request sudah terkirim."
    why: "`504` tidak memberi kepastian bahwa operasi berhasil."
explanation: "`504` berarti gateway berhenti menunggu, bukan berarti operasi di belakangnya gagal."
```

```quiz
id: api-m12-q03
type: truefalse
level: dasar
statement: "Status denda F-3307 dapat diubah menjadi lunas ketika aplikasi anggota mengirim konfirmasi bahwa pembayaran di DompetKu sudah selesai."
answer: false
explanation: "Konfirmasi dari client dapat dipalsukan. Status hanya berubah setelah webhook bertanda tangan diverifikasi dan status pembayaran dikonfirmasi ulang ke API DompetKu oleh server."
```

```quiz
id: api-m12-q04
type: matching
level: menengah
question: "Cocokkan keadaan kunci idempotensi dengan response yang dianjurkan draft-ietf-httpapi-idempotency-key-header-09."
pairs:
  - left: "Kunci sama, body sama, request pertama sudah selesai"
    right: "Hasil request pertama dikirim ulang"
  - left: "Kunci sama, request pertama masih diproses"
    right: "409 Conflict"
  - left: "Kunci sama, tetapi jumlah transfer di body diubah"
    right: "422 Unprocessable Content"
  - left: "Kunci tidak dikirim pada endpoint yang mewajibkannya"
    right: "400 Bad Request"
explanation: "Header ini masih berstatus Internet-Draft. Perilakunya harus didokumentasikan di kontrak API, termasuk masa simpan kunci."
```

```quiz
id: api-m12-q05
type: http
level: menengah
question: "Server merchant toko-buku-sejahtera.example menerima webhook berikut untuk kedua kalinya dengan tanda tangan yang valid. Apa yang harus dilakukan?"
code: |
  POST /webhooks/dompetku HTTP/1.1
  Host: toko-buku-sejahtera.example
  Content-Type: application/json
  DompetKu-Signature: t=1798102800, v1=9c2e4b7a1f08d3e6

  {"eventId": "EVT-88120", "type": "payment.succeeded", "transactionId": "TRX-90812"}
lang: http
options:
  - text: "Menjawab sukses tanpa memproses ulang, karena `EVT-88120` sudah tercatat sebagai diproses."
    correct: true
    why: "Pengiriman webhook bersifat at-least-once, sehingga duplikat adalah hal wajar. Deduplikasi berdasarkan ID event mencegah pesanan diproses dua kali."
  - text: "Memproses ulang karena tanda tangannya valid."
    why: "Tanda tangan valid membuktikan keaslian, bukan bahwa event belum pernah diproses."
  - text: "Menjawab `500` agar DompetKu berhenti mengirim."
    why: "Status error justru membuat pengirim mencoba lagi."
  - text: "Menghapus pesanan karena duplikat dianggap serangan."
    why: "Duplikat adalah perilaku normal pada pengiriman yang dapat diulang."
explanation: "Header tanda tangan pada contoh ini fiktif. RFC 9421 (HTTP Message Signatures) adalah salah satu standar terbuka yang dapat dipakai untuk menandatangani webhook."
```

```quiz
id: api-m12-q06
type: single
level: menengah
question: "Mengapa pendaftaran acara populer EV-12 memakai undian, bukan 'siapa cepat dia dapat'?"
options:
  - text: "Undian setelah pendaftaran ditutup menghilangkan keuntungan kecepatan yang dimiliki otomasi, sehingga peluang setiap anggota terverifikasi setara."
    correct: true
    why: "Ini kontrol API6 yang berasal dari keputusan bisnis, bukan dari pemblokiran teknis semata."
  - text: "Undian membuat server tidak perlu memeriksa autentikasi."
    why: "Setiap pendaftaran tetap memerlukan anggota yang terautentikasi dan terverifikasi."
  - text: "Undian membuat rate limit tidak diperlukan."
    why: "Batas satu pendaftaran per anggota dan rate limit tetap berlaku."
  - text: "Undian lebih cepat diproses daripada pendaftaran langsung."
    why: "Kecepatan pemrosesan bukan tujuannya."
explanation: "Untuk sumber daya langka, mengubah aturan alur bisnis sering lebih efektif daripada mendeteksi bot."
```

```quiz
id: api-m12-q07
type: http
level: lanjut
question: "Pustakawan mengirim request impor berikut. Bagaimana server seharusnya menanggapi?"
code: |
  POST /v1/admin/books/import HTTP/1.1
  Host: api.perpustakaan.example
  Authorization: Bearer <token-akses-P-12>
  Content-Type: application/json
  Idempotency-Key: "3d7c1e9a-52b4-4f0e-8a61-0c2f7b9e4d18"

  {"isbn": "9786020000000", "sourceUrl": "https://katalog-lain.example/buku.json"}
lang: http
options:
  - text: "Menolak dengan `422` karena `sourceUrl` bukan properti yang diizinkan; server sendiri yang membangun URL ke host Katalog Nasional berdasarkan `isbn`."
    correct: true
    why: "Kontrak endpoint hanya menerima `isbn`. Tidak menerima URL dari pengguna menutup peluang API7 (SSRF), dan menolak properti asing mencegah API3."
  - text: "Mengambil data dari `sourceUrl` karena pemanggilnya pustakawan yang tepercaya."
    why: "Akun staf dapat disusupi. Server tidak boleh mengambil dari URL yang ditentukan input."
  - text: "Mengambil data dari `sourceUrl` asalkan memakai `https://`."
    why: "Skema HTTPS tidak membatasi host tujuan."
  - text: "Mengabaikan `isbn` dan memakai `sourceUrl` saja."
    why: "Itu kebalikan dari desain yang aman."
explanation: "Desain yang tidak menerima URL dari pengguna lebih kuat daripada mencoba memvalidasi URL itu."
```

```quiz
id: api-m12-q08
type: truefalse
level: menengah
statement: "Bila idempotensi, webhook bertanda tangan, dan ledger sudah dirancang dengan benar, DompetKu tidak memerlukan rekonsiliasi dengan laporan Bank Mitra."
answer: false
explanation: "Rekonsiliasi menangkap keadaan yang lolos dari semua kontrol lain, misalnya callback yang hilang, kesalahan di sisi bank, atau bug yang belum diketahui. Selisih rekonsiliasi menjadi alert prioritas tertinggi."
```

Terakhir diverifikasi: 2026-12-24.
