---
status: 410
name: Gone
description: "Resource target tidak lagi tersedia di server asal dan kondisi ini kemungkinan besar permanen. Ditujukan untuk memberi tahu bahwa resource sengaja dihentikan dan tautan ke sana sebaiknya dihapus."
analogy: "Seperti papan 'Layanan peminjaman kaset ditutup permanen sejak Juni' — bukan salah alamat, layanan itu memang sengaja dihentikan."
client: "Hapus tautan, bookmark, atau konfigurasi yang merujuk resource tersebut, dan jangan mencoba lagi. Untuk API, pindah ke versi atau endpoint pengganti yang didokumentasikan."
compare:
  - code: 404
    note: "`404 Not Found` tidak menyatakan sifat sementara/permanen; `410` dipakai bila server tahu penghapusannya permanen dan disengaja."
  - code: 301
    note: "Bila ada pengganti yang setara, `301`/`308` ke lokasi baru lebih membantu daripada `410`."
spec:
  - label: "RFC 9110 §15.5.11 — 410 Gone"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11"
  - label: "RFC 8594 — The Sunset HTTP Header Field"
    url: "https://www.rfc-editor.org/rfc/rfc8594.html"
  - label: "MDN: 410 Gone"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/410"
related:
  - api-security/07-owasp-api-security/API9-improper-inventory-management.md
---

# 410 Gone

| Atribut | Nilai |
|---|---|
| Nama resmi | 410 Gone |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.11 |
| Heuristically cacheable | Ya |
| Sifat | Permanen dan disengaja |

## Definisi

Akses ke resource target **tidak lagi tersedia** di server asal dan kondisi ini
**kemungkinan permanen**. Bila server tidak tahu apakah kondisinya permanen, `404` yang
dipakai. `410` terutama ditujukan untuk membantu pemeliharaan web: memberi tahu bahwa
resource sengaja tidak tersedia dan pemiliknya ingin tautan ke sana dihapus.

## Makna sederhana

"Dulu ada, sekarang sengaja dihentikan untuk selamanya."

## Kondisi penggunaan

- Versi API lama yang sudah melewati tanggal penghentian (`/v1/...`).
- Promosi atau layanan berbatas waktu yang telah berakhir.

## Komponen yang biasanya menghasilkan

API gateway atau aplikasi backend berdasarkan konfigurasi penghentian versi.

## Contoh response standar

```http
HTTP/1.1 410 Gone
Content-Type: application/problem+json

{"type": "https://perpustakaan.example/problems/versi-dihentikan", "title": "API versi 1 telah dihentikan", "status": 410, "detail": "Gunakan /v2/books. Versi 1 dihentikan pada 2026-06-30."}
```

## Header yang relevan

- **`Sunset`** (RFC 8594, Informational, Mei 2019) — dikirim **sebelum** penghentian untuk
  mengumumkan kapan resource akan berhenti merespons.
- **`Deprecation`** (RFC 9745, Standards Track, Maret 2025) — menandai resource sebagai
  deprecated sebelum dihentikan.
- **`Cache-Control`** — `410` heuristically cacheable; atur sesuai kebutuhan.

## Cara client menangani

Berhenti memanggil resource tersebut dan pindah ke pengganti. Aplikasi sebaiknya
menampilkan pesan pembaruan bila endpoint yang dibutuhkan sudah dihentikan.

## Penerapan pada website

Membantu mesin pencari menghapus halaman lama dari indeks lebih cepat daripada `404`.

## Penerapan pada aplikasi Android

Aplikasi versi lama di perangkat pengguna dapat terus memanggil endpoint lama selama
bertahun-tahun. Rencanakan siklus hidup: umumkan dengan `Deprecation`/`Sunset`, pantau
pemakaian, lalu kembalikan `410` dengan pesan yang mendorong pembaruan aplikasi.

## Kesalahan pemahaman umum

- **"Endpoint lama cukup dibiarkan berjalan."** Endpoint lama yang tidak dipelihara adalah
  risiko inventaris (API9:2023); hentikan secara terencana.
- **"`410` wajib untuk semua resource yang dihapus."** RFC 9110 menyerahkannya pada kebijakan
  pemilik server.

## Referensi RFC

- RFC 9110 §15.5.11 — 410 Gone: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11
- RFC 8594 — The Sunset HTTP Header Field: https://www.rfc-editor.org/rfc/rfc8594.html
- RFC 9745 — The Deprecation HTTP Response Header Field: https://www.rfc-editor.org/rfc/rfc9745.html
- MDN Web Docs — 410 Gone: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/410

Terakhir diverifikasi: 2026-12-23.
