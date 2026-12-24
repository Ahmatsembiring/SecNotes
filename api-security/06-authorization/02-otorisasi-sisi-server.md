---
description: "Mengapa otorisasi wajib ditegakkan di server, di lapisan mana pemeriksaan dilakukan (gateway, handler, data, response), pola implementasi defensif (kebijakan terpusat, query scoping, DTO, multi-tenant, fail closed), pilihan 403 vs 404, serta pencatatan dan pengujian otomatis logika otorisasi."
related:
  - owasp-top10/A01-broken-access-control.md
  - owasp-mobile-top10/M03-insecure-authentication-authorization.md
  - http-reference/status-codes/404-not-found.md
---

# Otorisasi Sisi Server

Aplikasi Android resmi Perpustakaan Nusantara hanya menampilkan pinjaman milik pengguna yang login.
Namun API tidak berbicara dengan "aplikasi resmi" — API berbicara dengan **siapa pun yang mampu
mengirim request HTTP**. Artikel ini membahas bagaimana memastikan setiap request diputuskan dengan
benar di tempat yang tepat.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan mengapa
> otorisasi di client tidak memberi perlindungan, (2) menempatkan pemeriksaan otorisasi di lapisan yang
> tepat, (3) menerapkan pola implementasi defensif untuk otorisasi tingkat fungsi, objek, dan properti,
> (4) memilih antara `403` dan `404` secara sadar, serta (5) merancang pencatatan dan pengujian otomatis
> untuk logika otorisasi.

> **Prasyarat:** [Model otorisasi: RBAC dan ABAC](01-model-otorisasi-rbac-abac.md) dan
> [Anatomi HTTP request](../03-http-request/01-anatomi-http-request.md).

## Mengapa harus di server

```mermaid
flowchart LR
  A1["Aplikasi Android resmi<br/>(menu disembunyikan)"] --> API["API Perpustakaan"]
  A2["Aplikasi yang dimodifikasi"] --> API
  A3["HTTP client apa pun<br/>(skrip, alat baris perintah)"] --> API
  W["Website"] --> API
  API --> Z{"Pemeriksaan otorisasi<br/>di server"}
  Z -->|izinkan| OK["Data yang berhak"]
  Z -->|tolak| NO["403 / 404"]
```

Semua jalur masuk berakhir di titik yang sama. Hanya pemeriksaan **di server** yang berlaku untuk
semua jalur. Menyembunyikan tombol, menonaktifkan menu, atau menyimpan flag `isAdmin` di aplikasi
hanya memperbaiki pengalaman pengguna — tidak satu pun yang mencegah request dikirim langsung.

> **Analogi:** Satpam yang hanya berjaga di pintu depan gedung, sementara pintu samping, jendela, dan
> lift barang tidak dijaga. Pemeriksaan di client adalah satpam pintu depan: berguna untuk mengarahkan
> tamu, tetapi tidak melindungi isi gedung.

## Di lapisan mana pemeriksaan dilakukan?

| Lapisan | Yang wajar diperiksa | Yang **tidak** dapat diperiksanya dengan baik |
|---|---|---|
| API gateway | Token valid, scope kasar, laju request, ukuran body | Kepemilikan objek — gateway tidak mengenal data |
| Middleware / router | Otorisasi tingkat fungsi: peran dan izin per endpoint | Atribut objek yang belum dimuat |
| Handler / lapisan layanan | Otorisasi tingkat objek dan aturan bisnis | — (lapisan utama keputusan) |
| Lapisan data | *Query scoping*: setiap query dibatasi subjek atau tenant | Aturan yang membutuhkan konteks request |
| Pembentukan response | Otorisasi tingkat properti: field yang boleh dilihat peran ini | — |

OWASP Authorization Cheat Sheet meminta agar pemeriksaan dilakukan **di lokasi yang tepat**.
Gateway membantu menyaring request yang jelas tidak sah, tetapi keputusan "bolehkah `M-77` membaca
`L-2041`?" hanya dapat diambil oleh komponen yang mengenal pemilik `L-2041`.

