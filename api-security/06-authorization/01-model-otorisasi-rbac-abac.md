---
description: "Model otorisasi untuk API: prinsip least privilege dan deny by default, ACL, RBAC, ABAC, dan ReBAC, komponen PEP/PDP, perbedaan scope OAuth dengan izin pengguna, tiga tingkat otorisasi (fungsi, objek, properti), serta cara menyusun matriks otorisasi."
related:
  - owasp-top10/A01-broken-access-control.md
  - owasp-mobile-top10/M03-insecure-authentication-authorization.md
---

# Model Otorisasi: RBAC, ABAC, dan Prinsip di Baliknya

Autentikasi menjawab "siapa Anda". Otorisasi menjawab pertanyaan yang jauh lebih rumit: **bolehkah
subjek ini melakukan aksi ini terhadap objek ini, dalam kondisi ini?** Sebagian besar kategori risiko
teratas dalam OWASP API Security Top 10 (2023) adalah kegagalan menjawab pertanyaan tersebut dengan
benar.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) merumuskan keputusan
> otorisasi sebagai fungsi subjek–aksi–objek–konteks, (2) menerapkan prinsip-prinsip otorisasi dari
> OWASP Authorization Cheat Sheet, (3) membandingkan ACL, RBAC, ABAC, dan ReBAC, (4) membedakan scope
> OAuth dari izin pengguna, (5) menjelaskan otorisasi tingkat fungsi, objek, dan properti, serta
> (6) menyusun matriks otorisasi untuk sebuah sistem.

> **Prasyarat:** [Identifikasi, autentikasi, dan sesi](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md)
> dan [OAuth 2.0 dan OpenID Connect](../05-authentication/04-oauth2-dan-openid-connect.md).

## Anatomi sebuah keputusan otorisasi

Setiap keputusan otorisasi dapat ditulis sebagai fungsi:

```text
izinkan? = kebijakan(subjek, aksi, objek, konteks)
```

| Unsur | Contoh di Perpustakaan Nusantara | Sumber data yang tepercaya |
|---|---|---|
| Subjek | Anggota `M-77`, pustakawan `P-12` cabang Bandung | Sesi atau token yang divalidasi server |
| Aksi | `perpanjang` sebuah pinjaman | Method dan endpoint (`POST /v1/loans/{id}/renewals`) |
| Objek | Pinjaman `L-2041` milik `M-77` | Database server — **bukan** body request |
| Konteks | Waktu, status akun, tingkat autentikasi, kanal | Server (jam, status), token (`acr`) |

> **Analogi:** Petugas gudang yang memutuskan apakah sebuah barang boleh dikeluarkan. Ia melihat
> **siapa** yang meminta (kartu pegawai), **apa** yang diminta (mengambil, bukan memindahkan),
> **barang mana** (milik divisi pemohon atau bukan), dan **kapan** (jam kerja atau tengah malam).
> Mengabaikan satu unsur saja sudah cukup untuk membuat gudang kebobolan.

## Prinsip otorisasi

OWASP Authorization Cheat Sheet merumuskan sejumlah rekomendasi. Berikut maknanya dalam konteks API:

| Rekomendasi OWASP | Makna untuk API |
|---|---|
| *Enforce Least Privileges* | Pengguna, token, API key, dan akun layanan hanya mendapat hak yang dibutuhkan |
| *Deny by Default* | Endpoint atau aksi tanpa aturan eksplisit **ditolak**, bukan diizinkan |
| *Validate the Permissions on Every Request* | Setiap request diperiksa, bukan hanya saat login atau saat membuka layar |
| *Thoroughly Review the Authorization Logic of Chosen Tools and Technologies* | Pahami batas framework atau gateway; tambahkan logika sendiri bila perlu |
| *Prefer Attribute and Relationship Based Access Control over RBAC* | Gunakan atribut dan relasi untuk aturan seperti kepemilikan dan cabang |
| *Ensure Lookup IDs are Not Accessible Even When Guessed or Cannot Be Tampered With* | ID yang ditebak atau diubah tetap tidak memberi akses |
| *Enforce Authorization Checks on Static Resources* | Berkas unggahan, ekspor, dan laporan juga diotorisasi |
| *Verify that Authorization Checks are Performed in the Right Location* | Pemeriksaan di server, di lapisan yang mengenal data |
| *Exit Safely when Authorization Checks Fail* | Kegagalan atau error berarti **tolak** (*fail closed*) |
| *Implement Appropriate Logging* | Catat penolakan untuk deteksi penyalahgunaan |
| *Create Unit and Integration Test Cases for Authorization Logic* | Logika otorisasi diuji otomatis seperti logika bisnis lain |

