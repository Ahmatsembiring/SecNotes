---
description: "Format error standar Problem Details for HTTP APIs (RFC 9457): anggota type, title, status, detail, instance, extension member, about:blank, registry IANA, serta cara memakainya dengan aman di website dan Android."
related:
  - http-reference/status-codes/422-unprocessable-content.md
  - http-reference/status-codes/400-bad-request.md
---

# Standard Error Response: Problem Details (RFC 9457)

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan
> masalah yang diselesaikan format error standar, (2) menyusun response Problem Details
> sesuai RFC 9457, (3) merancang extension member untuk error validasi, dan (4) menerapkan
> batasan keamanan agar error tidak membocorkan informasi internal.

> **Prasyarat:** [Anatomi HTTP response](01-anatomi-http-response.md).

## Masalah: setiap API punya bentuk error sendiri

Tanpa standar, setiap tim menciptakan bentuk error sendiri: `{"error": "..."}`,
`{"message": "...", "code": 12}`, `{"errors": [...]}`. Client — website dan aplikasi
Android — harus menulis kode penanganan berbeda untuk setiap API, dan sering kali
gagal menampilkan pesan yang tepat. Status code saja tidak cukup: `409 Conflict` dapat
berarti "salinan habis" atau "kuota pinjaman penuh", dan client perlu membedakannya.

**RFC 9457 — Problem Details for HTTP APIs** (Juli 2023, menggantikan RFC 7807)
mendefinisikan format JSON (dan XML) yang seragam untuk membawa detail error yang dapat
dibaca mesin.

> **Analogi:** Bayangkan semua loket di kantor pemerintahan memakai **formulir penolakan
> yang sama**: kolom kode jenis masalah, judul singkat, penjelasan, dan nomor berkas.
> Siapa pun yang menerimanya tahu harus membaca kolom mana — tanpa perlu belajar format
> baru di setiap loket.

## Bentuk dasar

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Content-Language: id
Cache-Control: no-store

{
  "type": "https://api.perpustakaan.example/problems/kuota-pinjaman-penuh",
  "title": "Kuota pinjaman sudah penuh",
  "status": 409,
  "detail": "Anda sudah memiliki 5 pinjaman aktif. Kembalikan salah satu buku untuk meminjam lagi.",
  "instance": "/v1/loans/permintaan/01JFX3M8Q2",
  "activeLoans": 5,
  "maxLoans": 5
}
```

## Anggota standar

| Anggota | Tipe | Arti | Panduan |
|---|---|---|---|
| `type` | URI reference | Identitas **jenis** masalah; penentu utama bagi client | Gunakan URI stabil milik Anda. Bila dihilangkan, nilainya dianggap `"about:blank"`. Sebaiknya dapat dibuka dan berisi dokumentasi bagi pengembang. |
| `title` | string | Ringkasan singkat jenis masalah untuk manusia | Sama untuk setiap kemunculan jenis yang sama (boleh dilokalkan). |
| `status` | angka | Status code HTTP yang dihasilkan server asal | Bersifat informatif; harus konsisten dengan status code response sebenarnya. |
| `detail` | string | Penjelasan **kemunculan spesifik** ini untuk manusia | Fokus membantu client memperbaiki masalah, bukan informasi debugging. |
| `instance` | URI reference | Identitas kemunculan spesifik | Dapat berupa ID unik yang membantu korelasi dengan log server. |

Client **harus** membuat keputusan berdasarkan `type` (dan status code), bukan dengan
mencocokkan teks `title` atau `detail`, karena teks dapat berubah atau diterjemahkan.

### `about:blank`

Bila tidak ada informasi tambahan selain status code, gunakan `"type": "about:blank"`.
Dalam kasus ini RFC 9457 menganjurkan `title` sama dengan reason phrase standar status
code tersebut (misalnya `"Not Found"`).

```json
{"type": "about:blank", "title": "Not Found", "status": 404}
```

### Extension member

Anda boleh menambahkan anggota lain yang khusus untuk jenis masalah tertentu, seperti
`activeLoans` dan `maxLoans` di contoh atas. Client yang tidak mengenal extension member
**wajib mengabaikannya**, sehingga penambahan tidak merusak client lama.

## Error validasi dengan banyak masalah

Ketika body request punya beberapa field yang salah, satu response dapat melaporkan
semuanya melalui extension member. RFC 9457 menyarankan, untuk banyak masalah **sejenis**,
memakai satu `type` dengan extension member berisi daftar detailnya:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Cache-Control: no-store

{
  "type": "https://api.perpustakaan.example/problems/validasi-gagal",
  "title": "Data permintaan tidak valid",
  "status": 422,
  "detail": "Dua field tidak memenuhi aturan.",
  "errors": [
    {"pointer": "#/durationDays", "detail": "Harus bilangan bulat antara 1 dan 21."},
    {"pointer": "#/bookId", "detail": "Format ID buku tidak dikenal."}
  ]
}
```

`pointer` di sini memakai sintaks JSON Pointer (RFC 6901) untuk menunjuk lokasi field.
Pilihan antara `400 Bad Request` dan `422 Unprocessable Content` untuk error validasi
dibahas di [perbandingan 400 vs 422](../../http-reference/status-codes/perbandingan-status-code.md).
Yang terpenting: konsisten di seluruh API dan didokumentasikan.

## Media type dan registry