## Pola implementasi defensif

### 1. Kebijakan terpusat, deny by default

Setiap endpoint harus menyatakan izinnya; endpoint tanpa deklarasi ditolak.

```ts
// Konseptual: setiap route WAJIB menyatakan izin; router menolak route tanpa izin.
const routes = [
  { method: "GET",  path: "/v1/books",                permission: "katalog:baca" },
  { method: "GET",  path: "/v1/loans/:loanId",        permission: "pinjaman:baca" },
  { method: "POST", path: "/v1/loans/:loanId/renew",  permission: "pinjaman:perpanjang" },
  { method: "GET",  path: "/v1/reports/branch",       permission: "laporan:cabang" },
];

function authorizeRoute(subject: Subject, permission: string | undefined): boolean {
  if (!permission) return false;                // deny by default
  return subject.permissions.has(permission);   // otorisasi tingkat fungsi
}
```

### 2. Query scoping untuk otorisasi tingkat objek

Pola paling andal adalah **mencari objek di dalam lingkup subjek**, bukan mencari objek lalu
"mengingat" untuk membandingkan pemiliknya.

```ts
// ❌ Rentan (konseptual): hanya memeriksa login, lalu mengambil objek berdasarkan ID dari URL.
app.get("/v1/loans/:loanId", requireAuth, async (req, res) => {
  const loan = await db.loans.findById(req.params.loanId);
  res.json(loan);
});

// ✅ Objek dicari dalam lingkup subjek; "tidak ada" dan "bukan milikmu" dijawab sama.
app.get("/v1/loans/:loanId", requireAuth, async (req, res) => {
  const loan = await db.loans.findOne({
    id: req.params.loanId,
    memberId: req.subject.memberId, // identitas dari token, bukan dari request
  });
  if (!loan) return res.status(404).type("application/problem+json").json(notFoundProblem());
  res.json(toLoanView(loan, req.subject));
});
```

### 3. DTO untuk otorisasi tingkat properti

- **Input:** daftar field yang boleh ditulis per peran (*allowlist*). Field lain ditolak, bukan
  diabaikan diam-diam — agar kesalahan client terlihat.
- **Output:** bentuk response per peran. Pustakawan melihat `internalNotes`; anggota tidak.

```kotlin
// Konseptual (Kotlin): input pembaruan profil anggota hanya menerima field yang diizinkan.
data class UpdateProfileRequest(val name: String?, val phone: String?, val preferences: Preferences?)
// Tidak ada field membershipLevel, role, atau memberId di sini.
```

### 4. Multi-tenant: tenant dari token, bukan dari request

Pada sistem dengan banyak cabang atau mitra, pengenal tenant (misalnya `branchId`) diambil dari
identitas terverifikasi dan disertakan di **setiap** query. Nilai `branchId` di body atau header
dianggap sebagai input yang harus diverifikasi, bukan sebagai sumber kebenaran.

### 5. ID yang sulit ditebak hanya lapisan tambahan

OWASP meminta agar ID yang ditebak atau diubah tetap tidak memberi akses. UUID acak mempersulit
penebakan, tetapi **tidak menggantikan** pemeriksaan kepemilikan: ID dapat bocor melalui log, tautan
yang dibagikan, atau response lain.

### 6. Fail closed

Bila sumber atribut tidak tersedia, kebijakan error, atau data tidak lengkap, keputusan adalah
**tolak**. Exception di dalam pemeriksaan otorisasi tidak boleh berakhir dengan request yang tetap
diproses.

## `403` atau `404`?

