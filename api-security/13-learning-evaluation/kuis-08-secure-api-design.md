---
description: "Kuis Modul 08 — Secure API Design: desain tidak aman vs implementasi cacat, prinsip Saltzer dan Schroeder, threat modeling empat pertanyaan, nilai turunan yang dihitung server, serta Security Requirement, readOnly, dan versi patch di OpenAPI 3.2."
related:
  - api-security/08-secure-api-design/01-prinsip-desain-api-aman.md
  - api-security/08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md
---

# Kuis 08 — Secure API Design

Kuis ini menguji pemahaman Modul 08. Materi yang diuji:
[Prinsip desain API yang aman](../08-secure-api-design/01-prinsip-desain-api-aman.md) dan
[Membaca dokumentasi API dan OpenAPI](../08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md).

```quiz
id: api-m08-q01
type: single
level: dasar
question: "Menurut OWASP Top 10:2025 kategori A06 Insecure Design, apa perbedaan desain tidak aman dan implementasi yang cacat?"
options:
  - text: "Desain tidak aman berarti kontrol yang dibutuhkan tidak pernah dirancang, sehingga tidak dapat diperbaiki oleh implementasi yang sempurna."
    correct: true
    why: "Halaman A06:2025 menyatakan bahwa desain tidak aman tidak dapat diperbaiki oleh implementasi yang sempurna, sedangkan desain yang aman masih dapat memiliki cacat implementasi."
  - text: "Keduanya sama, hanya berbeda istilah."
    why: "OWASP secara eksplisit membedakan keduanya karena cara menemukan dan memperbaikinya berbeda."
  - text: "Implementasi cacat selalu lebih berbahaya daripada desain tidak aman."
    why: "Tingkat bahaya bergantung pada kasusnya; yang membedakan adalah sumber masalahnya."
  - text: "Desain tidak aman hanya dapat ditemukan melalui pengujian penetrasi."
    why: "Desain tidak aman paling efektif ditemukan lebih awal melalui threat modeling dan review desain."
explanation: "Threat modeling dan review desain mencegah kelemahan desain sebelum kode ditulis."
```

```quiz
id: api-m08-q02
type: matching
level: menengah
question: "Cocokkan prinsip desain Saltzer dan Schroeder (1975) dengan wujudnya pada API."
pairs:
  - left: "Fail-safe defaults"
    right: "Setiap rute ditolak kecuali diizinkan secara eksplisit"
  - left: "Complete mediation"
    right: "Otorisasi objek diperiksa pada setiap request"
  - left: "Least privilege"
    right: "Token hanya membawa scope yang dibutuhkan"
  - left: "Open design"
    right: "Keamanan tidak bergantung pada URL admin yang dirahasiakan"
  - left: "Economy of mechanism"
    right: "Satu modul otorisasi terpusat yang mudah dianalisis"
explanation: "Prinsip berusia puluhan tahun ini tetap menjadi dasar praktik seperti deny by default dan otorisasi per objek."
```

```quiz
id: api-m08-q03
type: truefalse
level: menengah
statement: "Menandai properti `role` dengan `readOnly: true` di skema OpenAPI sudah cukup untuk mencegah client mengubah peran pengguna."
answer: false
explanation: "OpenAPI 3.2.1 menyatakan `readOnly` dan `writeOnly` adalah anotasi, karena JSON Schema tidak mengetahui bagaimana data dipakai. Server tetap harus menolak properti itu, misalnya dengan skema request terpisah dan `additionalProperties: false`."
```

```quiz
id: api-m08-q04
type: single
level: menengah
question: "Apa makna persyaratan keamanan berikut pada sebuah operasi OpenAPI?"
code: |
  security:
    - {}
    - perpustakaanOAuth: [catalog:read]
lang: yaml
options:
  - text: "Operasi dapat dipanggil secara anonim, atau dengan token OAuth ber-scope `catalog:read`."
    correct: true
    why: "Beberapa entri di daftar berarti ATAU, dan objek kosong `{}` menyatakan akses anonim didukung."
  - text: "Operasi wajib memenuhi akses anonim dan token OAuth sekaligus."
    why: "Logika DAN berlaku untuk beberapa skema di dalam satu objek, bukan untuk beberapa entri di daftar."
  - text: "Operasi tidak dapat dipanggil sama sekali."
    why: "Objek kosong tidak berarti larangan."
  - text: "Spesifikasi ini otomatis menolak request tanpa token di server."
    why: "OpenAPI hanya mendeskripsikan persyaratan; penegakannya dilakukan gateway dan kode server."
explanation: "Saat review, periksa setiap `{}` untuk memastikan akses anonim memang disengaja."
```

