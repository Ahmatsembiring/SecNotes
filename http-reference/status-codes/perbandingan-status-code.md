---
description: "Perbandingan status code yang sering tertukar — 200/201/204, keluarga redirect 301/302/303/307/308, 400/422, 401/403, 403/404, 409/412, dan 500/502/503/504 — beserta alasan status code saja tidak dapat dipakai menyimpulkan kerentanan."
related:
  - api-security/04-http-response/04-galeri-response-per-kondisi.md
  - api-security/10-error-handling/01-desain-penanganan-error-api.md
---

# Perbandingan Status Code yang Sering Tertukar

## Tujuan pembelajaran

> **Tujuan pembelajaran:** Setelah mempelajari halaman ini, Anda dapat:
>
> - memilih di antara kode yang mirip berdasarkan **makna menurut RFC**, bukan kebiasaan;
> - menjelaskan dampak pilihan status code terhadap **perilaku client, cache, dan monitoring**;
> - membedakan kegagalan autentikasi, otorisasi, validasi, konflik, dan infrastruktur;
> - menjelaskan mengapa **status code saja tidak dapat dipakai untuk menyimpulkan adanya
>   kerentanan**.

## Prasyarat

> **Prasyarat:** [Anatomi HTTP response](../../api-security/04-http-response/01-anatomi-http-response.md)
> dan ikhtisar kelas [2xx](2xx-successful.md), [3xx](3xx-redirection.md),
> [4xx](4xx-client-error.md), [5xx](5xx-server-error.md).

## Mengapa pilihan status code penting

Status code adalah ringkasan hasil yang dibaca **mesin**, bukan hanya manusia. Komponen yang
berbeda bertindak berdasarkan angka ini:

| Komponen | Contoh tindakan berdasarkan status code |
|---|---|
| HTTP client/aplikasi | `401` → perbarui token; `403` → jangan retry; `429`/`503` → tunggu lalu coba lagi |
| Browser | Mengikuti `3xx` otomatis; menampilkan dialog login untuk challenge `Basic` pada `401` |
| Cache | Kode *heuristically cacheable* (mis. `200`, `301`, `404`) dapat disimpan tanpa header cache eksplisit; `429` tidak boleh disimpan |
| Monitoring | Lonjakan `5xx` memicu alarm operasional; lonjakan `401`/`403` menjadi sinyal keamanan untuk ditelusuri |
| Mesin pencari | `301`/`308` memindahkan indeks; `410` mempercepat penghapusan; `503` dianggap sementara |

Pilihan yang keliru tidak hanya "kurang rapi": `403` yang dikirim untuk token kedaluwarsa
membuat aplikasi tidak pernah memperbarui token; `200` berisi pesan error membuat cache
menyimpan error sebagai data sukses.

## 1. 200 OK vs 201 Created vs 204 No Content

| Aspek | 200 OK | 201 Created | 204 No Content |
|---|---|---|---|
| Makna | Berhasil, ini hasilnya | Berhasil, resource baru dibuat | Berhasil, tidak ada content |
| Body | Diharapkan ada | Biasanya deskripsi resource baru | **Tidak boleh ada** |
| Header khas | `Content-Type`, `ETag` | `Location` | — (boleh `ETag`) |
| Heuristically cacheable | Ya | Tidak | Ya |
| Contoh | `GET /v1/books/B-2041` | `POST /v1/reservations` | `DELETE /v1/reservations/R-88` |

Kode keempat yang sering ikut tertukar adalah **`202 Accepted`**: diterima tetapi **belum
selesai**. Gunakan `201` hanya bila resource **sudah ada** saat response dikirim.

```http
HTTP/1.1 201 Created
Location: /v1/reservations/R-88
Content-Type: application/json; charset=utf-8

{"reservationId": "R-88", "status": "waiting"}
```

> **Analogi:** `200` seperti menerima dokumen yang diminta; `201` seperti menerima kartu
> anggota baru beserta nomornya; `204` seperti petugas yang mengangguk "beres" tanpa
> menyerahkan apa pun; `202` seperti tanda terima laundry.

## 2. Keluarga redirect: 301, 302, 303, 307, 308

Dua pertanyaan menentukan pilihan: **apakah pemindahan permanen?** dan **apakah method
boleh berubah?**

| | Method boleh berubah ke GET (perilaku historis) | Method dan body wajib dipertahankan |
|---|---|---|
| **Permanen** | `301 Moved Permanently` | `308 Permanent Redirect` |
| **Sementara** | `302 Found` | `307 Temporary Redirect` |