| Situasi | Pilihan yang lazim | Alasan |
|---|---|---|
| Pengguna tidak berhak atas **fungsi** yang ia ketahui ada (misalnya menu admin) | `403 Forbidden` | Keberadaan fungsi bukan rahasia; pesan jelas membantu client |
| Pengguna meminta **objek** milik orang lain | `404 Not Found` | Tidak membocorkan bahwa objek itu ada. RFC 9110 mengizinkan server yang ingin menyembunyikan keberadaan resource terlarang untuk menjawab `404`. |
| Token tidak ada atau tidak valid | `401 Unauthorized` | Masalah autentikasi, bukan otorisasi |
| Scope token tidak mencukupi | `403` dengan `error="insufficient_scope"` | Sesuai RFC 6750 |

Yang terpenting adalah **konsistensi**: bila "objek tidak ada" menjawab `404` sedangkan "objek milik
orang lain" menjawab `403`, perbedaan itu sendiri sudah membocorkan informasi.

## Mencatat keputusan otorisasi

Penolakan otorisasi adalah sinyal keamanan yang berharga. Banyak penolakan `404` untuk ID pinjaman
berurutan dari satu akun dalam waktu singkat adalah pola yang perlu ditinjau.

```json
{
  "event": "authz.denied",
  "time": "2026-12-24T03:12:45Z",
  "requestId": "req-9f1c2a",
  "subject": "M-77",
  "action": "pinjaman:baca",
  "resourceType": "loan",
  "resourceId": "L-2042",
  "reason": "not_owner",
  "status": 404
}
```

Catat **siapa**, **apa**, **objek mana**, dan **alasan** — tanpa token, kata sandi, atau data pribadi
yang tidak perlu. Pembahasan lengkap ada di
[Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md).

## Menguji logika otorisasi Anda sendiri

OWASP menganjurkan *unit test* dan *integration test* untuk logika otorisasi. Matriks otorisasi dari
artikel sebelumnya dapat langsung menjadi tabel kasus uji untuk kode **milik Anda sendiri** di
lingkungan pengembangan:

| Subjek | Aksi | Objek | Diharapkan |
|---|---|---|---|
| `M-77` (anggota) | Baca pinjaman | `L-2041` (milik `M-77`) | `200` |
| `M-77` (anggota) | Baca pinjaman | `L-2042` (milik `M-90`) | `404` |
| `M-77` (anggota) | Ekspor laporan cabang | — | `403` |
| `P-12` (pustakawan Bandung) | Ubah koleksi | Koleksi cabang Bandung | `200` |
| `P-12` (pustakawan Bandung) | Ubah koleksi | Koleksi cabang Surabaya | `403` |
| Tanpa token | Baca pinjaman | `L-2041` | `401` |

```mermaid
flowchart LR
  M["Matriks otorisasi<br/>(dokumen desain)"] --> T["Tabel kasus uji"]
  T --> U["Unit test kebijakan (PDP)"]
  T --> I["Integration test per endpoint<br/>dengan beberapa akun uji"]
  U --> CI["Dijalankan di CI pada setiap perubahan"]
  I --> CI
  CI --> R["Perubahan yang melanggar matriks gagal di-merge"]
```

Pola kunci dalam integration test: selalu siapkan **dua pengguna** dengan data masing-masing, lalu
pastikan pengguna A tidak dapat membaca, mengubah, atau menghapus data pengguna B melalui setiap
endpoint dan setiap method.

## Hal khusus di website, Android native, dan WebView

- **Website:** bundel JavaScript sering memuat daftar endpoint admin. Anggap daftar itu publik; setiap
  endpoint tetap diotorisasi di server.
- **Android native:** fitur premium atau peran yang disimpan di aplikasi (`SharedPreferences`,
  konfigurasi lokal) dapat diubah. Keputusan fitur yang berdampak keamanan diambil di server, dan
  aplikasi hanya menampilkan hasilnya.
- **WebView:** halaman web di dalam aplikasi tunduk pada aturan yang sama dengan website; jembatan
  JavaScript ke kode native tidak boleh dipakai untuk melewati pemeriksaan server.

## Hubungan dengan kategori risiko lain

