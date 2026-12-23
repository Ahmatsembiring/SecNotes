---
status: 409
name: Conflict
description: "Request tidak dapat diselesaikan karena berkonflik dengan keadaan resource target saat ini, dalam situasi di mana pengguna mungkin dapat menyelesaikan konflik lalu mengirim ulang."
analogy: "Seperti memesan kursi bioskop yang sesaat sebelumnya sudah dipesan orang lain — pemesanan Anda gagal karena keadaan kursi sudah berubah, dan Anda bisa memilih kursi lain."
client: "Tampilkan penyebab konflik dari body, muat ulang keadaan terbaru, dan biarkan pengguna memutuskan langkah berikutnya. Jangan mengulang request yang sama secara otomatis."
compare:
  - code: 412
    note: "`412 Precondition Failed` adalah hasil kondisi eksplisit di header (`If-Match`) yang bernilai salah; `409` adalah konflik dengan keadaan resource yang dideteksi oleh logika server."
  - code: 422
    note: "`422 Unprocessable Content` berarti isi request tidak valid secara semantik terlepas dari keadaan resource; `409` berarti request valid tetapi bertabrakan dengan keadaan saat ini."
spec:
  - label: "RFC 9110 §15.5.10 — 409 Conflict"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.10"
  - label: "MDN: 409 Conflict"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409"
related:
  - api-security/07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md
---

# 409 Conflict

| Atribut | Nilai |
|---|---|
| Nama resmi | 409 Conflict |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.10 |
| Heuristically cacheable | Tidak |
| Body | Sebaiknya menjelaskan sumber konflik |

## Definisi

Request tidak dapat diselesaikan karena **konflik dengan keadaan resource target saat ini**.
Kode ini dipakai bila pengguna mungkin dapat menyelesaikan konflik dan mengirim ulang
request. Server sebaiknya membuat content yang cukup informatif agar pengguna dapat
mengenali sumber konflik. RFC 9110 menyebut konflik paling mungkin terjadi pada `PUT`,
misalnya ketika perubahan bertabrakan dengan perubahan pihak lain sebelumnya.

## Makna sederhana

"Permintaan Anda masuk akal, tetapi keadaan data saat ini tidak memungkinkan."

## Kondisi penggunaan

- Eksemplar buku sudah dipinjam anggota lain sesaat sebelumnya.
- Mendaftar dengan alamat email yang sudah dipakai — dengan catatan risiko enumerasi akun.
- Transisi status yang tidak sah (membatalkan reservasi yang sudah selesai).
- Pembaruan berbasis versi yang bertabrakan, bila API tidak memakai `If-Match`.

## Komponen yang biasanya menghasilkan

Logika bisnis backend, sering berdasarkan constraint database (keunikan, versi baris).

## Contoh response standar

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/sedang-dipinjam", "title": "Eksemplar sedang dipinjam", "status": 409, "detail": "Eksemplar ini baru saja dipinjam. Anda dapat membuat reservasi antrean."}
```

## Header yang relevan

- **`Content-Type: application/problem+json`** — menjelaskan konflik secara terstruktur.
- **`ETag`** — bila API memakai kontrol versi, client perlu versi terbaru untuk mencoba lagi.

## Cara client menangani

Muat ulang data terbaru, tampilkan perbedaannya, dan biarkan pengguna memilih (misalnya
membuat reservasi). Retry otomatis tanpa perubahan akan menghasilkan konflik yang sama.

## Penerapan pada website

Tampilkan pesan yang menjelaskan apa yang berubah. Pada form pendaftaran, pertimbangkan alur
yang tidak membocorkan apakah email sudah terdaftar (misalnya mengirim email konfirmasi
dengan pesan yang sama untuk kedua kondisi).

## Penerapan pada aplikasi Android

Aplikasi yang mendukung mode luring perlu strategi penyelesaian konflik ketika sinkronisasi
data lokal ditolak server dengan `409`.

## Kesalahan pemahaman umum

- **"Konflik dapat dicegah dengan memeriksa di client sebelum mengirim."** Keadaan bisa
  berubah di antara pemeriksaan dan pengiriman; server harus memeriksa secara atomik.
- **"Pesan konflik yang rinci selalu aman."** Rincian dapat mengungkap data pengguna lain
  atau keberadaan akun.

## Referensi RFC

- RFC 9110 §15.5.10 — 409 Conflict: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.10
- MDN Web Docs — 409 Conflict: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409

Terakhir diverifikasi: 2026-12-23.