- `application/problem+json` untuk JSON, `application/problem+xml` untuk XML.
- Client dapat menyatakan bahwa ia memahami format ini lewat
  `Accept: application/json, application/problem+json`.
- RFC 9457 membentuk registry IANA **HTTP Problem Types** untuk jenis masalah yang
  dapat dipakai lintas API. Untuk masalah khusus aplikasi Anda, gunakan URI milik sendiri.

## Pertimbangan keamanan

RFC 9457 secara khusus mengingatkan bahwa detail error dapat membocorkan informasi. Desain
yang aman:

- **Jangan menyertakan detail implementasi** — *stack trace*, nama kelas, query SQL, path
  file, nama host internal, versi pustaka.
- **Bedakan audiens.** `detail` untuk pengguna atau pengembang client; informasi debugging
  hanya di log server, dikaitkan melalui `instance` atau correlation ID.
- **Waspadai kebocoran keberadaan data.** Pesan seperti "Email sudah terdaftar" atau
  "Pinjaman L-91 milik anggota lain" mengungkap informasi. Untuk login dan pemulihan akun,
  gunakan pesan generik. Untuk objek milik orang lain, banyak API memilih menjawab `404`
  seolah objek tidak ada.
- **`type` URI tidak boleh memicu akses otomatis.** Client tidak semestinya mengunduh URI
  `type` secara otomatis saat runtime; URI itu adalah identitas, bukan instruksi.
- **Jangan di-cache.** Response error untuk request terautentikasi umumnya diberi
  `Cache-Control: no-store`.

## Penanganan di client

### Website (JavaScript)

```javascript
async function pinjamBuku(bookId) {
  const res = await fetch("https://api.perpustakaan.example/v1/loans", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", Accept: "application/json, application/problem+json" },
    body: JSON.stringify({ bookId, durationDays: 14 }),
  });
  if (res.ok) return res.json();

  const isProblem = res.headers.get("Content-Type")?.startsWith("application/problem+json");
  const problem = isProblem ? await res.json() : { type: "about:blank", status: res.status };
  switch (problem.type) {
    case "https://api.perpustakaan.example/problems/kuota-pinjaman-penuh":
      tampilkanPesan("Kuota pinjaman penuh. Kembalikan salah satu buku terlebih dahulu.");
      break;
    default:
      tampilkanPesan("Permintaan tidak dapat diproses. Silakan coba lagi.");
  }
}
```

### Aplikasi Android (Kotlin)

```kotlin
// Model untuk problem details; anggota yang tidak dikenal diabaikan oleh parser
data class Problem(
    val type: String = "about:blank",
    val title: String? = null,
    val status: Int? = null,
    val detail: String? = null,
    val instance: String? = null,
)

fun pesanUntukPengguna(problem: Problem): String = when (problem.type) {
    "https://api.perpustakaan.example/problems/kuota-pinjaman-penuh" ->
        "Kuota pinjaman penuh. Kembalikan salah satu buku terlebih dahulu."
    else -> "Permintaan tidak dapat diproses. Silakan coba lagi."
}
```

Pada kedua client, pesan yang ditampilkan kepada pengguna dipilih berdasarkan `type`, dan
nilai `instance` dapat ditampilkan sebagai "kode referensi" untuk menghubungi dukungan.

## Kesalahan pemahaman umum

- **"Problem Details menggantikan status code."** Tidak; status code tetap wajib benar.
  `status` di body hanya informatif.
- **"`detail` boleh berisi apa saja untuk memudahkan debugging."** Detail debugging
  berbahaya bila sampai ke client; tempatnya di log.
- **"Client sebaiknya mencocokkan teks `title`."** Gunakan `type`; teks dapat berubah dan
  diterjemahkan.
- **"RFC 7807 masih berlaku."** RFC 7807 sudah digantikan RFC 9457; formatnya kompatibel,
  tetapi rujukan terbaru adalah RFC 9457.

## Poin kunci

> **Poin kunci:** RFC 9457 menyeragamkan error API dengan anggota `type`, `title`,
> `status`, `detail`, dan `instance`, serta media type `application/problem+json`. Client
> memutuskan berdasarkan `type`. Extension member memungkinkan detail tambahan seperti
> daftar error validasi. Error harus membantu client tanpa membocorkan detail internal
> atau keberadaan data milik orang lain.

## Pertanyaan evaluasi

1. Mengapa client sebaiknya memutuskan berdasarkan `type` dan bukan `title`?
2. Susun Problem Details untuk kondisi: anggota mencoba memperpanjang pinjaman yang sudah
   diperpanjang dua kali (batas maksimum).
3. Apa arti `"type": "about:blank"` dan kapan dipakai?
4. Sebutkan tiga informasi yang tidak boleh muncul di `detail`, dan di mana informasi itu
   seharusnya disimpan.
5. Bagaimana `instance` membantu tim dukungan tanpa meminta pengguna mengirim data sensitif?

## Referensi

- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- IANA HTTP Problem Types registry: https://www.iana.org/assignments/http-problem-types/http-problem-types.xhtml
- RFC 6901 — JSON Pointer: https://www.rfc-editor.org/rfc/rfc6901.html
- OWASP Error Handling Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- OWASP ASVS 5.0.0 — V16 Security Logging and Error Handling: https://github.com/OWASP/ASVS

Terakhir diverifikasi: 2026-12-23.
