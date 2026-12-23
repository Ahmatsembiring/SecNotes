---
status: 408
name: Request Timeout
description: "Server tidak menerima pesan request yang lengkap dalam batas waktu yang bersedia ditunggunya. Client boleh mengulang request, memakai koneksi baru bila koneksi lama tidak dapat dipakai."
analogy: "Seperti petugas loket yang menunggu Anda selesai mengisi formulir, tetapi setelah lama tidak ada kelanjutan, ia memanggil antrean berikutnya."
client: "Boleh mengulang request (untuk method yang tidak idempoten, gunakan idempotency key). Bila sering terjadi, periksa kualitas jaringan atau ukuran unggahan."
compare:
  - code: 504
    note: "`504 Gateway Timeout` berarti gateway tidak mendapat jawaban tepat waktu dari server hulu; `408` berarti server tidak menerima request lengkap dari client."
  - code: 503
    note: "`503 Service Unavailable` menyatakan server sedang tidak dapat melayani; `408` menyangkut keterlambatan client dalam mengirim request."
spec:
  - label: "RFC 9110 §15.5.9 — 408 Request Timeout"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.9"
  - label: "MDN: 408 Request Timeout"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/408"
---

# 408 Request Timeout

| Atribut | Nilai |
|---|---|
| Nama resmi | 408 Request Timeout |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.9 |
| Heuristically cacheable | Tidak |
| Header terkait | `Connection: close` (sering menyertai) |

## Definisi

Server **tidak menerima pesan request yang lengkap** dalam waktu yang bersedia ditunggunya.
Bila client masih memiliki request yang sedang dikirim, client boleh mengulanginya. Bila
koneksi saat ini tidak dapat dipakai lagi (misalnya di HTTP/1.1 batas antar-request sudah
hilang), koneksi baru dipakai.

## Makna sederhana

"Saya menunggu terlalu lama dan request Anda belum juga lengkap."

## Kondisi penggunaan

- Client membuka koneksi tetapi lambat mengirim header atau body.
- Unggahan berkas pada jaringan seluler yang sangat lambat.

## Komponen yang biasanya menghasilkan

Web server atau reverse proxy yang menerapkan batas waktu membaca header dan body request.

## Contoh response standar

```http
HTTP/1.1 408 Request Timeout
Connection: close
Content-Type: text/plain; charset=utf-8

Request tidak diterima lengkap dalam batas waktu.
```

## Header yang relevan

- **`Connection: close`** — server menutup koneksi setelah response ini.

## Cara client menangani

Ulangi request dengan koneksi baru. Untuk unggahan besar, pertimbangkan unggahan bertahap
atau kompresi; untuk operasi tidak idempoten, sertakan idempotency key.

## Penerapan pada website

Jarang terlihat pengguna; browser dapat mengulang request secara transparan pada kondisi
tertentu. Batas waktu server yang wajar melindungi server dari koneksi yang dibiarkan
menggantung oleh client yang sangat lambat.

## Penerapan pada aplikasi Android

Jaringan seluler bisa lambat dan tidak stabil. Atur timeout client yang realistis, tampilkan
indikator progres pada unggahan, dan sediakan tombol "coba lagi".

## Kesalahan pemahaman umum

- **"`408` adalah kesalahan server."** Kelasnya 4xx: keterlambatan ada di sisi pengiriman
  request client.
- **"Timeout server sebaiknya sangat panjang agar ramah pengguna."** Timeout yang tidak
  terbatas membiarkan sumber daya server tertahan; batasi secara wajar.

## Referensi RFC

- RFC 9110 §15.5.9 — 408 Request Timeout: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.9
- MDN Web Docs — 408 Request Timeout: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/408

Terakhir diverifikasi: 2026-12-23.