## Model-model otorisasi

### ACL — Access Control List

Setiap objek menyimpan daftar subjek dan haknya. Contoh: daftar bacaan bersama yang dapat dibaca
atau diubah oleh anggota tertentu.

- **Kelebihan:** sederhana dan sangat spesifik per objek.
- **Kekurangan:** sulit dikelola dalam skala besar; sulit menjawab "apa saja yang boleh diakses `M-77`?".

### RBAC — Role-Based Access Control

Izin diberikan kepada **peran**, lalu peran diberikan kepada pengguna.

| Izin \ Peran | Anggota | Pustakawan | Kepala cabang | Admin sistem |
|---|---|---|---|---|
| `katalog:baca` | ✓ | ✓ | ✓ | ✓ |
| `pinjaman:buat` (untuk diri sendiri) | ✓ | — | — | — |
| `pinjaman:proses` (di meja layanan) | — | ✓ | ✓ | — |
| `koleksi:ubah` | — | ✓ | ✓ | — |
| `laporan:cabang` | — | — | ✓ | — |
| `pengguna:kelola` | — | — | — | ✓ |

- **Kelebihan:** mudah dipahami dan diaudit ("siapa saja pustakawan?").
- **Kekurangan:** tidak dapat menyatakan "hanya pinjaman **milik sendiri**" atau "hanya koleksi
  **cabangnya**". Mencoba menyatakannya dengan peran baru — "pustakawan-Bandung",
  "pustakawan-Surabaya" — menghasilkan ledakan jumlah peran (*role explosion*).

### ABAC — Attribute-Based Access Control

Keputusan diambil dari **atribut** subjek, objek, aksi, dan lingkungan.

```text
izinkan "koleksi:ubah" bila
    subjek.peran ∈ {pustakawan, kepala_cabang}
    dan subjek.cabang == objek.cabang
    dan akun subjek aktif

izinkan "pinjaman:baca" bila
    objek.memberId == subjek.memberId
    atau (subjek.peran == pustakawan dan subjek.cabang == objek.cabang)
```

- **Kelebihan:** ekspresif; aturan kepemilikan dan cabang menjadi alami.
- **Kekurangan:** kebijakan lebih sulit diuji dan diaudit; atribut harus berasal dari sumber tepercaya.

### ReBAC — Relationship-Based Access Control

Keputusan didasarkan pada **relasi** antara subjek dan objek, misalnya "pemilik", "anggota keluarga
dari pemilik akun", atau "kolaborator daftar bacaan". ReBAC cocok untuk fitur berbagi.

| Model | Pertanyaan yang dijawab dengan baik | Contoh |
|---|---|---|
| ACL | "Siapa saja yang boleh mengakses objek ini?" | Daftar bacaan bersama |
| RBAC | "Fungsi apa yang boleh dipakai peran ini?" | Hanya pustakawan yang boleh mengubah koleksi |
| ABAC | "Apakah atribut subjek dan objek memenuhi aturan?" | Pustakawan hanya mengubah koleksi cabangnya |
| ReBAC | "Apa hubungan subjek dengan objek?" | Anggota keluarga boleh melihat pinjaman anak |

Dalam praktik, sistem memakai **kombinasi**: RBAC untuk otorisasi tingkat fungsi, ditambah atribut
atau relasi untuk otorisasi tingkat objek.

## Komponen arsitektur: PEP dan PDP

Literatur ABAC memisahkan tempat keputusan **ditegakkan** dari tempat keputusan **dibuat**.