Lalu ada **`303 See Other`** — bukan "pemindahan", melainkan "hasil aksi Anda ada di alamat
lain; ambil dengan GET". Inilah dasar pola *Post/Redirect/Get* di website.

| Kode | Heuristically cacheable | Penggunaan tipikal |
|---|---|---|
| 301 | Ya | Pemindahan permanen halaman/domain |
| 302 | Tidak | Redirect sementara di website (mis. ke halaman login) |
| 303 | Tidak | Setelah POST form → halaman hasil |
| 307 | Tidak | Pengalihan sementara endpoint API yang menerima POST/PUT |
| 308 | Ya | Migrasi permanen endpoint API |

**Untuk API**, `307` dan `308` lebih aman maknanya karena method `POST`/`PUT`/`PATCH` tidak
akan berubah diam-diam menjadi `GET`. **Untuk keamanan**, tujuan redirect yang diambil dari
input pengguna harus divalidasi dengan allowlist agar tidak menjadi *open redirect*, dan
client tidak boleh berasumsi tentang perilaku library terhadap header kredensial saat
redirect berpindah host — periksa dokumentasinya.

## 3. 400 Bad Request vs 422 Unprocessable Content (dan 415)

| Pertanyaan | Jawaban "tidak" → kode |
|---|---|
| Apakah format body didukung (`Content-Type`)? | `415 Unsupported Media Type` |
| Apakah sintaksnya dapat diparse (JSON valid)? | `400 Bad Request` |
| Apakah isinya memenuhi aturan (tipe, rentang, aturan bisnis)? | `422 Unprocessable Content` (atau `400`) |

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{"type": "https://perpustakaan.example/problems/validasi-gagal", "title": "Data pinjaman tidak valid", "status": 422, "errors": [{"pointer": "#/durationDays", "detail": "Durasi pinjaman harus antara 1 dan 21 hari."}]}
```

RFC 9110 mendefinisikan `422` untuk HTTP secara umum (sebelumnya hanya di WebDAV). Banyak
API tetap memakai `400` untuk semua kegagalan validasi; keduanya dapat diterima selama
**konsisten** dan terdokumentasi. Yang lebih penting dari pilihan angka adalah body error
yang terstruktur (RFC 9457) dan tidak mengulang input mentah tanpa encoding.

## 4. 401 Unauthorized vs 403 Forbidden

| Aspek | 401 Unauthorized | 403 Forbidden |
|---|---|---|
| Pertanyaan yang gagal | "Siapa Anda?" (autentikasi) | "Bolehkah Anda melakukan ini?" (otorisasi) |
| Header wajib | `WWW-Authenticate` | — |
| Kredensial baru dapat membantu? | Ya | Tidak, bila identitasnya sama |
| Tindakan client | Login atau refresh token satu kali | Jangan retry; tampilkan "tidak diizinkan" |
| Contoh | Token kedaluwarsa | Anggota mencoba menghapus data buku |

```mermaid
flowchart LR
  R["Request ke /v1/books/B-2041 (DELETE)"] --> A{"Kredensial ada<br/>dan valid?"}
  A -- tidak --> U["401 + WWW-Authenticate"]
  A -- ya --> P{"Peran/scope/kepemilikan<br/>mengizinkan?"}
  P -- tidak --> F["403 (atau 404 untuk menyembunyikan)"]
  P -- ya --> OK["Proses → 204"]
