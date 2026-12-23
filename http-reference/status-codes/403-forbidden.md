---
status: 403
name: Forbidden
description: "Server memahami request tetapi menolak memenuhinya. Bila kredensial disertakan, server menganggapnya tidak cukup untuk memberi akses; mengulang dengan kredensial yang sama tidak akan mengubah hasil."
analogy: "Seperti satpam yang sudah memeriksa kartu identitas Anda dan berkata 'Anda memang karyawan, tetapi ruang server hanya untuk tim infrastruktur'."
client: "Jangan retry otomatis dan jangan memicu refresh token. Tampilkan pesan bahwa akses tidak diizinkan, sembunyikan tombol aksi yang tidak berhak, dan sediakan jalur meminta akses bila relevan."
compare:
  - code: 401
    note: "`401 Unauthorized` berarti kredensial tidak ada atau tidak valid — mengirim kredensial yang benar dapat menyelesaikannya; `403` tetap ditolak walau identitas dikenali."
  - code: 404
    note: "Server boleh menjawab `404 Not Found` alih-alih `403` untuk menyembunyikan keberadaan resource yang tidak boleh diketahui client."
  - code: 405
    note: "`405 Method Not Allowed` berarti method tidak didukung resource untuk siapa pun; bila method didukung tetapi pengguna tidak berhak, `403` lebih jujur."
spec:
  - label: "RFC 9110 §15.5.4 — 403 Forbidden"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4"
  - label: "RFC 6750 §3.1 — insufficient_scope"
    url: "https://www.rfc-editor.org/rfc/rfc6750.html#section-3.1"
  - label: "MDN: 403 Forbidden"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403"
related:
  - api-security/06-authorization/02-otorisasi-sisi-server.md
  - api-security/07-owasp-api-security/API1-broken-object-level-authorization.md
---

# 403 Forbidden

| Atribut | Nilai |
|---|---|
| Nama resmi | 403 Forbidden |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.4 |
| Heuristically cacheable | Tidak |
| Header terkait | `WWW-Authenticate` dengan `error="insufficient_scope"` (Bearer) — opsional |

## Definisi

Server **memahami** request tetapi **menolak** memenuhinya. Bila request membawa
kredensial, server menganggapnya **tidak cukup** untuk memberi akses. Client sebaiknya tidak
mengulang request secara otomatis dengan kredensial yang sama, tetapi boleh mencoba dengan
kredensial lain. Penolakan juga dapat terjadi karena alasan yang tidak terkait kredensial
(misalnya kebijakan jaringan). Server yang ingin menyembunyikan keberadaan resource boleh
menjawab `404` sebagai gantinya.

## Makna sederhana

"Saya tahu siapa Anda — dan Anda tetap tidak boleh melakukan ini."

## Kondisi penggunaan

- Peran pengguna tidak memiliki izin (anggota mencoba menghapus data buku).
- Scope token tidak mencakup operasi (`books:read` dipakai untuk menulis).
- Kebijakan bisnis menolak aksi (akun dibekukan).
- Pembatasan jaringan (endpoint admin hanya dari jaringan internal).

## Komponen yang biasanya menghasilkan

- **Lapisan otorisasi backend** — pemeriksaan peran, scope, kepemilikan objek.
- **API gateway** — kebijakan scope atau daftar IP.
- **WAF atau web server** — aturan akses statis; response default-nya sering berupa
  halaman HTML yang mengungkap nama produk.

## Contoh response standar

```http
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/akses-ditolak", "title": "Anda tidak memiliki izin untuk tindakan ini", "status": 403, "detail": "Hanya pustakawan yang dapat menghapus data buku."}
```

Untuk token OAuth dengan scope kurang, RFC 6750 §3.1 menyarankan `403` dengan challenge
seperti `WWW-Authenticate: Bearer error="insufficient_scope", scope="books:write"`.

## Header yang relevan

- **`WWW-Authenticate`** — opsional pada `403`; untuk Bearer token dipakai menyampaikan
  `insufficient_scope`.
- **`Cache-Control: no-store`** — keputusan akses bergantung pada pengguna.
- **`Vary`** — bila response publik/privat bergantung pada header request tertentu.

## Cara client menangani

- **Jangan** memicu refresh token — token yang baru tetap mewakili pengguna yang sama.
- Tampilkan pesan yang jelas dan perbarui UI (sembunyikan aksi yang tidak berhak).
- Untuk scope kurang, aplikasi dapat meminta otorisasi ulang dengan scope yang dibutuhkan.

## Penerapan pada website

Menyembunyikan tombol "Hapus" bagi anggota hanyalah kenyamanan tampilan. Request `DELETE`
tetap dapat dikirim di luar UI, sehingga **server** yang harus menjawab `403`.

## Penerapan pada aplikasi Android

Sama seperti website: logika `if (isAdmin)` di aplikasi dapat diubah oleh pemilik perangkat.
Keputusan akses selalu di server; aplikasi hanya menyesuaikan tampilan berdasarkan jawaban
server.

## Kesalahan pemahaman umum

- **"`403` berarti sistem aman."** `403` hanya menunjukkan *request itu* ditolak. Endpoint
  lain, method lain, atau objek lain bisa saja tidak diperiksa.
- **"`401` dan `403` dapat dipakai bergantian."** Keduanya memicu perilaku client berbeda
  (`401` → autentikasi ulang, `403` → jangan retry).
- **"Selalu `403` agar jujur."** Untuk resource yang keberadaannya rahasia, `404` boleh dan
  sering lebih tepat.

## Referensi RFC

- RFC 9110 §15.5.4 — 403 Forbidden: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4
- RFC 6750 §3.1 — Error Codes (`insufficient_scope`): https://www.rfc-editor.org/rfc/rfc6750.html#section-3.1
- MDN Web Docs — 403 Forbidden: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403

Terakhir diverifikasi: 2026-12-23.
