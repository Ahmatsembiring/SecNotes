---
description: "API3:2023 — Broken Object Property Level Authorization (BOPLA): gabungan Excessive Data Exposure dan Mass Assignment, matriks otorisasi per properti, DTO input dan output, validasi skema, studi kasus fiktif Perpustakaan Nusantara, desain HTTP dan error, logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A01-broken-access-control.md
  - owasp-mobile-top10/M03-insecure-authentication-authorization.md
  - http-reference/status-codes/422-unprocessable-content.md
  - http-reference/content-types/content-type.md
---

# API3:2023 — Broken Object Property Level Authorization

Misalkan otorisasi objek Anda sudah benar: anggota M-77 hanya dapat melihat dan mengubah profilnya
sendiri. Masih ada satu pertanyaan yang tersisa: **bagian mana** dari profil itu yang boleh ia lihat, dan
bagian mana yang boleh ia ubah? Anggota boleh mengganti nama tampilan, tetapi tidak boleh menghapus
dendanya sendiri. Broken Object Property Level Authorization (BOPLA) membahas otorisasi pada tingkat
**properti** objek.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan dua wajah BOPLA,
> yaitu paparan properti berlebih dan perubahan properti yang tidak diizinkan, (2) menyusun matriks
> otorisasi per properti, (3) merancang DTO input dan output untuk setiap peran dan operasi,
> (4) memilih respons yang tepat bila request memuat properti yang tidak diizinkan, serta
> (5) menyusun kontrol pencegahan, mitigasi, dan logging untuk BOPLA.