```

Untuk OAuth Bearer token, RFC 6750 §3.1 memetakan kode error ke status: `invalid_request` →
`400`, `invalid_token` → `401`, `insufficient_scope` → `403`.

> **Catatan:** Nama "Unauthorized" pada `401` adalah warisan sejarah. Maknanya lebih dekat ke
> *unauthenticated*; sedangkan "tidak berwenang" dalam arti otorisasi adalah `403`.

## 5. 403 Forbidden vs 404 Not Found

RFC 9110 secara eksplisit mengizinkan server menjawab `404` alih-alih `403` untuk
**menyembunyikan keberadaan** resource yang tidak boleh diketahui client.

| Situasi | Pilihan yang lazim | Alasan |
|---|---|---|
| Pengguna tidak boleh tahu objek itu ada (pinjaman anggota lain) | `404` | Mencegah kebocoran informasi keberadaan |
| Pengguna tahu objek ada, tetapi aksinya dilarang (anggota melihat buku, tetapi tidak boleh menghapus) | `403` | Memberi umpan balik jujur dan dapat ditindaklanjuti |
| Fitur hanya untuk peran tertentu, dan keberadaannya bukan rahasia | `403` | Client dapat menyembunyikan menu secara tepat |

Penyamaran dengan `404` hanya bermakna bila response untuk "tidak ada" dan "bukan milik
Anda" **benar-benar tidak dapat dibedakan** — body, header, dan perilakunya sama — dan,
yang terpenting, server **benar-benar memeriksa** kepemilikan di setiap request. `404` bukan
pengganti otorisasi; ia hanya cara menyampaikan hasil otorisasi.

## 6. 409 Conflict vs 412 Precondition Failed (dan 428)

| Aspek | 409 Conflict | 412 Precondition Failed | 428 Precondition Required |
|---|---|---|---|
| Pemicu | Logika server mendeteksi tabrakan dengan state | Kondisi eksplisit di header bernilai salah | Server mewajibkan kondisi, client tidak mengirimnya |
| Header request terkait | — | `If-Match`, `If-Unmodified-Since` | — (justru tidak ada) |
| Contoh | Eksemplar sudah dipinjam orang lain | `If-Match: "b2041-v7"` tetapi versi kini `v8` | `PUT` tanpa `If-Match` pada resource yang mewajibkannya |
| Definisi | RFC 9110 §15.5.10 | RFC 9110 §15.5.13 | RFC 6585 §3 |

```mermaid
sequenceDiagram
  participant A as Pustakawan A
  participant S as API Katalog
  participant B as Pustakawan B
  A->>S: GET /v1/books/B-2041
  S-->>A: 200 OK, ETag "b2041-v7"
  B->>S: GET /v1/books/B-2041
  S-->>B: 200 OK, ETag "b2041-v7"
  A->>S: PUT ... If-Match "b2041-v7"
  S-->>A: 204 No Content (versi kini v8)
  B->>S: PUT ... If-Match "b2041-v7"
  S-->>B: 412 Precondition Failed
  Note over B: Muat ulang data, gabungkan perubahan
```

Keduanya melindungi **integritas** data dari *lost update* dan *race condition*, tetapi
`412` membuat kontraknya eksplisit dan dapat diverifikasi di setiap request.

## 7. 500 vs 502 vs 503 vs 504

```mermaid
flowchart LR
  C["Client"] --> G["Gateway / proxy"]
  G --> APP["Aplikasi backend"]
  APP --> DB[("Database /<br/>layanan lain")]
  APP -. "exception tak terduga" .-> E500["500 dari aplikasi"]
  G -. "response hulu tidak valid / koneksi gagal" .-> E502["502 dari gateway"]
  G -. "hulu tidak menjawab tepat waktu" .-> E504["504 dari gateway"]
  APP -. "pemeliharaan / beban berlebih" .-> E503["503 (aplikasi atau gateway)"]
