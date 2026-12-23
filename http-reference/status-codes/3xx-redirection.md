---
statusClass: "3xx"
description: "Ikhtisar kelas 3xx Redirection: jenis redirect, perilaku perubahan method, validasi cache dengan 304, daftar kode 3xx di registry IANA, dan risiko open redirect."
---

# 3xx — Redirection

Kelas **3xx** menyatakan bahwa client perlu melakukan **tindakan lanjutan** untuk
menyelesaikan request. Sebagian besar kode 3xx adalah redirect ke URI lain yang
dinyatakan header `Location`. Pengecualian penting adalah `304 Not Modified`, yang bukan
redirect melainkan jawaban untuk request bersyarat: "salinan Anda masih berlaku".

## Dua dimensi redirect

| | Method boleh berubah ke GET | Method wajib dipertahankan |
|---|---|---|
| **Sementara** | `302 Found` (perilaku historis), `303 See Other` (selalu GET) | `307 Temporary Redirect` |
| **Permanen** | `301 Moved Permanently` (perilaku historis) | `308 Permanent Redirect` |

Redirect permanen (`301`, `308`) boleh di-cache secara heuristik dan memberi sinyal agar
client memperbarui tautannya; redirect sementara tidak.

## Daftar kode di registry

| Kode | Nama | Spesifikasi | Ringkasan |
|---|---|---|---|
| 300 | Multiple Choices | RFC 9110 §15.4.1 | Resource punya beberapa representation; client dapat memilih. Jarang dipakai di API. |
| 301 | Moved Permanently | RFC 9110 §15.4.2 | Resource dipindahkan permanen ke `Location`; secara historis client boleh mengubah POST menjadi GET. |
| 302 | Found | RFC 9110 §15.4.3 | Resource sementara berada di URI lain; secara historis client boleh mengubah POST menjadi GET. |
| 303 | See Other | RFC 9110 §15.4.4 | Arahkan client ke resource lain dengan GET, misalnya hasil setelah POST. |
| 304 | Not Modified | RFC 9110 §15.4.5 | Request bersyarat: representation tidak berubah, client memakai salinan cache. Tanpa body. |
| 305 | Use Proxy | RFC 9110 §15.4.6 | Deprecated karena alasan keamanan konfigurasi proxy dari dalam response. |
| 306 | (Unused) | RFC 9110 §15.4.7 | Pernah dipakai di draft lama; dicadangkan dan tidak dipakai. |
| 307 | Temporary Redirect | RFC 9110 §15.4.8 | Redirect sementara; method dan body tidak boleh diubah. |
| 308 | Permanent Redirect | RFC 9110 §15.4.9 | Redirect permanen; method dan body tidak boleh diubah. |

## Relevansi bagi keamanan

- **Open redirect.** Aplikasi yang membentuk `Location` dari input pengguna tanpa allowlist
  dapat dipakai untuk mengarahkan korban ke situs tiruan. Gunakan ID tujuan yang dipetakan
  di server atau allowlist tujuan.
- **Redirect dalam alur OAuth.** Redirect URI harus dicocokkan secara persis (RFC 9700);
  pencocokan longgar dapat membuat kode otorisasi terkirim ke pihak yang salah.
- **Kredensial saat mengikuti redirect.** Request baru ke tujuan redirect belum tentu
  membawa (atau seharusnya membawa) kredensial yang sama. Untuk API yang dipanggil program,
  pertimbangkan apakah redirect memang diperlukan.
- **Redirect permanen ter-cache.** `301`/`308` yang keliru dapat bertahan lama di cache
  client; uji konfigurasi sebelum dirilis.

## Website dan Android

Browser mengikuti redirect secara otomatis (default `redirect: "follow"` pada `fetch()`).
Di Android, `HttpURLConnection` mengikuti redirect secara default tetapi tidak berpindah
protokol antara HTTPS dan HTTP. Kode aplikasi perlu memutuskan apakah redirect untuk
request API wajar terjadi, dan mencatatnya bila tidak terduga.

## Referensi

- RFC 9110 — HTTP Semantics, §15.4 *Redirection 3xx*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4
- RFC 9700 — OAuth 2.0 Security Best Current Practice: https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml

Terakhir diverifikasi: 2026-12-23.