```quiz
id: api-m08-q05
type: single
level: lanjut
question: "Apa makna persyaratan keamanan berikut?"
code: |
  security:
    - perpustakaanOAuth: [staff:reports]
      stafMtls: []
lang: yaml
options:
  - text: "Request harus memenuhi kedua skema: token OAuth dengan scope `staff:reports` dan sertifikat client mTLS."
    correct: true
    why: "Beberapa skema di dalam satu Security Requirement Object berarti semuanya wajib terpenuhi."
  - text: "Request cukup memenuhi salah satu skema."
    why: "Logika ATAU berlaku untuk entri berbeda di dalam daftar, bukan skema di dalam satu objek."
  - text: "mTLS hanya dipakai bila token OAuth tidak ada."
    why: "Tidak ada urutan cadangan dalam definisi ini."
  - text: "Persyaratan ini hanya berlaku untuk dokumentasi dan tidak berarti apa pun."
    why: "Persyaratan ini mendeskripsikan kontrak yang harus ditegakkan server."
explanation: "Membedakan logika DAN dan ATAU penting untuk membaca kontrak keamanan dengan benar."
```

```quiz
id: api-m08-q06
type: http
level: menengah
question: "Desain endpoint berikut memiliki masalah apa?"
code: |
  PATCH /v1/loans/L-2041 HTTP/1.1
  Host: api.perpustakaan.example
  Authorization: Bearer <token-akses-M-77>
  Content-Type: application/json

  {"dueDate": "2027-03-01"}
lang: http
options:
  - text: "Client menentukan nilai turunan, yaitu tanggal jatuh tempo; lebih aman memodelkan aksi sebagai `POST /v1/loans/{loanId}/renewals` dengan tanggal baru dihitung server."
    correct: true
    why: "Aturan perpanjangan tetap berada di server, dan risiko API3 berkurang karena client tidak menulis properti turunan."
  - text: "Seharusnya memakai `PUT` karena lebih aman daripada `PATCH`."
    why: "Pilihan method tidak menyelesaikan masalah bahwa client menentukan nilai yang seharusnya dihitung server."
  - text: "Tidak ada masalah selama tanggal divalidasi formatnya."
    why: "Tanggal yang formatnya valid tetap dapat melanggar aturan bisnis perpanjangan."
  - text: "Masalahnya hanya karena ID pinjaman ada di URL."
    why: "ID di URL lazim; yang penting otorisasi objek diperiksa."
explanation: "Memodelkan aksi sebagai resource adalah teknik desain untuk menjaga aturan bisnis tetap di server."
```

```quiz
id: api-m08-q07
type: truefalse
level: dasar
statement: "Menurut OpenAPI Specification, alat (tooling) tidak membedakan dokumen berversi 3.2.0 dan 3.2.1 karena versi patch tidak menambah fitur."
answer: true
explanation: "Spesifikasi menyatakan bahwa versi patch tidak seharusnya dipertimbangkan oleh tooling. Versi patch hanya memperbaiki atau memperjelas dokumen."
```

```quiz
id: api-m08-q08
type: case
level: lanjut
question: "Langkah pertama mana yang paling tepat?"
scenario: "Tim DompetKu akan membangun fitur transfer saldo antarpengguna dan ingin menjalankan threat modeling. Seorang anggota tim langsung mengusulkan daftar kontrol: WAF, enkripsi, dan rate limit."
options:
  - text: "Menjawab dulu 'Apa yang sedang dikerjakan?' dengan memodelkan sistem: aliran data, penyimpanan, proses, dan batas kepercayaan."
    correct: true
    why: "Kerangka empat pertanyaan dimulai dari model sistem. Tanpa model, ancaman dan kontrol yang dipilih tidak terarah."
  - text: "Langsung memasang semua kontrol yang diusulkan."
    why: "Kontrol tanpa analisis dapat melewatkan ancaman penting, misalnya otorisasi dompet sumber."
  - text: "Menunggu sampai fitur selesai, lalu melakukan pengujian."
    why: "Kelemahan desain lebih murah dicegah sebelum implementasi."
  - text: "Mencocokkan fitur dengan satu kategori STRIDE saja."
    why: "STRIDE dipakai sebagai pemicu pertanyaan untuk keenam kategori, bukan memilih satu."
explanation: "Empat pertanyaan threat modeling: apa yang dikerjakan, apa yang dapat salah, apa yang akan dilakukan, dan apakah sudah cukup baik."
```

Terakhir diverifikasi: 2026-12-24.
