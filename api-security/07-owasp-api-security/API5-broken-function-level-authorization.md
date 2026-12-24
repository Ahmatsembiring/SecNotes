---
description: "API5:2023 — Broken Function Level Authorization (BFLA): otorisasi per fungsi dan per HTTP method, hierarki peran dan grup, kebijakan rute terpusat dengan deny by default, pemisahan fungsi administratif, studi kasus fiktif Perpustakaan Nusantara, 401/403/404/405, logging aktivitas istimewa, pencegahan, dan mitigasi."
related:
  - owasp-top10/A01-broken-access-control.md
  - owasp-mobile-top10/M03-insecure-authentication-authorization.md
  - http-reference/status-codes/403-forbidden.md
  - http-reference/status-codes/405-method-not-allowed.md
  - http-reference/response-headers/allow.md
---

# API5:2023 — Broken Function Level Authorization

Sebuah API biasanya melayani beberapa jenis pengguna sekaligus: anggota, pustakawan, kepala cabang, dan
admin pusat. Setiap jenis memiliki fungsi yang berbeda. Broken Function Level Authorization (BFLA)
terjadi ketika fungsi yang seharusnya terbatas, misalnya menghapus denda, mengundang staf, atau
mengekspor seluruh data anggota, dapat dipanggil oleh peran yang tidak berhak. Penyebabnya, server tidak
memeriksa hak atas **fungsi** itu sendiri.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) mendefinisikan BFLA dan
> membedakannya dari BOLA, (2) menyusun matriks fungsi per peran, termasuk perbedaan per HTTP method,
> (3) merancang kebijakan rute terpusat dengan *deny by default*, (4) memilih respons `401`, `403`,
> `404`, atau `405` secara tepat, serta (5) menyusun kontrol pencegahan, mitigasi, dan logging untuk
> fungsi istimewa.