```

| Kode | Dihasilkan oleh | Makna | Retry? | `Retry-After` |
|---|---|---|---|---|
| 500 | Server yang memproses request | Kondisi tak terduga | Dengan backoff, hanya operasi idempoten | Tidak lazim |
| 502 | Gateway/proxy | Response hulu tidak valid | Dengan backoff | Tidak lazim |
| 503 | Aplikasi atau gateway | Tidak tersedia sementara | Ya, setelah jeda | Boleh (MAY) |
| 504 | Gateway/proxy | Hulu tidak menjawab tepat waktu | **Hati-hati**: operasi mungkin tetap selesai di hulu | Tidak lazim |

Kasus `504` paling berbahaya bagi operasi tidak idempoten: transfer DompetKu dapat tetap
diproses setelah gateway berhenti menunggu. Client yang mengulang tanpa *idempotency key*
dapat menciptakan transaksi ganda.

## Status code bukan bukti kerentanan

**Status code saja tidak dapat digunakan untuk menyimpulkan keberadaan suatu kerentanan** —
maupun ketiadaannya. Status code adalah ringkasan yang dipilih server; ia tidak menjelaskan
*mengapa* keputusan diambil, *data apa* yang sebenarnya dikembalikan, atau *apakah* kebijakan
akses sudah benar.

| Pengamatan | Mengapa tidak cukup | Yang sebenarnya perlu dipahami |
|---|---|---|
| `200 OK` untuk request ke objek tertentu | Objek mungkin memang publik atau milik pengguna itu | Kebijakan akses objek dan data apa yang dikembalikan |
| `403` di endpoint admin | Penolakan dapat berasal dari WAF/gateway untuk satu jalur, sementara jalur atau method lain diproses berbeda | Apakah otorisasi diterapkan konsisten di lapisan aplikasi untuk setiap fungsi |
| `404` untuk sebuah ID | Bisa benar-benar tidak ada, bisa juga penyamaran yang disengaja | Desain penyamaran dan pemeriksaan kepemilikan |
| `500` saat input tertentu | Bisa validasi yang kurang, bug biasa, atau dependensi yang gagal | Penanganan error, validasi input, dan log internal |
| `401` di semua endpoint | Endpoint mungkin menolak token kedaluwarsa, tetapi menerima token yang salah audience | Validasi token lengkap (tanda tangan, `exp`, `aud`, `iss`) |
| `200` berisi error di body | Sebagian API (mis. GraphQL) mengemas error di body | Kontrak API dan format error |

Dalam review desain, monitoring, maupun pembelajaran, status code adalah **titik awal
pertanyaan**, bukan kesimpulan. Kesimpulan keamanan membutuhkan pemahaman logika otorisasi,
data yang dikembalikan, konfigurasi komponen, dan konteks bisnis.

## Pertimbangan keamanan

- **Konsistensi** status code dan format error antar-endpoint mempermudah client dan
  monitoring; ketidakkonsistenan sering mengungkap perbedaan implementasi internal.
- **Pesan error** untuk 4xx boleh membantu pengguna memperbaiki input, tetapi tidak boleh
  membocorkan keberadaan akun atau data pengguna lain.
- **5xx** harus generik ke luar dan rinci di log internal, dihubungkan dengan ID korelasi.
- **Kode yang memicu retry** (`408`, `429`, `503`, `504`) harus dirancang bersama
  idempotency agar retry tidak menggandakan efek.

## Kesalahan pemahaman umum

- **"`401` dan `403` dapat dipertukarkan."** Keduanya memicu perilaku client yang berbeda.
- **"Selalu `200` dengan `success: false` di body lebih sederhana."** Itu menyembunyikan hasil
  dari cache, monitoring, dan library HTTP.
- **"Redirect `301` aman untuk API POST."** Client historis boleh mengubah method menjadi GET;
  gunakan `308`.
- **"`404` untuk objek milik orang lain sudah merupakan kontrol keamanan."** Kontrolnya adalah
  pemeriksaan kepemilikan; `404` hanyalah cara menyampaikan hasilnya.
- **"`504` berarti transaksi gagal."** Belum tentu; periksa status sebelum mengulang.

## Poin kunci

> **Poin kunci:**
>
> - Pilih status code berdasarkan **makna RFC** dan **tindakan yang diharapkan dari client**.
> - `401` = autentikasi, `403` = otorisasi; `404` boleh menyamarkan keberadaan resource.
> - `307`/`308` mempertahankan method; `303` sengaja beralih ke GET.
> - `409` = konflik state yang dideteksi server; `412` = kondisi eksplisit yang gagal.
> - `502`/`504` berasal dari perantara; `504` tidak berarti operasi gagal.
> - Status code tidak membuktikan ada atau tidaknya kerentanan.

## Pertanyaan evaluasi

1. Aplikasi Android Anda selalu melakukan refresh token saat menerima `403`. Apa akibatnya dan
   bagaimana memperbaikinya?
2. Mengapa API yang menerima `POST` sebaiknya memakai `308`, bukan `301`, saat endpoint pindah permanen?
3. Dalam kondisi apa `404` lebih tepat daripada `403`, dan syarat apa yang membuat penyamaran itu efektif?
4. Jelaskan perbedaan `409` dan `412` menggunakan contoh dua pustakawan yang mengedit data yang sama.
5. Mengapa client tidak boleh langsung mengulang `POST /v1/transfers` setelah menerima `504`?
6. Berikan dua contoh yang menunjukkan bahwa status code saja tidak cukup untuk menyimpulkan kerentanan.

```quiz
id: http-cmp-q01
type: http
level: dasar
question: "Aplikasi Android menerima response berikut setelah access token kedaluwarsa. Tindakan client yang paling tepat adalah …"
code: |
  HTTP/1.1 401 Unauthorized
  WWW-Authenticate: Bearer realm="perpustakaan", error="invalid_token"
  Content-Type: application/problem+json
  Cache-Control: no-store