Kegagalan otorisasi sisi server muncul dalam beberapa kategori yang dibahas di Modul 07:
[API1:2023 — BOLA](../07-owasp-api-security/API1-broken-object-level-authorization.md),
[API3:2023 — BOPLA](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), dan
[API5:2023 — BFLA](../07-owasp-api-security/API5-broken-function-level-authorization.md). Di jalur Web,
padanannya adalah *Broken Access Control*; di jalur Mobile, *Insecure Authentication/Authorization*.

## Pertimbangan keamanan

- Identitas, peran, dan tenant **selalu** berasal dari sesi atau token yang divalidasi, tidak pernah
  dari parameter request.
- Setiap method pada setiap endpoint diotorisasi — termasuk `PUT`, `PATCH`, `DELETE`, endpoint versi
  lama, endpoint ekspor, dan berkas statis.
- Operasi massal (`GET /v1/loans?memberId=...`, ekspor CSV) diotorisasi per objek atau dibatasi lingkup
  subjek, bukan hanya per endpoint.
- Kebijakan diuji otomatis di CI; perubahan peran dan izin ditinjau seperti perubahan kode.
- Rujukan kontrol: OWASP ASVS 5.0.0 bab **V8 Authorization**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Aplikasi kami hanya mengirim ID milik pengguna sendiri, jadi aman." | Request dapat dibuat tanpa aplikasi; ID di request adalah input yang harus diperiksa. |
| "Gateway sudah memeriksa token, jadi layanan tidak perlu memeriksa lagi." | Gateway tidak mengenal pemilik objek; otorisasi objek terjadi di layanan. |
| "UUID membuat pemeriksaan kepemilikan tidak perlu." | ID dapat bocor; UUID hanya mempersulit penebakan. |
| "Bila otorisasi error, lebih baik tetap melayani pengguna." | Fail open mengubah gangguan kecil menjadi kebocoran data; otorisasi harus fail closed. |
| "Endpoint internal tidak perlu otorisasi." | Endpoint internal sering terekspos melalui konfigurasi yang keliru; terapkan otorisasi dan inventarisasi. |

## Poin kunci

> **Poin kunci:**
> - Hanya pemeriksaan di server yang berlaku untuk semua jalur masuk; UI hanya untuk pengalaman pengguna.
> - Gateway untuk pemeriksaan kasar; handler dan lapisan data untuk kepemilikan objek; DTO untuk properti.
> - Query scoping, kebijakan terpusat, deny by default, dan fail closed adalah pola dasar.
> - Pilih `403`/`404` secara sadar dan konsisten agar tidak membocorkan keberadaan objek.
> - Catat penolakan dan uji matriks otorisasi secara otomatis dengan minimal dua pengguna uji.

## Pertanyaan evaluasi

1. Tunjukkan perbedaan antara versi rentan dan versi aman pada contoh `GET /v1/loans/:loanId`. Mengapa
   versi aman menjawab `404` untuk pinjaman milik orang lain?
2. Mengapa API gateway tidak dapat menegakkan otorisasi tingkat objek sendirian?
3. Rancang DTO input untuk `PATCH /v1/members/me` dan jelaskan mengapa field yang tidak dikenal
   sebaiknya ditolak.
4. Susun lima kasus uji integrasi untuk endpoint `DELETE /v1/reservations/{id}`.
5. Tim Android ingin menyimpan status "anggota premium" di aplikasi agar tidak perlu bertanya ke server.
   Kapan hal ini dapat diterima, dan kapan berbahaya?

## Referensi

- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Insecure Direct Object Reference Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
- OWASP Mass Assignment Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html
- OWASP API Security Top 10 (2023): https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP ASVS 5.0.0 — V8 Authorization: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en
- RFC 9110 §15.5.4 (403 Forbidden) dan §15.5.5 (404 Not Found): https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4
- RFC 6750 §3.1 — Error Codes: https://www.rfc-editor.org/rfc/rfc6750.html#section-3.1

Terakhir diverifikasi: 2026-12-24.
