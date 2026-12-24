---
description: "Kuis Modul 06 — Authorization: PEP dan PDP, scope OAuth vs izin pengguna, model ACL/RBAC/ABAC/ReBAC, 403 vs 404, tenant dari token, ID acak, query scoping, dan DTO untuk otorisasi properti."
related:
  - api-security/06-authorization/01-model-otorisasi-rbac-abac.md
  - api-security/06-authorization/02-otorisasi-sisi-server.md
---

# Kuis 06 — Authorization

Kuis ini menguji pemahaman Modul 06. Materi yang diuji:
[Model otorisasi: RBAC dan ABAC](../06-authorization/01-model-otorisasi-rbac-abac.md) dan
[Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md).

```quiz
id: api-m06-q01
type: single
level: dasar
question: "Dalam arsitektur otorisasi, apa peran Policy Enforcement Point (PEP) dan Policy Decision Point (PDP)?"
options:
  - text: "PEP mencegat request dan menegakkan keputusan; PDP mengevaluasi kebijakan dan membuat keputusan izinkan atau tolak."
    correct: true
    why: "Pemisahan ini membuat kebijakan terpusat di PDP, sementara PEP memastikan setiap request benar-benar diperiksa."
  - text: "PEP menyimpan kata sandi; PDP menyimpan token."
    why: "Keduanya bukan komponen penyimpanan kredensial."
  - text: "PEP dan PDP adalah nama lain untuk authorization server OAuth."
    why: "Authorization server menerbitkan token; PEP dan PDP memutuskan akses ke resource."
  - text: "PDP hanya ada di client, sedangkan PEP di server."
    why: "Keputusan otorisasi tidak boleh dibuat di client."
explanation: "Pola PEP dan PDP membantu mewujudkan kebijakan terpusat dengan prinsip deny by default."
```

```quiz
id: api-m06-q02
type: truefalse
level: menengah
statement: "Token dengan scope `loan:read` berarti pemegangnya boleh membaca semua pinjaman yang ada di sistem."
answer: false
explanation: "Scope membatasi apa yang boleh dilakukan client atas nama pengguna. Scope bukan izin atas semua objek. Server tetap memeriksa bahwa pinjaman yang diminta milik pengguna tersebut atau boleh diakses olehnya."
```

```quiz
id: api-m06-q03
type: matching
level: dasar
question: "Cocokkan model otorisasi dengan cara kerjanya."
pairs:
  - left: "ACL"
    right: "Daftar izin yang melekat pada setiap objek"
  - left: "RBAC"
    right: "Izin diberikan melalui peran yang dimiliki subjek"
  - left: "ABAC"
    right: "Keputusan berdasarkan atribut subjek, objek, aksi, dan lingkungan"
  - left: "ReBAC"
    right: "Keputusan berdasarkan relasi antarentitas"
explanation: "Sistem nyata sering menggabungkan model, misalnya RBAC untuk fungsi dan atribut cabang atau kepemilikan untuk objek."
```

```quiz
id: api-m06-q04
type: http
level: menengah
question: "Anggota M-77 meminta pinjaman L-2042 milik M-81 dan menerima response berikut. Apa masalahnya?"
code: |
  HTTP/1.1 403 Forbidden
  Content-Type: application/problem+json
  Cache-Control: no-store

  {"type": "about:blank", "title": "Forbidden", "status": 403, "detail": "Pinjaman L-2042 milik anggota M-81."}
lang: http
options:
  - text: "Response mengungkap keberadaan pinjaman dan pemiliknya; lebih aman menjawab `404` yang identik dengan objek yang tidak ada, lalu mencatat `authz_fail` di log."
    correct: true
    why: "RFC 9110 mengizinkan `404` untuk menyembunyikan keberadaan resource. Detail penolakan cukup ada di log internal."
  - text: "Tidak ada masalah karena status `403` sudah benar."
    why: "Status-nya dapat diterima, tetapi `detail` membocorkan informasi tentang anggota lain."
  - text: "Seharusnya `200 OK` agar client tidak bingung."
    why: "Mengembalikan data milik orang lain adalah pelanggaran otorisasi objek."
  - text: "Seharusnya `500` karena terjadi kesalahan."
    why: "Penolakan otorisasi adalah perilaku yang benar, bukan error server."
explanation: "Pilihan `403` atau `404` adalah keputusan desain yang didokumentasikan. Yang penting, response tidak membocorkan informasi objek orang lain."
```