```mermaid
flowchart LR
  R["Request"] --> PEP["PEP — Policy Enforcement Point<br/>(middleware atau handler API)"]
  PEP -->|subjek, aksi, objek, konteks| PDP["PDP — Policy Decision Point<br/>(fungsi atau mesin kebijakan)"]
  PIP["Sumber atribut<br/>(direktori pengguna, database objek)"] --> PDP
  PDP -->|izinkan / tolak + alasan| PEP
  PEP -->|izinkan| H["Lanjut ke logika bisnis"]
  PEP -->|tolak| D["403 / 404 + log penolakan"]
```

Pemisahan ini membuat kebijakan **terpusat dan dapat diuji**, sementara setiap endpoint cukup
"bertanya" kepada satu fungsi yang sama alih-alih menulis ulang aturan di banyak tempat.

## Scope OAuth bukan izin pengguna

Scope dalam OAuth 2.0 membatasi apa yang boleh dilakukan **client** atas nama pengguna. Scope adalah
**plafon delegasi**, bukan daftar hak pengguna. Hak efektif sebuah request adalah **irisan** dari
ketiganya:

| Lapisan | Contoh | Pertanyaan |
|---|---|---|
| Scope token | `loans:read` | Apa yang diizinkan pengguna untuk dilakukan client ini? |
| Izin pengguna | Peran anggota | Apa yang boleh dilakukan pengguna ini secara umum? |
| Aturan objek | Pinjaman milik `M-77` | Bolehkah pengguna ini menyentuh objek ini? |

Contoh: pustakawan yang memakai aplikasi pihak ketiga *Rekomendasi Baca* dengan scope `loans:read`
tidak otomatis dapat memakai fungsi pustakawan melalui aplikasi itu, karena scope token tidak mencakup
`koleksi:ubah`. Sebaliknya, anggota biasa yang memegang token ber-scope luas tetap hanya dapat membaca
pinjaman miliknya.

## Tiga tingkat otorisasi

| Tingkat | Pertanyaan | Contoh kegagalan (konseptual) | Kategori OWASP API (2023) |
|---|---|---|---|
| **Fungsi** | Bolehkah peran ini memanggil endpoint atau method ini? | Anggota dapat memanggil endpoint ekspor laporan khusus kepala cabang | [API5 — Broken Function Level Authorization](../07-owasp-api-security/API5-broken-function-level-authorization.md) |
| **Objek** | Bolehkah subjek ini mengakses objek **ini**? | Anggota dapat membaca pinjaman milik anggota lain | [API1 — Broken Object Level Authorization](../07-owasp-api-security/API1-broken-object-level-authorization.md) |
| **Properti** | Field mana yang boleh dibaca atau diubah? | Anggota dapat mengubah field `membershipLevel` miliknya | [API3 — Broken Object Property Level Authorization](../07-owasp-api-security/API3-broken-object-property-level-authorization.md) |

## Menyusun matriks otorisasi

Matriks otorisasi adalah alat desain sekaligus dasar pengujian. Setiap baris adalah kombinasi aktor ×
aksi × objek, beserta kondisinya.

| Aktor | Aksi | Objek | Kondisi | Hasil bila kondisi tidak terpenuhi |
|---|---|---|---|---|
| Anggota | Baca | Pinjaman | `loan.memberId == subjek.memberId` | `404` |
| Anggota | Perpanjang | Pinjaman | Milik sendiri, belum terlambat, belum mencapai batas perpanjangan | `404` (bukan miliknya) / `409` (aturan bisnis) |
| Anggota | Ubah | Profil | Hanya field `name`, `phone`, `preferences` | `400`/`422` untuk field lain |
| Pustakawan | Ubah | Koleksi | `subjek.cabang == koleksi.cabang` | `403` |
| Kepala cabang | Ekspor | Laporan | Hanya cabangnya; autentikasi ≤ 15 menit lalu | `403` / step-up |
| Admin sistem | Kelola | Pengguna | MFA aktif; tidak dapat mengubah perannya sendiri | `403` |
| Aplikasi mitra | Baca | Katalog | API key valid, kuota tersedia | `401` / `429` |

> **Catatan:** Kolom terakhir adalah keputusan desain. Untuk objek milik orang lain, `404` mencegah
> pihak lain mengetahui bahwa objek itu ada. RFC 9110 mengizinkan server yang ingin "menyembunyikan"
> keberadaan resource terlarang untuk menjawab `404` alih-alih `403`. Lihat
> [Perbandingan status code](../../http-reference/status-codes/perbandingan-status-code.md).