lang: http
options:
  - text: "Memperbarui token satu kali dengan refresh token, lalu mengulang request asli."
    correct: true
    why: "`401` dengan `error=\"invalid_token\"` menandakan kredensial tidak valid lagi; kredensial baru dapat menyelesaikannya. Refresh dibatasi satu kali agar tidak terjadi loop."
  - text: "Mengulang request yang sama terus-menerus sampai berhasil."
    why: "Token yang sama akan terus ditolak; retry tanpa perubahan kredensial hanya membebani server."
  - text: "Menampilkan pesan 'Anda tidak berhak' dan menyembunyikan menu terkait."
    why: "Itu tindakan untuk `403`. Di sini masalahnya autentikasi, bukan izin."
  - text: "Menganggap server sedang gangguan dan menunggu beberapa menit."
    why: "Gangguan server ditandai 5xx (misalnya `503`), bukan `401` dengan challenge `Bearer`."
explanation: "Bedakan `401` (siapa Anda?) dari `403` (bolehkah Anda?). Hanya `401` yang dapat diselesaikan dengan kredensial baru."
```

```quiz
id: http-cmp-q02
type: matching
level: dasar
question: "Cocokkan situasi dengan status code yang paling tepat."
pairs:
  - left: "Reservasi baru berhasil dibuat dan dapat dirujuk"
    right: "201 Created"
  - left: "Reservasi berhasil dihapus, tidak ada yang perlu dikirim"
    right: "204 No Content"
  - left: "Ekspor laporan diterima dan masih diproses di antrean"
    right: "202 Accepted"
  - left: "Data profil berhasil dibaca"
    right: "200 OK"
explanation: "`201` menegaskan resource baru sudah ada; `204` sukses tanpa body; `202` belum selesai dan hasilnya belum pasti; `200` sukses dengan content."
```

```quiz
id: http-cmp-q03
type: truefalse
level: menengah
statement: "Bila semua request ke endpoint admin dari akun anggota menghasilkan 403, dapat disimpulkan bahwa seluruh fungsi admin di API sudah terlindungi dengan benar."
answer: false
explanation: "Status code hanya meringkas keputusan untuk request yang diamati. Penolakan dapat berasal dari satu lapisan (misalnya gateway) untuk satu jalur, sementara fungsi, method, atau versi API lain diproses berbeda. Kesimpulan keamanan memerlukan pemahaman logika otorisasi di setiap fungsi."
```

```quiz
id: http-cmp-q04
type: case
level: lanjut
question: "Apa desain penanganan yang paling aman untuk situasi ini?"
scenario: "Aplikasi DompetKu mengirim POST /v1/transfers untuk transfer Rp250.000. Setelah 30 detik, aplikasi menerima 504 Gateway Timeout dari API gateway. Pengguna menekan tombol 'Kirim ulang'."
options:
  - text: "Mengirim ulang dengan Idempotency-Key yang sama seperti request pertama, atau memeriksa status transfer terlebih dahulu, sambil menampilkan status 'menunggu konfirmasi'."
    correct: true
    why: "`504` tidak berarti transfer gagal; layanan hulu mungkin sudah memprosesnya. Kunci idempotensi yang sama memungkinkan server mengenali duplikat, dan pemeriksaan status mencegah transaksi ganda."
  - text: "Mengirim ulang request baru dengan Idempotency-Key baru agar pasti diproses."
    why: "Kunci baru membuat server menganggapnya transaksi berbeda, sehingga transfer dapat terjadi dua kali."
  - text: "Menampilkan 'Transfer gagal' dan meminta pengguna mengulang dari awal."
    why: "Pesan itu bisa salah — transfer mungkin sudah berhasil — dan mendorong pengguna membuat transaksi ganda."
  - text: "Menaikkan timeout aplikasi menjadi 5 menit agar 504 tidak muncul lagi."
    why: "`504` berasal dari timeout gateway, bukan aplikasi; menaikkan timeout client tidak menyelesaikan risiko transaksi ganda."
explanation: "Untuk operasi tidak idempoten, rancang retry bersama idempotency key dan pemeriksaan status. Lihat juga studi kasus dompet digital."
```

## Referensi

- RFC 9110 §15 — Status Codes: https://www.rfc-editor.org/rfc/rfc9110.html#section-15
- RFC 9110 §15.1 — Overview of Status Codes (heuristically cacheable): https://www.rfc-editor.org/rfc/rfc9110.html#section-15.1
- RFC 6585 — Additional HTTP Status Codes (428, 429, 431, 511): https://www.rfc-editor.org/rfc/rfc6585.html
- RFC 6750 §3.1 — Bearer Token Error Codes: https://www.rfc-editor.org/rfc/rfc6750.html#section-3.1
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml
- MDN Web Docs — HTTP response status codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
