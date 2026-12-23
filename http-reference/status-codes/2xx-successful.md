---
statusClass: "2xx"
description: "Ikhtisar kelas 2xx Successful: arti 'berhasil' dalam HTTP, perbedaan antarkode sukses, dan daftar kode 2xx di registry IANA."
---

# 2xx — Successful

Kelas **2xx** menyatakan bahwa request **berhasil diterima, dipahami, dan diproses** menurut
server. Kode yang berbeda memberi tahu client **bentuk keberhasilannya**: ada data yang
dikembalikan, resource baru dibuat, pekerjaan diterima untuk diproses nanti, atau sukses
tanpa konten.

## Memilih kode sukses yang tepat

| Pertanyaan | Kode |
|---|---|
| Ada representation yang dikirim kembali? | `200 OK` |
| Resource baru dibuat dan dapat dirujuk? | `201 Created` + `Location` |
| Pekerjaan diterima tetapi belum selesai? | `202 Accepted` |
| Berhasil, tidak ada yang perlu dikirim? | `204 No Content` |
| Hanya sebagian representation (sesuai `Range`)? | `206 Partial Content` |

## Daftar kode di registry

| Kode | Nama | Spesifikasi | Ringkasan |
|---|---|---|---|
| 200 | OK | RFC 9110 §15.3.1 | Request berhasil; isi response bergantung pada method. |
| 201 | Created | RFC 9110 §15.3.2 | Satu atau lebih resource baru dibuat; resource utama umumnya ditunjuk `Location`. |
| 202 | Accepted | RFC 9110 §15.3.3 | Request diterima untuk diproses, tetapi pemrosesan belum selesai dan hasilnya belum pasti. |
| 203 | Non-Authoritative Information | RFC 9110 §15.3.4 | Response sukses yang telah dimodifikasi oleh proxy yang melakukan transformasi. |
| 204 | No Content | RFC 9110 §15.3.5 | Berhasil dan tidak ada content tambahan untuk dikirim. |
| 205 | Reset Content | RFC 9110 §15.3.6 | Berhasil; client diminta mengatur ulang tampilan dokumen (misalnya mengosongkan form). |
| 206 | Partial Content | RFC 9110 §15.3.7 | Server mengirim sebagian representation sesuai request `Range`. |
| 207 | Multi-Status | RFC 4918 | WebDAV: satu response berisi status untuk banyak operasi atau resource. |
| 208 | Already Reported | RFC 5842 | WebDAV: anggota binding sudah dilaporkan sebelumnya dalam response yang sama. |
| 226 | IM Used | RFC 3229 | Server memenuhi request dengan *instance manipulation* (misalnya delta encoding). |

## Relevansi bagi keamanan

**"Berhasil" menurut server tidak sama dengan "benar" menurut aturan keamanan.** Beberapa
pola yang perlu diwaspadai:

- **Kebocoran data dengan `200`.** API yang lupa memeriksa kepemilikan objek akan dengan
  senang hati mengembalikan `200 OK` berisi data milik orang lain (API1). Status sukses
  tidak dapat membedakan kasus ini dari kasus yang sah.
- **Data berlebih dengan `200`.** Response sukses dapat berisi properti yang seharusnya
  tidak dikirim (API3).
- **Error di dalam `200`.** Beberapa gaya API (misalnya banyak implementasi GraphQL)
  mengembalikan `200` dengan array `errors`. Pemantauan yang hanya menghitung status code
  akan melewatkan error tersebut.
- **`202` bukan jaminan.** Pekerjaan yang diterima masih dapat gagal atau ditolak saat
  diproses; client tidak boleh menganggapnya selesai.

## Referensi

- RFC 9110 — HTTP Semantics, §15.3 *Successful 2xx*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3
- RFC 4918 — HTTP Extensions for WebDAV: https://www.rfc-editor.org/rfc/rfc4918.html
- RFC 5842 — Binding Extensions to WebDAV: https://www.rfc-editor.org/rfc/rfc5842.html
- RFC 3229 — Delta encoding in HTTP: https://www.rfc-editor.org/rfc/rfc3229.html
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml

Terakhir diverifikasi: 2026-12-23.