## Otorisasi di website, Android native, dan WebView

| Aspek | Website | Android native | WebView |
|---|---|---|---|
| Tempat keputusan | Server | Server | Server |
| Peran UI | Menyembunyikan menu yang tidak relevan (UX) | Menyembunyikan fitur (UX) | Menyembunyikan menu (UX) |
| Godaan yang keliru | Mengandalkan menu admin yang disembunyikan | Mengandalkan flag `isPremium` atau `role` yang disimpan di aplikasi | Mengandalkan logika JavaScript di halaman |
| Konsekuensi | Endpoint tetap dapat dipanggil langsung | Aplikasi dapat dimodifikasi; request dapat dibuat oleh HTTP client lain | Sama seperti website |

## Pertimbangan keamanan

- Tuliskan kebijakan otorisasi secara eksplisit sebelum menulis endpoint; matriks otorisasi adalah
  bagian dari desain, bukan dokumentasi susulan.
- Atribut yang dipakai kebijakan harus berasal dari sumber tepercaya di server, bukan dari body,
  query, atau header yang dikirim client.
- Perubahan peran berlaku seketika: cabut atau perbarui sesi dan token saat peran pengguna diturunkan.
- Akun dengan hak tinggi (admin, kepala cabang) memerlukan autentikasi yang lebih kuat dan pencatatan
  yang lebih rinci.
- Rujukan kontrol: OWASP ASVS 5.0.0 bab **V8 Authorization**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "RBAC sudah cukup untuk semua aturan." | RBAC tidak dapat menyatakan kepemilikan atau cabang; tambahkan atribut atau relasi. |
| "Scope `loans:read` berarti boleh membaca semua pinjaman." | Scope adalah plafon delegasi; aturan objek tetap membatasi ke pinjaman milik pengguna. |
| "Pengguna yang tidak melihat tombolnya tidak dapat melakukan aksinya." | Endpoint dapat dipanggil tanpa UI; keputusan harus di server. |
| "Peran di dalam JWT selalu benar." | Peran di token adalah salinan saat token terbit; untuk keputusan sensitif, periksa data terbaru. |
| "`403` selalu lebih jujur daripada `404`." | Untuk objek milik orang lain, `404` dapat mencegah kebocoran informasi tentang keberadaan objek. |

## Poin kunci

> **Poin kunci:**
> - Keputusan otorisasi = kebijakan(subjek, aksi, objek, konteks), dengan data dari sumber tepercaya di server.
> - Prinsip OWASP: least privilege, deny by default, periksa setiap request, fail closed, catat, dan uji.
> - RBAC untuk fungsi; ABAC/ReBAC untuk kepemilikan, cabang, dan relasi; kombinasikan.
> - Scope OAuth adalah plafon delegasi, bukan izin pengguna; hak efektif adalah irisannya.
> - Otorisasi bekerja di tiga tingkat: fungsi (API5), objek (API1), dan properti (API3).

## Pertanyaan evaluasi

1. Tuliskan aturan ABAC untuk: "kepala cabang boleh mengekspor laporan peminjaman cabangnya, hanya
   pada jam kerja, dan hanya bila autentikasi dilakukan kurang dari 15 menit yang lalu".
2. Mengapa membuat peran "pustakawan-Bandung" dan "pustakawan-Surabaya" bukan solusi yang baik?
3. Aplikasi *Rekomendasi Baca* memegang token ber-scope `loans:read` milik seorang pustakawan. Data apa
   saja yang seharusnya dapat dibaca aplikasi itu? Jelaskan dengan konsep irisan.
4. Lengkapi matriks otorisasi di atas untuk aksi "membatalkan reservasi" oleh anggota dan pustakawan.
5. Mengapa PDP yang terpusat memudahkan pengujian otorisasi?

## Referensi

- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP API Security Top 10 (2023): https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP ASVS 5.0.0 — V8 Authorization: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en
- RFC 6749 §3.3 — Access Token Scope: https://www.rfc-editor.org/rfc/rfc6749.html#section-3.3
- RFC 9110 §15.5.4 — 403 Forbidden: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4

Terakhir diverifikasi: 2026-12-24.