> **Prasyarat:** [Model otorisasi: RBAC dan ABAC](../06-authorization/01-model-otorisasi-rbac-abac.md),
> [Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md), dan
> [HTTP methods dan sifatnya](../03-http-request/02-http-methods-dan-sifatnya.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak membahas
> cara menemukan endpoint tersembunyi atau menebak fungsi administratif pada sistem nyata.

## 1. Definisi

> **Definisi:** Broken Function Level Authorization (BFLA) adalah kondisi ketika API tidak memeriksa,
> atau memeriksa secara keliru, apakah subjek berhak memanggil **suatu fungsi atau operasi**. Akibatnya,
> peran tertentu dapat menjalankan fungsi yang hanya ditujukan untuk peran lain, misalnya fungsi
> administratif.

Menurut OWASP, penyebab umumnya adalah kebijakan kontrol akses yang kompleks dengan hierarki, grup, dan
peran yang berbeda, serta *"an unclear separation between administrative and regular functions"*. OWASP
juga mencatat bahwa *"Authorization checks for a function or resource are usually managed via
configuration or code level"*. Konfigurasi maupun kode sama-sama dapat keliru.

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Common |
| Weakness Detectability | Easy |
| Technical Impact | Severe |
| Business Impact | Business Specific |

CWE yang dirujuk OWASP: **CWE-285** (Improper Authorization).

## 2. Konsep dasar

### Fungsi, bukan hanya URL

Dalam HTTP, satu fungsi adalah kombinasi **method + rute**. Rute yang sama dapat mewakili beberapa fungsi
dengan izin yang berbeda:

| Method + rute | Fungsi | Peran yang berhak |
|---|---|---|
| `GET /v1/books/{id}` | Melihat detail buku | Semua, termasuk anonim |
| `PUT /v1/books/{id}` | Mengubah data buku | Pustakawan, kepala cabang, admin pusat |
| `DELETE /v1/books/{id}` | Menghapus buku dari katalog | Admin pusat |

Salah satu pertanyaan dalam bagian *Is the API Vulnerable?* di halaman OWASP menyinggung hal ini: dapatkah
pengguna melakukan aksi sensitif *"by simply changing the HTTP method"*? Dari sisi desain, artinya izin
harus ditetapkan **per method**, bukan per rute.

### Matriks fungsi per peran

| Operasi | Anggota | Pustakawan | Kepala cabang | Admin pusat |
|---|---|---|---|---|
| `GET /v1/me/fines` | ya | — | — | — |
| `PUT /v1/books/{id}` | — | ya (cabang sendiri) | ya (cabang sendiri) | ya |
| `POST /v1/fines/{id}/waive` | — | — | ya (cabang sendiri) | ya |
| `DELETE /v1/books/{id}` | — | — | — | ya |
| `POST /v1/staff/invitations` | — | — | — | ya |
| `GET /v1/admin/members/export` | — | — | — | ya, dengan *step-up* |

Catatan "(cabang sendiri)" menunjukkan bahwa otorisasi **fungsi** saja belum cukup. Setelah lolos
pemeriksaan fungsi, pemeriksaan **objek** (API1) tetap diperlukan.

### Pembeda dengan BOLA

| | BFLA (API5) | BOLA (API1) |
|---|---|---|
| Pertanyaan | Bolehkah subjek memanggil fungsi ini sama sekali? | Bolehkah subjek melakukan fungsi ini pada objek ini? |
| Contoh | Anggota memanggil fungsi penghapusan denda | Kepala cabang Bandung menghapus denda di cabang Jakarta |
| Tempat pemeriksaan | Kebijakan rute atau fungsi | Kebijakan objek setelah objek dimuat |

## 3. Mengapa risiko tersebut dapat terjadi

1. **Hierarki peran yang kompleks.** Peran, grup, cabang, dan subperan bertumpuk, sehingga sulit dipahami
   dan diuji secara lengkap.
2. **Fungsi administratif bercampur dengan fungsi biasa.** Fungsi admin ditaruh di *controller* yang sama
   dengan fungsi anggota, lalu pemeriksaannya terlupa.
3. **Asumsi dari struktur URL.** OWASP mengingatkan: *"Don't assume that an API endpoint is regular or
   administrative only based on the URL path."* Fungsi admin dapat berada di luar `/admin`, dan
   sebaliknya.
4. **Kontrol hanya di UI.** Tombol "Hapus denda" disembunyikan dari anggota, tetapi endpoint-nya tidak
   memeriksa peran.
5. **Izin per rute, bukan per method.** `GET` diperiksa, tetapi `PUT` dan `DELETE` pada rute yang sama
   tidak.
6. **Endpoint baru tanpa kebijakan.** Framework mengizinkan rute secara default, sehingga endpoint yang
   lupa diberi anotasi otomatis terbuka.

## 4. Akar permasalahan

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| Endpoint admin dapat dipanggil anggota | Tidak ada modul otorisasi terpusat yang dipanggil dari semua fungsi | Modul otorisasi tunggal yang konsisten dan mudah dianalisis |
| Rute baru otomatis dapat diakses | *Allow by default* | *Deny by default*: setiap rute wajib punya kebijakan eksplisit |
| Method lain pada rute yang sama tidak diperiksa | Izin ditetapkan per rute | Izin ditetapkan per kombinasi method + rute |
| Peran di token dipakai mentah-mentah | Klaim token dianggap keputusan akhir | Klaim token adalah input; keputusan dibuat oleh kebijakan server |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab | Batasannya |
|---|---|---|
| API gateway | Pemeriksaan kasar: rute admin hanya dari jaringan atau klaim tertentu | Tidak mengetahui aturan bisnis yang rinci |
| Middleware otorisasi rute | Memeriksa izin method + rute terhadap peran subjek | Tidak mengetahui objek |
| *Controller* administratif | Mewarisi pemeriksaan peran dari kelas dasar administratif | Fungsi admin di *controller* biasa tetap perlu pemeriksaan sendiri |
| Mesin kebijakan | Menyimpan matriks fungsi per peran di satu tempat | — |
| Identity provider | Menerbitkan klaim peran atau *scope* yang akurat | Klaim hanyalah input bagi kebijakan |
| Spesifikasi OpenAPI | Mendokumentasikan persyaratan keamanan per operasi | Dokumentasi tidak menegakkan apa pun |

```mermaid
flowchart TD
  R["Request: method + rute"] --> K{"Rute punya kebijakan<br/>terdaftar?"}
  K -- "tidak" --> D1["Tolak (deny by default)<br/>+ peringatan konfigurasi"]
  K -- "ya" --> P{"Peran subjek memiliki<br/>izin fungsi ini?"}
  P -- "tidak" --> D2["403 + authz_fail"]
  P -- "ya" --> O["Lanjut ke otorisasi objek (API1)<br/>dan properti (API3)"]
```

## 6. Analogi sederhana

> **Analogi:** Di sebuah gedung kantor, kartu akses karyawan membuka lobi dan ruang kerja. Ruang server
> dan ruang direksi memerlukan izin khusus. BFLA mirip ruang server yang pintunya hanya **tidak diberi
> papan nama**, tetapi tidak dikunci. Siapa pun yang tahu letaknya dapat masuk. Variasi lainnya: karyawan
> boleh membuka lemari arsip untuk **membaca**, tetapi tidak boleh **memindahkan** isinya. Pintu yang sama
> dapat memerlukan izin berbeda untuk tindakan yang berbeda, sama seperti satu rute HTTP dengan method
> yang berbeda.

## 7. Studi kasus konseptual fiktif

**Konteks.** Perpustakaan Nusantara memakai satu API untuk aplikasi anggota dan aplikasi staf. Saat
menyusun matriks otorisasi untuk audit internal, tim menemukan tiga masalah:

| No. | Temuan | Penyebab |
|---|---|---|
| 1 | `POST /v1/fines/{id}/waive` berada di `FinesController` bersama `GET /v1/me/fines`, tanpa pemeriksaan peran | Pemeriksaan hanya ada di aplikasi staf (tombol disembunyikan) |
| 2 | `DELETE /v1/books/{id}` memeriksa peran "staf", padahal seharusnya hanya admin pusat | Izin ditetapkan untuk rute, bukan per method |
| 3 | `POST /v1/staff/invitations` menerima field `role` di body tanpa memeriksa apakah pengundang berhak memberikan peran tersebut | Fungsi undangan tidak membedakan peran yang boleh diberikan |

Temuan 3 mirip skenario pertama OWASP: alur undangan yang memungkinkan pembuatan undangan dengan peran
admin. Perhatikan bahwa temuan 3 juga melibatkan otorisasi properti (API3), karena nilai `role` yang
boleh diberikan bergantung pada peran pengundang.

**Perbaikan.** Tim membuat kebijakan rute terpusat yang menolak rute tak terdaftar:

```ts
// Setiap kombinasi method + rute WAJIB terdaftar; rute lain ditolak
export const routePolicy: Record<string, Permission> = {
  "GET /v1/books/:id":           "catalog:read",
  "PUT /v1/books/:id":           "catalog:write",
  "DELETE /v1/books/:id":        "catalog:delete",
  "GET /v1/me/fines":            "fines:read:self",
  "POST /v1/fines/:id/waive":    "fines:waive",
  "POST /v1/staff/invitations":  "staff:invite",
};

export const rolePermissions: Record<Role, readonly Permission[]> = {
  anggota:       ["catalog:read", "fines:read:self"],
  pustakawan:    ["catalog:read", "catalog:write"],
  kepala_cabang: ["catalog:read", "catalog:write", "fines:waive"],
  admin_pusat:   ["catalog:read", "catalog:write", "catalog:delete", "fines:waive", "staff:invite"],
};

export function authorizeRoute(req: AuthenticatedRequest): Decision {
  const permission = routePolicy[`${req.method} ${req.routePattern}`];
  if (!permission) return deny("rute-tanpa-kebijakan"); // juga memicu peringatan
  return rolePermissions[req.subject.role]?.includes(permission) ? allow() : deny("izin-fungsi");
}
```

Langkah lainnya:

- Fungsi staf dipindahkan ke `StaffController` yang mewarisi pemeriksaan peran dari kelas dasar
  administratif.
- Peran yang boleh diberikan lewat undangan dibatasi: admin pusat boleh mengundang semua peran staf,
  kepala cabang hanya boleh mengundang pustakawan di cabangnya.
- Uji otomatis dibangkitkan dari matriks. Untuk setiap peran dan setiap kombinasi method + rute,
  hasilnya dibandingkan dengan matriks. Selain itu, ada uji yang **gagal** bila terdapat rute yang belum
  terdaftar di `routePolicy`.

## 8. Dampak terhadap kerahasiaan data

Fungsi administratif biasanya bekerja pada **seluruh** data, bukan data satu pengguna. Fungsi seperti
ekspor anggota, daftar semua pengguna, atau laporan transaksi dapat membuka data dalam jumlah besar
sekaligus. Skenario kedua OWASP menggambarkan endpoint daftar seluruh pengguna yang dapat dijangkau oleh
pengguna non-admin.

## 9. Dampak terhadap integritas data

Fungsi istimewa mengubah hal-hal mendasar, misalnya menghapus denda, memberi peran, mengubah konfigurasi,
dan menghapus katalog. Pemberian peran yang tidak sah sangat berbahaya, karena memberi pelakunya akses
permanen ke fungsi-fungsi lain.

## 10. Dampak terhadap ketersediaan layanan

Banyak fungsi administratif memengaruhi layanan secara langsung, misalnya menonaktifkan akun,
menjalankan pekerjaan pemeliharaan berat, mengubah konfigurasi, atau menghapus data. Pemanggilan fungsi
seperti ini oleh pihak yang tidak berhak dapat menghentikan layanan bagi banyak pengguna.

## 11. Tanggung jawab backend

- Sediakan **satu modul otorisasi yang konsisten dan mudah dianalisis**, yang dipanggil dari semua fungsi
  bisnis. Rekomendasi OWASP dimulai dari prinsip ini.
- Terapkan *deny by default*. OWASP menyatakan bahwa mekanisme penegakan *"should deny all access by
  default, requiring explicit grants to specific roles for access to every function"*.
- Tetapkan izin **per method + rute**, dan tolak method yang tidak didukung rute dengan `405`.
- Pisahkan fungsi administratif ke *controller* yang mewarisi pemeriksaan peran administratif. Fungsi
  administratif di *controller* biasa tetap harus memiliki pemeriksaan sendiri.
- Tinjau endpoint dengan mempertimbangkan logika bisnis dan hierarki grup, bukan hanya struktur URL.
- Untuk GraphQL, periksa izin di setiap *mutation* dan query yang bersifat istimewa.
- Perlakukan klaim peran atau *scope* di token sebagai **input**. Keputusan tetap dibuat oleh kebijakan
  server, dan *scope* yang dimiliki client tidak otomatis berarti pengguna memiliki izin.

## 12. Tanggung jawab frontend

- Menyembunyikan menu admin hanyalah fitur pengalaman pengguna, bukan kontrol keamanan.
- Jangan menyimpan penanda peran seperti `isAdmin` di `localStorage` lalu menjadikannya dasar keputusan.
  Server yang memutuskan.
- Pertimbangkan memisahkan konsol admin ke aplikasi atau origin tersendiri dengan kebijakan keamanan yang
  lebih ketat. Pemisahan ini mengurangi informasi yang tersebar, tetapi server tetap wajib memeriksa.
- Tangani `403` dengan pesan yang jelas dan tanpa percobaan ulang otomatis.

## 13. Tanggung jawab Android client

- Pisahkan aplikasi anggota dan aplikasi staf bila memungkinkan. Isi APK dapat diperiksa oleh siapa pun
  yang memilikinya, sehingga fungsi staf di aplikasi anggota menyebarkan informasi tentang endpoint
  istimewa. Keamanan tetap tidak boleh bergantung pada kerahasiaan tersebut.
- Jangan menegakkan peran di aplikasi. Aplikasi boleh membaca peran untuk menyesuaikan tampilan, tetapi
  setiap aksi diputuskan server.
- Untuk aplikasi staf, minta *step-up authentication* sebelum fungsi berisiko tinggi, sesuai kebijakan
  server.

## 14. Desain komunikasi HTTP yang aman

| Prinsip | Wujud |
|---|---|
| Semantik method yang benar | Operasi baca memakai `GET`; operasi yang mengubah data tidak pernah memakai `GET` |
| Rute tidak dipakai sebagai kontrol | Rute `/admin/...` boleh dipakai untuk kerapian, tetapi pemeriksaan tetap di kebijakan |
| *Plane* administratif terpisah | Misalnya `admin.perpustakaan.example`, hanya dapat dijangkau lewat akses berbasis identitas dan MFA, sebagai *defense in depth* |
| Method yang tidak didukung ditolak | `405 Method Not Allowed` + `Allow`. REST Security Cheat Sheet: *"Reject all requests not matching the allowlist with HTTP response code 405 Method not allowed."* |

Contoh statis: anggota M-77 memanggil fungsi yang tidak termasuk izinnya. Server menolak sebelum
memuat objek apa pun.

```http
POST /v1/fines/F-3307/waive HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-akses-M-77>
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/akses-ditolak", "title": "Akses ditolak", "status": 403}
```

Contoh statis: method yang tidak didukung rute sama sekali. RFC 9110 §15.5.6 mewajibkan header `Allow`:
*"The origin server MUST generate an Allow header field in a 405 response"*.

```http
HTTP/1.1 405 Method Not Allowed
Allow: GET, PUT, DELETE
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/method-tidak-didukung", "title": "Method tidak didukung", "status": 405}
```

## 15. Penanganan error yang sesuai

| Situasi | Status | Alasan |
|---|---|---|
| Tidak ada kredensial atau token tidak valid | `401` + `WWW-Authenticate` | Identitas belum diketahui |
| Identitas diketahui, fungsi tidak diizinkan | `403` | Penolakan otorisasi yang eksplisit |
| *Scope* token tidak mencukupi | `403` + `WWW-Authenticate: Bearer error="insufficient_scope"` | RFC 6750 §3.1 |
| Fungsi internal yang keberadaannya tidak perlu diketahui publik | `404` | Menyembunyikan keberadaan, sesuai RFC 9110 §15.5.4 |
| Method tidak didukung oleh rute | `405` + `Allow` | Bukan soal izin, melainkan kemampuan resource |

Perhatikan perbedaan `403` dan `405`. Bila anggota mengirim `DELETE /v1/books/B-1024`, method `DELETE`
**didukung** oleh rute tersebut tetapi tidak diizinkan untuk anggota. Respons yang tepat adalah `403`,
bukan `405`.

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya BFLA. Respons
> `403` pada satu method tidak membuktikan method lain pada rute yang sama juga terlindungi. Respons
> `200` pada fungsi admin juga bisa sah, bila token tersebut memang milik admin. Kesimpulan membutuhkan
> peninjauan matriks dan kebijakan.

## 16. Header yang relevan apabila memang berlaku

| Header | Peran | Catatan |
|---|---|---|
| `Allow` | Wajib pada `405`; menyatakan method yang didukung resource | Lihat [Allow](../../http-reference/response-headers/allow.md) |
| `WWW-Authenticate` | Menyertai `401`; pada `403` dapat membawa `insufficient_scope` | RFC 6750 §3.1 |
| `Access-Control-Allow-Methods` | Memberi tahu **browser** method apa yang boleh dipakai dalam request lintas origin | **Bukan** kontrol otorisasi. Header ini tidak berpengaruh pada client non-browser seperti aplikasi Android native |

> **Peringatan:** Kesalahan yang sering terjadi adalah menganggap `Access-Control-Allow-Methods: GET` sudah
> "melarang `DELETE`". CORS hanya mengatur apa yang boleh **dibaca oleh JavaScript di browser** dari
> origin lain. Server tetap menerima dan memproses request dari client lain. Lihat
> [CORS](../../http-reference/cors-headers/INDEX.md).

## 17. Logging dan monitoring defensif

Logging Vocabulary Cheat Sheet menyediakan event yang relevan:

| Event | Level | Makna |
|---|---|---|
| `authz_fail[:userid,resource]` | CRITICAL | Percobaan mengakses resource tanpa izin |
| `authz_admin[:userid,event]` | WARN | *"All activity by privileged users such as admin should be recorded."* |
| `authz_change[:userid,from,to]` | WARN | Hak akses pengguna atau entitas berubah |

```json
{
  "datetime": "2026-12-24T14:05:31+07:00",
  "appid": "perpustakaan.api.staf",
  "event": "authz_change:P-12,pustakawan,kepala_cabang",
  "level": "WARN",
  "description": "Peran P-12 diubah oleh admin pusat A-01 melalui undangan terverifikasi",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/staff/P-12/role",
  "request_method": "PUT"
}
```

Yang perlu dipantau:

- Penolakan fungsi istimewa (`authz_fail`) dari akun non-staf.
- Setiap perubahan peran, terutama peningkatan ke peran admin.
- Aktivitas admin di luar jam atau pola biasa.
- Peringatan konfigurasi "rute tanpa kebijakan". Ini indikasi kesalahan deploy yang harus segera
  ditangani.

## 18. Pencegahan

Rekomendasi OWASP untuk API5:2023, ditulis ulang:

1. Miliki **modul otorisasi yang konsisten dan mudah dianalisis**, dipanggil dari semua fungsi bisnis.
2. Mekanisme penegakan **menolak semua akses secara default** dan memerlukan izin eksplisit per peran
   untuk setiap fungsi.
3. **Tinjau endpoint API** terhadap kelemahan otorisasi fungsi dengan memperhatikan logika bisnis dan
   hierarki grup.
4. Pastikan semua *controller* administratif **mewarisi** *controller* dasar administratif yang memeriksa
   peran atau grup.
5. Pastikan fungsi administratif di dalam *controller* biasa **memiliki pemeriksaan otorisasi** sendiri
   berdasarkan peran dan grup.

Tambahan praktik: matriks fungsi per peran yang menjadi sumber uji otomatis, serta uji yang gagal bila
ada rute tanpa kebijakan.

## 19. Mitigasi

- **Pisahkan *plane* administratif** secara jaringan: akses hanya melalui proxy akses berbasis identitas,
  dengan MFA.
- **Step-up authentication** untuk fungsi berisiko tinggi seperti ekspor massal dan perubahan peran.
- **Hak istimewa *just-in-time*:** peran admin diberikan untuk jangka waktu terbatas, bukan permanen.
- **Kontrol empat mata** untuk aksi paling kritis: satu orang mengajukan, orang lain menyetujui.
- **Audit dan pemulihan:** jejak perubahan peran dan aksi admin yang cukup untuk membatalkan dampak.
- **Peringatan real-time** atas perubahan peran ke tingkat admin.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "URL admin tidak diketahui orang luar." | Kerahasiaan URL bukan kontrol akses. URL dapat terungkap dari aplikasi, log, atau dokumentasi. |
| "Tombol sudah disembunyikan untuk anggota." | Request dapat dikirim tanpa melalui UI. |
| "`Access-Control-Allow-Methods` membatasi method." | Header itu hanya berlaku bagi browser dalam konteks lintas origin. |
| "Peran di token cukup dibaca dan dipercaya client." | Client tidak menegakkan apa pun. Server memutuskan dari kebijakan. |
| "Endpoint di bawah `/admin` pasti sudah aman." | OWASP mengingatkan agar tidak menilai fungsi hanya dari path URL. |
| "Kalau `GET` sudah dicek, rute itu aman." | Izin harus ditetapkan per method + rute. |

## 21. Ringkasan

BFLA terjadi ketika fungsi, yaitu kombinasi method dan rute, dapat dipanggil oleh peran yang tidak
berhak. Akar masalahnya adalah otorisasi yang tidak terpusat, *allow by default*, dan pemisahan fungsi
administratif yang tidak jelas. Penyelesaiannya adalah matriks fungsi per peran, kebijakan rute terpusat
dengan *deny by default*, pemisahan *controller* administratif, dan uji otomatis yang diturunkan dari
matriks.

> **Poin kunci:**
> - Fungsi = method + rute. Izin ditetapkan per kombinasi tersebut, bukan per URL.
> - *Deny by default*: rute tanpa kebijakan eksplisit harus ditolak, dan keadaan ini diperlakukan sebagai
>   kesalahan konfigurasi.
> - Otorisasi fungsi tidak menggantikan otorisasi objek (API1) dan properti (API3).
> - `403` untuk fungsi yang tidak diizinkan, `405` + `Allow` untuk method yang tidak didukung.
> - CORS bukan kontrol otorisasi; catat setiap aktivitas dan perubahan peran istimewa.

## 22. Pertanyaan evaluasi

1. Bedakan BFLA dan BOLA dengan contoh pada fungsi penghapusan denda di Perpustakaan Nusantara.
2. Mengapa izin harus ditetapkan per method + rute, bukan per rute saja?
3. Rancang aturan undangan staf yang mencegah kepala cabang memberikan peran admin pusat. Kategori mana
   saja yang terlibat?
4. Kapan Anda memilih `404` alih-alih `403` untuk penolakan fungsi? Apa konsekuensinya bagi pengalaman
   pengguna sah?
5. Jelaskan mengapa `Access-Control-Allow-Methods` tidak dapat dipakai untuk membatasi fungsi bagi
   aplikasi Android native.
6. Bagaimana uji otomatis dapat mendeteksi rute baru yang lupa diberi kebijakan sebelum rilis?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API5:2023 Broken Function Level Authorization: https://api-security.owasp.org/editions/2023/en/0xa5-broken-function-level-authorization/
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Access Control: https://owasp.org/www-community/Access_Control
- OWASP Forced Browsing: https://owasp.org/www-community/attacks/Forced_browsing
- OWASP Top 10 2013 — A7 Missing Function Level Access Control: https://github.com/OWASP/Top10/raw/master/2013/OWASP%20Top%2010%20-%202013.pdf
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- CWE-285: Improper Authorization: https://cwe.mitre.org/data/definitions/285.html
- RFC 9110 §15.5.4 (403), §15.5.6 (405), §10.2.1 (Allow): https://www.rfc-editor.org/rfc/rfc9110.html
- RFC 6750 §3.1 — Error Codes: https://www.rfc-editor.org/rfc/rfc6750.html#section-3.1
- OWASP ASVS 5.0.0 — V8 Authorization: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en

Terakhir diverifikasi: 2026-12-24.