> **Prasyarat:** [API1:2023 — Broken Object Level Authorization](API1-broken-object-level-authorization.md),
> [Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md), dan
> [Parameter, body, dan content negotiation](../03-http-request/03-parameter-body-dan-content-negotiation.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak memuat
> request yang dirancang untuk mengubah properti terlarang pada sistem nyata, maupun cara mencari
> properti tersembunyi.

## 1. Definisi

OWASP merumuskan pemeriksaannya sebagai berikut: ketika pengguna diizinkan mengakses objek melalui
endpoint API, penting untuk *"validate that the user has access to the specific object properties they
are trying to access"*.

> **Definisi:** Broken Object Property Level Authorization (BOPLA) adalah kondisi ketika API tidak
> memeriksa hak subjek atas **properti tertentu** dari objek. Akibatnya, properti sensitif dapat
> **terbaca** (dahulu disebut *Excessive Data Exposure*) atau **diubah, ditambah, maupun dihapus**
> (dahulu disebut *Mass Assignment*) oleh subjek yang tidak berhak.

Edisi 2023 menggabungkan dua kategori edisi 2019, yaitu API3:2019 Excessive Data Exposure dan API6:2019
Mass Assignment. Alasannya, keduanya memiliki akar masalah yang sama: kegagalan validasi otorisasi pada
tingkat properti objek.

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Common |
| Weakness Detectability | Easy |
| Technical Impact | Moderate |
| Business Impact | Business Specific |

CWE yang dirujuk OWASP: **CWE-213** (Exposure of Sensitive Information Due to Incompatible Policies) dan
**CWE-915** (Improperly Controlled Modification of Dynamically-Determined Object Attributes).

## 2. Konsep dasar

### Dua arah aliran data

| Arah | Pertanyaan | Bila gagal | Nama lama |
|---|---|---|---|
| Server → client (response) | Properti mana yang boleh dilihat subjek ini? | Properti sensitif ikut terkirim | Excessive Data Exposure |
| Client → server (request) | Properti mana yang boleh diubah subjek ini, lewat operasi ini? | Properti sensitif ikut berubah | Mass Assignment |

### Matriks otorisasi per properti

Cara paling jelas untuk merancang otorisasi properti adalah menuliskannya sebagai matriks. Berikut
matriks objek `Member` di Perpustakaan Nusantara:

| Properti | Anggota (diri sendiri): baca | Anggota: ubah | Pustakawan cabang: baca | Pustakawan: ubah | Tampilan publik (ulasan) |
|---|---|---|---|---|---|
| `id` | ya | tidak | ya | tidak | tidak |
| `displayName` | ya | ya | ya | tidak | ya |
| `email` | ya | ya, dengan verifikasi | ya | tidak | tidak |
| `phone` | ya | ya, dengan verifikasi | ya | tidak | tidak |
| `homeBranch` | ya | ya | ya | ya | tidak |
| `membershipTier` | ya | tidak (hanya lewat pembayaran) | ya | tidak | tidak |
| `fineBalance` | ya | tidak | ya | tidak (hanya lewat fitur denda) | tidak |
| `isBlocked` | ya | tidak | ya | ya, lewat fitur blokir beralasan | tidak |
| `internalNotes` | tidak | tidak | ya | ya | tidak |
| `passwordHash` | tidak | tidak | tidak | tidak | tidak |

Perhatikan bahwa beberapa properti **tidak pernah** boleh diubah melalui endpoint profil umum, bahkan
oleh pustakawan. Properti tersebut hanya berubah melalui alur bisnis khusus yang memiliki aturan dan
jejak auditnya sendiri.

### Istilah dari framework

Mass Assignment Cheat Sheet mencatat bahwa satu masalah yang sama dikenal dengan beberapa nama, sesuai
framework-nya:

| Nama | Framework yang memakai istilah ini |
|---|---|
| Mass Assignment | Ruby on Rails, NodeJS |
| Autobinding | Spring MVC, ASP NET MVC |
| Object injection | PHP |

## 3. Mengapa risiko tersebut dapat terjadi

1. **Serialisasi generik.** Objek domain atau entitas ORM dikembalikan apa adanya, misalnya melalui
   `to_json()`. Setiap kolom baru di basis data otomatis ikut terkirim.
2. **Mengandalkan client untuk menyaring.** API mengirim objek lengkap dengan anggapan "aplikasi hanya
   menampilkan nama". Padahal response dapat dibaca utuh tanpa melalui aplikasi.
3. **Binding otomatis.** Framework mengisi properti objek dari body request secara otomatis. Fitur ini
   praktis, tetapi juga mengisi properti yang tidak pernah dimaksudkan untuk diubah client.
4. **Satu representasi untuk semua peran.** Anggota, pustakawan, dan publik menerima bentuk objek yang
   sama, lalu disaring di UI.
5. **GraphQL tanpa otorisasi per field.** Skema mengekspos field sensitif, dan resolver tidak memeriksa
   siapa yang memintanya. Salah satu skenario OWASP untuk kategori ini memakai GraphQL.
6. **Pola "ambil lengkap, ubah, kirim lengkap".** Client mengambil objek penuh lalu mengirim kembali
   seluruhnya dengan `PUT`, sehingga server terbiasa menerima properti yang seharusnya tidak dikirim.

## 4. Akar permasalahan

Akar masalahnya adalah **tidak adanya kontrak eksplisit per peran dan per operasi** tentang properti yang
boleh mengalir ke luar dan masuk ke dalam. Akibatnya, representasi API menempel langsung pada model
domain. Setiap perubahan model, seperti kolom baru atau relasi baru, langsung berubah menjadi perubahan
API tanpa keputusan keamanan.

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| Kolom baru langsung muncul di response | Response = entitas | DTO output per peran, divalidasi terhadap skema |
| Properti sensitif berubah lewat endpoint profil | Request langsung di-*bind* ke entitas | DTO input dengan *allow-list* properti |
| UI menyembunyikan properti | Penyaringan di client | Penyaringan di server sebelum serialisasi |
| Satu skema untuk semua peran | Matriks properti tidak pernah ditulis | Matriks properti menjadi bagian dari desain |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Lapisan DTO input dan validator | Hanya menerima properti yang boleh diubah oleh peran itu, lewat operasi itu |
| Lapisan DTO output dan *mapper* | Hanya mengeluarkan properti yang boleh dilihat oleh peran itu |
| Validasi skema response | Lapisan tambahan yang menolak response bila memuat properti di luar skema |
| Resolver GraphQL | Otorisasi per field |
| Spesifikasi API (OpenAPI) | Kontrak tertulis per operasi; perubahan skema ditinjau |
| Client | Mengirim hanya properti yang diubah, tidak menyimpan properti yang tidak dibutuhkan |

```mermaid
flowchart LR
  REQ["Body request JSON"] --> IN["DTO input<br/>(allow-list per peran dan operasi)"]
  IN -->|"properti tak dikenal"| REJ["Tolak: 400 atau 422"]
  IN -->|"lolos"| DOM["Ubah objek domain<br/>hanya pada properti yang diizinkan"]
  DOM --> OUT["DTO output<br/>(per peran)"]
  OUT --> VAL{"Sesuai skema<br/>response?"}
  VAL -- "ya" --> RES["Response ke client"]
  VAL -- "tidak" --> ERR["Gagal aman: 500 generik<br/>+ peringatan internal"]
```

## 6. Analogi sederhana

> **Analogi:** Di kantor kependudukan, warga mengisi formulir perubahan data. Formulir itu memiliki kolom
> "Diisi oleh petugas" untuk nomor register dan status verifikasi. Petugas yang baik hanya memproses
> kolom yang memang boleh diisi warga, seperti alamat dan nomor telepon. Isian di kolom petugas diabaikan
> atau formulirnya dikembalikan. Inilah sisi tulis BOPLA. Untuk sisi baca: ketika warga meminta surat
> keterangan domisili, petugas tidak memberikan fotokopi seluruh berkas, termasuk catatan internal
> kantor. Warga cukup menerima dokumen yang memang menjadi haknya.

## 7. Studi kasus konseptual fiktif

**Konteks.** Tim Perpustakaan Nusantara meninjau perubahan kontrak OpenAPI sebelum merilis fitur ulasan
buku. Peninjauan ini menemukan dua masalah.

**Temuan A — paparan properti.** Endpoint `GET /v1/books/{bookId}/reviews` mengembalikan setiap ulasan
dengan field `reviewer` bertipe `Member` lengkap, termasuk `email`, `phone`, `homeBranch`, dan
`fineBalance`. Aplikasi Android hanya menampilkan `displayName`, sehingga tidak ada yang menyadarinya
selama pengujian fungsional. Masalah ini terlihat pada *diff* skema OpenAPI: skema response merujuk
`Member`, bukan skema tampilan publik.

**Temuan B — perubahan properti.** Handler `PATCH /v1/members/me` menyalin seluruh body request ke
entitas:

```ts
// SEBELUM (bermasalah): seluruh properti dari body disalin ke entitas
async function updateMyProfile(req: AuthenticatedRequest): Promise<Response> {
  const member = await db.members.findById(req.subject.memberId);
  Object.assign(member, req.body);
  await db.members.save(member);
  return json(200, member); // juga mengembalikan entitas utuh
}
```

Karena seluruh body disalin ke entitas, properti seperti `membershipTier`, `fineBalance`, atau
`isBlocked` dapat ikut berubah. Padahal menurut matriks, properti-properti itu tidak boleh diubah
anggota.

**Perbaikan.** Tim memisahkan DTO input dan output, lalu menolak properti di luar daftar:

```ts
// DTO input: hanya properti yang boleh diubah anggota lewat endpoint ini
const UpdateMyProfile = z.strictObject({
  displayName: z.string().min(1).max(60).optional(),
  phone: z.string().regex(/^\+62\d{8,13}$/).optional(),
  homeBranch: z.enum(["BDG", "JKT", "SBY"]).optional(),
}); // properti lain di body → validasi gagal

// DTO output per peran
const toSelfView = (m: Member) => ({
  id: m.id, displayName: m.displayName, email: m.email, phone: m.phone,
  homeBranch: m.homeBranch, membershipTier: m.membershipTier, fineBalance: m.fineBalance,
});
const toPublicReviewer = (m: Member) => ({ displayName: m.displayName });

async function updateMyProfile(req: AuthenticatedRequest): Promise<Response> {
  const parsed = UpdateMyProfile.safeParse(req.body);
  if (!parsed.success) return problem(422, "properti-tidak-diizinkan", parsed.error);
  const member = await db.members.findById(req.subject.memberId);
  await db.members.update(member.id, parsed.data); // hanya properti yang lolos validasi
  return json(200, toSelfView({ ...member, ...parsed.data }));
}
```

Perubahan `phone` juga dipisahkan ke alur verifikasi tersendiri (kode dikirim ke nomor baru) sebelum
benar-benar disimpan. Ini mengikuti matriks: "ya, dengan verifikasi".

| No. | Keputusan | Alasan |
|---|---|---|
| 1 | Skema `PublicReviewer` berisi `displayName` saja | Minimisasi data sesuai kebutuhan fitur |
| 2 | DTO input ketat untuk `PATCH /v1/members/me` | *Allow-list* lebih aman daripada *block-list* |
| 3 | Validasi skema response di lingkungan uji dan produksi | Lapisan tambahan bila *mapper* keliru |
| 4 | *Diff* skema OpenAPI menjadi bagian review pull request | Perubahan properti terlihat sebelum rilis |

## 8. Dampak terhadap kerahasiaan data

Properti sensitif yang terkirim dapat dibaca siapa pun yang menerima response: data kontak, lokasi,
status keuangan, atau catatan internal. Salah satu skenario OWASP menggambarkan fitur "laporkan pengguna"
yang mengembalikan nama lengkap dan lokasi terakhir pengguna yang dilaporkan. Karena kebocoran terjadi
lewat endpoint yang sah dan berfungsi normal, masalah ini sering berlangsung lama tanpa terdeteksi.

## 9. Dampak terhadap integritas data

Perubahan properti yang tidak diizinkan dapat mengubah harga, saldo, status keanggotaan, peran, atau
penanda moderasi. Skenario OWASP mencakup penambahan properti harga pada alur persetujuan pemesanan dan
pengubahan penanda blokir pada konten video. Dampaknya sering bersifat finansial dan merusak kepercayaan
terhadap data.

## 10. Dampak terhadap ketersediaan layanan

Dampak langsungnya terhadap ketersediaan umumnya kecil. Namun ada dua irisan yang perlu diperhatikan:

- Response yang membawa seluruh properti beserta relasi bersarang memperbesar ukuran payload dan beban
  serialisasi. Ini beririsan dengan [API4:2023](API4-unrestricted-resource-consumption.md).
- Perubahan properti status, misalnya penanda aktif atau cabang buku, dapat membuat objek "hilang" dari
  pandangan pengguna lain.

## 11. Tanggung jawab backend

- Tuliskan **matriks otorisasi per properti** untuk setiap objek penting, lalu turunkan DTO darinya.
- Buat **DTO input per operasi dan per peran** dengan *allow-list*. Mass Assignment Cheat Sheet
  menganjurkan *"dedicated input objects, such as Data Transfer Objects (DTOs), containing only fields the
  caller may edit"*.
- **Jangan mengandalkan *block-list* saja.** Menurut cheat sheet yang sama, dengan *block-list* *"a new or
  overlooked sensitive field remains bindable"*.
- **Jangan mengembalikan entitas langsung.** OWASP menyarankan menghindari metode generik seperti
  `to_json()` dan `to_string()`.
- **Validasi skema response** sebagai lapisan tambahan.
- **Otorisasi per field** pada GraphQL, terutama untuk field sensitif.
- Ingat bahwa DTO **tidak menggantikan** otorisasi objek dan operasi. Cheat sheet menegaskan DTO *"do not
  replace authorization for the requested object and operation"*.

## 12. Tanggung jawab frontend

- Jangan mengandalkan UI untuk menyembunyikan properti. Bila properti tidak boleh dilihat pengguna,
  properti itu tidak boleh ada di response.
- Kirim hanya properti yang benar-benar diubah pengguna (`PATCH` minimal), bukan seluruh objek hasil
  `GET`.
- Jangan menyimpan properti sensitif di state global atau `localStorage` bila tidak diperlukan.
- Laporkan kepada tim backend bila response memuat data yang tidak dipakai UI. Hal itu sering menjadi
  tanda awal BOPLA.

## 13. Tanggung jawab Android client

- Model request di aplikasi (mis. *data class* Kotlin) sebaiknya hanya memuat properti yang memang dapat
  diubah dari layar tersebut:

```kotlin
// Model request hanya untuk properti yang dapat diubah di layar Profil
@Serializable
data class UpdateProfileRequest(
    val displayName: String? = null,
    val homeBranch: String? = null,
)
```

- Hindari pola "ambil objek lengkap → ubah satu field → kirim objek lengkap". Pola ini mengirim kembali
  properti yang tidak seharusnya dikirim dan menyulitkan server mendeteksi anomali.
- Jangan menyimpan properti sensitif dari response ke Room, *SharedPreferences*, atau log bila tidak
  dibutuhkan untuk fitur. Hal ini sejalan dengan prinsip penyimpanan data di
  [M09:2024](../../owasp-mobile-top10/M09-insecure-data-storage.md).
- Ingat bahwa aplikasi bukan batas keamanan. Response yang diterima aplikasi dapat dibaca utuh di luar
  aplikasi.

## 14. Desain komunikasi HTTP yang aman

| Prinsip | Wujud |
|---|---|
| Representasi per peran | `GET /v1/members/me` (tampilan diri), `GET /v1/branches/BDG/members/{id}` (tampilan pustakawan), ulasan memakai tampilan publik |
| Operasi tulis yang sempit | `PATCH /v1/members/me` hanya untuk properti profil; perubahan denda, tier, dan blokir lewat endpoint alur bisnis masing-masing |
| Semantik `PATCH` yang jelas | Misalnya JSON Merge Patch (RFC 7396, media type `application/merge-patch+json`), dengan daftar properti yang boleh diubah terdokumentasi |
| Validasi tipe konten | Tolak tipe konten yang tidak diharapkan; REST Security Cheat Sheet: *"A REST request or response body should match the intended content type in the header."* |
| Minimisasi data | OWASP: *"Keep returned data structures to the bare minimum"* sesuai kebutuhan fungsional endpoint |

Contoh statis response ulasan setelah perbaikan:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=300

{"bookId": "B-1024", "reviews": [{"id": "RV-301", "reviewer": {"displayName": "Pembaca Bandung"}, "rating": 5, "text": "Sangat informatif."}]}
```

## 15. Penanganan error yang sesuai

Bila body request memuat properti di luar *allow-list*, ada dua pilihan desain:

| Pilihan | Kelebihan | Kekurangan |
|---|---|---|
| Menolak request (`400` atau `422`) | Tegas, mudah dideteksi dan dicatat; client tahu ada yang salah | Client lama yang mengirim properti tambahan perlu diperbaiki |
| Mengabaikan properti tak dikenal | Toleran terhadap perubahan client | Upaya mengubah properti terlarang tidak terlihat; kesalahan client tersembunyi |

Untuk endpoint yang menyentuh data sensitif, menolak umumnya lebih baik. Pilih satu status secara
konsisten. Perpustakaan Nusantara memilih `422 Unprocessable Content`, karena JSON-nya valid tetapi
isinya tidak dapat diproses:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/properti-tidak-diizinkan", "title": "Properti tidak dapat diubah", "status": 422, "detail": "Permintaan memuat properti yang tidak dapat diubah melalui endpoint ini.", "invalidProperties": ["membershipTier"]}
```

Menyebutkan nama properti yang dikirim client sendiri tidak membocorkan hal baru. Namun jangan pernah
menampilkan daftar **seluruh** properti internal yang tersedia.

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan BOPLA. Respons `200` atas request
> yang memuat properti tambahan tidak membuktikan properti itu tersimpan, karena server mungkin
> mengabaikannya. Respons `422` juga tidak membuktikan endpoint lain aman. Yang menentukan adalah apa yang
> benar-benar terjadi pada data dan apa yang benar-benar dikirim dalam response.

## 16. Header yang relevan apabila memang berlaku

**Tidak ada header yang mencegah BOPLA**, karena masalahnya ada pada logika pemetaan properti. Header
yang berperan di sekitarnya:

| Header | Peran | Berlaku untuk |
|---|---|---|
| `Content-Type` (request) | Server memvalidasi bahwa body sesuai tipe yang diharapkan; tolak tipe lain dengan `415` | Semua client |
| `Content-Type` (response) | Menyatakan format response secara eksplisit | Semua client |
| `Cache-Control` | Response yang memuat properti pribadi diberi `no-store` atau `private` | Semua client dan perantara cache |

Lihat [Content-Type](../../http-reference/content-types/content-type.md) dan
[422 Unprocessable Content](../../http-reference/status-codes/422-unprocessable-content.md).

## 17. Logging dan monitoring defensif

- Catat penolakan properti sebagai event validasi input. Logging Cheat Sheet mencontohkan format
  `input_validation_fail[:field,userid]`.

```json
{
  "datetime": "2026-12-24T11:20:45+07:00",
  "appid": "perpustakaan.api.anggota",
  "event": "input_validation_fail:membershipTier,M-77",
  "level": "WARN",
  "description": "PATCH /v1/members/me memuat properti di luar allow-list",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/members/me",
  "request_method": "PATCH"
}
```

- **Jangan mencatat body request atau response utuh** yang memuat data pribadi. Catat nama properti,
  bukan nilainya.
- **Pantau kegagalan validasi skema response** di produksi sebagai sinyal *mapper* yang keliru. Ini
  kesalahan desain yang harus segera diperbaiki, bukan sekadar *warning*.
- **Pantau perubahan pada properti sensitif** (`membershipTier`, `fineBalance`, `isBlocked`) yang terjadi
  di luar alur bisnis resminya.

## 18. Pencegahan

Rekomendasi OWASP untuk API3:2023, ditulis ulang:

1. Saat mengekspos objek, **pastikan pengguna berhak atas setiap properti** yang dikirim.
2. **Hindari metode serialisasi generik** seperti `to_json()` dan `to_string()`. Pilih properti secara
   eksplisit.
3. **Hindari fungsi yang otomatis mengikat input client** ke variabel kode, objek internal, atau properti
   objek.
4. **Izinkan perubahan hanya pada properti yang memang boleh diubah client.**
5. **Terapkan validasi response berbasis skema** sebagai lapisan keamanan tambahan.
6. **Kembalikan struktur data seminimal mungkin** sesuai kebutuhan bisnis dan fungsional endpoint.

Ditambah praktik dari Mass Assignment Cheat Sheet: DTO, *allow-list* eksplisit, dan tidak menjadikan
*block-list* satu-satunya perlindungan.

## 19. Mitigasi

- **Validasi skema response di produksi** sebagai jaring pengaman, dengan perilaku gagal aman.
- **Uji kontrak otomatis** yang membandingkan response nyata dengan skema per peran di CI.
- **Klasifikasi data** sehingga properti sensitif ditandai di model, dan *linter* atau uji menolak
  properti bertanda sensitif pada skema publik.
- **Jejak audit perubahan properti sensitif**, lengkap dengan nilai sebelum dan sesudah di sistem audit
  yang terlindungi, agar perubahan yang tidak sah dapat dipulihkan.
- **Respons insiden**: identifikasi response yang telah terkirim berdasarkan log akses, lalu putar ulang
  perubahan properti yang tidak sah.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Aplikasi tidak menampilkan field itu, jadi aman." | Response dapat dibaca utuh di luar aplikasi. |
| "Otorisasi objek sudah benar, jadi properti otomatis aman." | Otorisasi objek dan properti adalah dua tingkat berbeda. |
| "*Block-list* field sensitif sudah cukup." | Field baru yang terlupa tetap dapat di-*bind*. Gunakan *allow-list*. |
| "DTO menggantikan otorisasi." | DTO mengatur properti; otorisasi objek dan operasi tetap wajib. |
| "Mengabaikan properti tak dikenal selalu lebih aman." | Pengabaian menyembunyikan upaya perubahan. Untuk data sensitif, penolakan yang tercatat lebih informatif. |

## 21. Ringkasan

BOPLA adalah kegagalan otorisasi pada tingkat properti: properti sensitif terbaca atau terubah. Akar
masalahnya adalah representasi API yang menempel pada model domain tanpa kontrak per peran dan operasi.
Penyelesaiannya adalah matriks properti, DTO input dan output, *allow-list*, validasi skema response, dan
minimisasi data.

> **Poin kunci:**
> - BOPLA menggabungkan Excessive Data Exposure (baca) dan Mass Assignment (tulis) karena akar masalahnya
>   sama.
> - Tulis matriks otorisasi per properti, lalu turunkan DTO input dan output darinya.
> - Gunakan *allow-list*; *block-list* saja tidak cukup.
> - Jangan pernah mengandalkan UI untuk menyembunyikan properti.
> - Validasi skema response dan *diff* kontrak OpenAPI adalah lapisan tambahan yang murah dan efektif.

## 22. Pertanyaan evaluasi

1. Jelaskan mengapa OWASP menggabungkan Excessive Data Exposure dan Mass Assignment dalam satu kategori.
2. Susun matriks otorisasi per properti untuk objek `Loan` (pinjaman) dengan peran anggota, pustakawan
   cabang, dan sistem penagihan denda.
3. Mengapa *allow-list* lebih aman daripada *block-list* untuk DTO input? Berikan skenario ketika
   *block-list* gagal.
4. Bandingkan pilihan "menolak" dan "mengabaikan" properti tak dikenal untuk endpoint perubahan profil.
   Mana yang Anda pilih untuk DompetKu, dan mengapa?
5. Bagaimana *diff* skema OpenAPI dapat mendeteksi Temuan A pada studi kasus sebelum rilis?
6. Mengapa pola "ambil lengkap, ubah, kirim lengkap" di aplikasi Android memperbesar risiko BOPLA?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API3:2023 Broken Object Property Level Authorization: https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/
- OWASP API Security Top 10 2019 — API3:2019 Excessive Data Exposure: https://owasp.org/API-Security/editions/2019/en/0xa3-excessive-data-exposure/
- OWASP API Security Top 10 2019 — API6:2019 Mass Assignment: https://owasp.org/API-Security/editions/2019/en/0xa6-mass-assignment/
- OWASP Mass Assignment Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- CWE-213: Exposure of Sensitive Information Due to Incompatible Policies: https://cwe.mitre.org/data/definitions/213.html
- CWE-915: Improperly Controlled Modification of Dynamically-Determined Object Attributes: https://cwe.mitre.org/data/definitions/915.html
- RFC 7396 — JSON Merge Patch: https://www.rfc-editor.org/rfc/rfc7396.html
- RFC 9110 §15.5.21 — 422 Unprocessable Content: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.21
- OWASP ASVS 5.0.0 — V8 Authorization: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en

Terakhir diverifikasi: 2026-12-24.