```quiz
id: api-m06-q05
type: case
level: lanjut
question: "Desain mana yang paling tepat untuk API multi-tenant?"
scenario: "API perpustakaan melayani beberapa institusi. Setiap request membawa header `X-Tenant-Id` yang dipakai backend untuk memilih data institusi. Token pengguna juga memuat klaim institusi."
options:
  - text: "Mengambil tenant dari klaim token yang sudah diverifikasi, dan menolak atau mengabaikan tenant yang dinyatakan client di header."
    correct: true
    why: "Tenant adalah bagian dari identitas dan hak akses, sehingga harus berasal dari sumber yang diverifikasi server."
  - text: "Memakai header bila ada, dan klaim token bila header kosong."
    why: "Client dapat mengisi header dengan tenant lain sehingga membaca data institusi lain."
  - text: "Mengenkripsi header `X-Tenant-Id` dengan Base64."
    why: "Base64 adalah encoding, bukan enkripsi, dan tidak membuktikan apa pun."
  - text: "Memisahkan tenant hanya di tampilan frontend."
    why: "Pemisahan di frontend tidak mencegah request langsung ke API."
explanation: "Data yang menentukan hak akses diambil dari kredensial terverifikasi, bukan dari request."
```

```quiz
id: api-m06-q06
type: truefalse
level: dasar
statement: "Memakai ID acak seperti UUID untuk objek sudah cukup menggantikan pemeriksaan otorisasi tingkat objek."
answer: false
explanation: "ID yang sulit ditebak hanya lapisan tambahan. ID dapat bocor melalui log, URL yang dibagikan, atau response lain. Pemeriksaan kepemilikan tetap wajib pada setiap request."
```

```quiz
id: api-m06-q07
type: single
level: menengah
question: "Apa manfaat *query scoping*, misalnya mengambil pinjaman dengan syarat ID pinjaman **dan** ID pemilik sekaligus?"
options:
  - text: "Kepemilikan ditegakkan di lapisan akses data, sehingga objek milik orang lain tidak pernah dimuat."
    correct: true
    why: "Objek yang tidak memenuhi syarat kepemilikan tidak ditemukan, sehingga response alami menjadi `404`."
  - text: "Query menjadi lebih cepat sehingga otorisasi tidak diperlukan."
    why: "Kecepatan bukan tujuannya; query scoping adalah bentuk otorisasi itu sendiri."
  - text: "Client dapat memilih pemilik yang ingin dibaca datanya."
    why: "ID pemilik diambil dari token, bukan dari pilihan client."
  - text: "Basis data otomatis mengenkripsi kolom pemilik."
    why: "Query scoping tidak berhubungan dengan enkripsi."
explanation: "Query scoping melengkapi kebijakan terpusat untuk otorisasi tingkat objek."
```

```quiz
id: api-m06-q08
type: http
level: menengah
question: "Anggota mengirim request berikut ke endpoint ubah profil. Bagaimana server seharusnya bersikap?"
code: |
  PATCH /v1/members/me HTTP/1.1
  Host: api.perpustakaan.example
  Authorization: Bearer <token-akses-M-77>
  Content-Type: application/json

  {"displayName": "Rina", "role": "admin"}
lang: http
options:
  - text: "Menolak request dengan `422` karena `role` tidak ada di daftar properti yang boleh diubah anggota, lalu mencatat `input_validation_fail`."
    correct: true
    why: "DTO dengan allow-list properti mencegah perubahan properti yang tidak boleh ditulis pemanggil."
  - text: "Menyimpan kedua properti karena anggota sedang mengubah profilnya sendiri."
    why: "Kepemilikan objek tidak berarti semua propertinya boleh ditulis."
  - text: "Menyimpan `displayName` dan `role` bila nilai `role` valid."
    why: "Nilai yang valid tetap tidak boleh diubah oleh pemanggil yang tidak berhak."
  - text: "Mengembalikan `401` agar pengguna login ulang."
    why: "Masalahnya bukan autentikasi, melainkan otorisasi tingkat properti."
explanation: "Sebagian API memilih mengabaikan properti asing. Menolak dengan jelas lebih mudah dideteksi dan diuji."
```

Terakhir diverifikasi: 2026-12-24.
