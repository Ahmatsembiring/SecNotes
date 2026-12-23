---
description: "Cara kerja GraphQL, SOAP, dan gRPC, kapan masing-masing dipakai, serta risiko keamanan khas setiap gaya: otorisasi per field dan kompleksitas query pada GraphQL, parser XML pada SOAP, serta metadata dan reflection pada gRPC."
---

# GraphQL, SOAP, dan gRPC

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan
> cara kerja GraphQL, SOAP, dan gRPC dibandingkan REST, (2) menentukan kapan setiap gaya
> cocok dipakai, dan (3) mengidentifikasi kontrol keamanan khas yang dibutuhkan masing-masing.

> **Prasyarat:** [REST dan RESTful API](01-rest-dan-restful.md).

## Mengapa ada banyak gaya API

Setiap gaya API lahir untuk menyelesaikan masalah tertentu. REST unggul dalam
kesederhanaan dan pemanfaatan infrastruktur web. Namun ada kebutuhan lain: client yang
ingin menentukan sendiri bentuk data (GraphQL), integrasi perusahaan dengan kontrak ketat
dan fitur keamanan tingkat pesan (SOAP), atau komunikasi antarlayanan yang sangat efisien
dengan kontrak bertipe kuat (gRPC). Memahami cara kerjanya membuat Anda tahu **di mana**
kontrol keamanan harus ditempatkan — karena tempatnya berbeda-beda.

## GraphQL

### Cara kerja

GraphQL adalah bahasa query untuk API beserta runtime yang menjalankannya. Server
mendefinisikan **schema**: tipe data, field, dan relasinya. Client mengirim satu dokumen
query yang menyebutkan **persis** field yang diinginkan, biasanya melalui satu endpoint
seperti `POST /graphql`.

Tiga jenis operasi:

- **query** — membaca data,
- **mutation** — mengubah data,
- **subscription** — menerima pembaruan berkelanjutan (sering melalui WebSocket).

Contoh query aplikasi Perpustakaan Nusantara untuk layar "Pinjaman Saya":

```http
POST /graphql HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <access-token-fiktif>
Content-Type: application/json

{"query": "query { me { name loans(status: ACTIVE) { dueDate book { title } } } }"}
```

Setiap field di schema dihubungkan ke fungsi **resolver** di server. Ketika query di atas
dijalankan, resolver `me` mencari anggota yang sedang login, resolver `loans` mengambil
pinjamannya, dan resolver `book` mengambil data buku untuk setiap pinjaman.

### Kelebihan dan kekurangan

| Kelebihan | Kekurangan |
|---|---|
| Client mengambil data sesuai kebutuhan dalam satu request (cocok untuk aplikasi mobile dengan jaringan terbatas). | Semua operasi lewat satu endpoint sehingga kontrol berbasis URL (cache, WAF, rate limit per path) kurang efektif. |
| Schema bertipe kuat menjadi dokumentasi yang selalu sinkron. | Satu query dapat memicu banyak pekerjaan di server (relasi bertingkat). |
| Evolusi tanpa versi di URL (field baru ditambah, field lama ditandai deprecated). | Pemantauan lebih sulit karena status code HTTP tidak selalu mencerminkan error di dalam response. |

### Risiko keamanan khas GraphQL

- **Otorisasi harus melekat pada resolver/field, bukan pada endpoint.** Karena semua
  operasi masuk lewat `/graphql`, pemeriksaan "boleh akses endpoint ini?" hampir tidak
  bermakna. Setiap resolver yang mengembalikan objek harus memeriksa hak pemanggil atas
  objek tersebut (API1), dan field sensitif harus memeriksa hak atas properti (API3).
  Hati-hati dengan **jalur alternatif**: data anggota yang dilindungi di `me` bisa saja
  bocor lewat relasi lain, misalnya `book { borrowers { email } }`.
- **Kompleksitas query.** Query bersarang dalam atau yang meminta daftar sangat panjang
  dapat menghabiskan sumber daya. Terapkan batas kedalaman, batas jumlah item, analisis
  biaya (*cost analysis*), dan timeout (API4).
- **Batching dan alias.** GraphQL memungkinkan banyak operasi dalam satu request. Bila rate
  limiting dihitung per request HTTP, satu request bisa berisi ratusan operasi. Hitung
  batas berdasarkan operasi, bukan hanya request.
- **Introspection dan antarmuka eksplorasi.** Introspection memungkinkan client membaca
  seluruh schema. Cheat sheet GraphQL OWASP menyarankan menonaktifkan introspection dan
  antarmuka eksplorasi seperti GraphiQL di produksi bila API tidak ditujukan untuk
  publik. Ingat bahwa menyembunyikan schema **bukan** kontrol akses; otorisasi tetap wajib.
- **Pesan error yang terlalu rinci.** Error GraphQL yang menyertakan detail internal
  (nama tabel, *stack trace*) membocorkan informasi. Kembalikan pesan generik.
- **Status code.** Banyak implementasi GraphQL mengembalikan `200 OK` walaupun response
  berisi array `errors`. Pemantauan dan alerting harus membaca isi response, tidak hanya
  status code.

## SOAP

### Cara kerja

**SOAP** adalah protokol pesan berbasis XML. Versi 1.2 adalah W3C Recommendation (edisi
kedua, April 2007). Setiap pesan dibungkus dalam **Envelope** yang berisi **Header**
(opsional, untuk metadata seperti token keamanan) dan **Body** (isi operasi). Kontrak
layanan biasanya dideskripsikan dengan **WSDL** (Web Services Description Language).

```xml
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">
  <soap:Header>
    <!-- token keamanan tingkat pesan, mis. WS-Security -->
  </soap:Header>
  <soap:Body>
    <GetMemberStatus xmlns="urn:perpustakaan.example:anggota">
      <MemberId>A-1029</MemberId>
    </GetMemberStatus>
  </soap:Body>
</soap:Envelope>
```

Error dilaporkan dalam elemen **Fault** di dalam Body. SOAP banyak ditemui pada
integrasi perusahaan, perbankan, dan sistem pemerintahan yang sudah berjalan lama.

### Kelebihan dan kekurangan

| Kelebihan | Kekurangan |
|---|---|
| Kontrak ketat (WSDL) dan perkakas yang matang | Pesan XML besar dan verbose |
| Standar keamanan tingkat pesan (WS-Security) yang tidak bergantung pada transport | Lebih rumit dipelajari dan diuji |
| Cocok untuk transaksi antarorganisasi dengan kebutuhan formal | Kurang praktis untuk aplikasi mobile modern |

### Risiko keamanan khas SOAP

- **Parser XML.** Parser yang mengizinkan DTD dan entitas eksternal dapat dipaksa membaca
  file lokal atau menghubungi sistem lain (*XML External Entity*). Konfigurasikan parser
  untuk menonaktifkan DTD dan entitas eksternal; lihat OWASP XML External Entity
  Prevention Cheat Sheet.
- **Ukuran dan kompleksitas dokumen.** Dokumen XML yang sangat besar atau bersarang dalam
  menghabiskan memori. Batasi ukuran pesan dan kedalaman.
- **Validasi skema.** Validasi pesan terhadap skema (XSD) sebelum diproses.
- **Keamanan tingkat pesan vs transport.** WS-Security dapat menandatangani dan
  mengenkripsi bagian pesan, tetapi konfigurasinya rumit; kesalahan konfigurasi sering
  membuat tanda tangan tidak benar-benar diverifikasi. Bila tidak ada kebutuhan khusus,
  TLS untuk transport ditambah autentikasi yang jelas sering lebih mudah dikelola dengan benar.

## gRPC

### Cara kerja

**gRPC** adalah framework *remote procedure call* yang berjalan di atas **HTTP/2** dan
memakai **Protocol Buffers** sebagai bahasa definisi antarmuka sekaligus format serialisasi
biner. Kontrak ditulis dalam file `.proto`:

```protobuf
syntax = "proto3";

package perpustakaan.peminjaman.v1;

service LoanService {
  rpc GetLoan (GetLoanRequest) returns (Loan);
  rpc WatchDueDates (WatchRequest) returns (stream DueDateEvent);
}

message GetLoanRequest {
  string loan_id = 1;
}

message Loan {
  string loan_id = 1;
  string book_id = 2;
  string due_date = 3;
}
```

Dari file ini, perkakas gRPC membangkitkan kode client dan server untuk berbagai bahasa.
gRPC mendukung empat pola: unary (satu request–satu response), server streaming, client
streaming, dan bidirectional streaming.

Hal-hal yang berbeda dari REST:

- Pemanggilan berbentuk **method** (`LoanService/GetLoan`), bukan resource + method HTTP.
- gRPC punya **status code sendiri** (misalnya `OK`, `INVALID_ARGUMENT`, `NOT_FOUND`,
  `PERMISSION_DENIED`, `UNAUTHENTICATED`, `RESOURCE_EXHAUSTED`, `UNAVAILABLE`) yang
  dikirim terpisah dari status HTTP.
- Kredensial dan informasi tambahan dikirim sebagai **metadata** (secara teknis berupa
  header HTTP/2).
- Browser tidak dapat memanggil gRPC secara langsung; dibutuhkan varian **gRPC-Web**
  melalui proxy penerjemah.

### Kelebihan dan kekurangan

| Kelebihan | Kekurangan |
|---|---|
| Efisien (biner, HTTP/2, multiplexing) | Tidak dapat dibaca manusia tanpa perkakas |
| Kontrak bertipe kuat dan kode yang dibangkitkan otomatis | Dukungan browser terbatas (butuh gRPC-Web) |
| Streaming dua arah | Infrastruktur (proxy, WAF) harus memahami HTTP/2 dan gRPC |

gRPC paling sering dipakai untuk komunikasi **antar-microservice** di dalam sistem,
sementara REST atau GraphQL melayani client publik. Aplikasi Android dapat memakai gRPC
secara langsung melalui pustaka gRPC untuk Android/Java.

### Risiko keamanan khas gRPC

- **"Internal" tidak sama dengan "tepercaya".** Layanan gRPC antarservice tetap perlu
  autentikasi (misalnya mutual TLS) dan otorisasi per method.
- **Otorisasi per method dan per objek.** Sama seperti REST, `GetLoan` harus memeriksa
  kepemilikan `loan_id`.
- **Batas ukuran pesan dan deadline.** Tetapkan ukuran pesan maksimum dan *deadline*
  untuk setiap panggilan agar satu panggilan lambat tidak menahan sumber daya; stream
  yang tidak dibatasi dapat menghabiskan koneksi.
- **Server reflection.** Fitur reflection memudahkan pengembangan dengan menampilkan
  daftar layanan; nonaktifkan di produksi bila tidak dibutuhkan, dan ingat bahwa
  menyembunyikan daftar layanan bukan pengganti otorisasi.
- **Pemetaan error.** Jangan mengirim detail internal di pesan status; petakan error
  internal ke status gRPC yang generik.

## Membandingkan dengan REST

| Aspek | REST | GraphQL | SOAP | gRPC |
|---|---|---|---|---|
| Unit operasi | Resource + method HTTP | Query/mutation pada schema | Operasi dalam WSDL | Method pada service `.proto` |
| Endpoint | Banyak URL | Umumnya satu | Umumnya satu per layanan | Per method (path `/paket.Service/Method`) |
| Format | Bebas, umumnya JSON | JSON | XML | Protocol Buffers (biner) |
| Kontrak | OpenAPI (opsional) | Schema (wajib) | WSDL | File `.proto` (wajib) |
| Titik otorisasi utama | Per endpoint + per objek | Per resolver/field | Per operasi + per objek | Per method + per objek |
| Pengendalian beban khas | Rate limit per endpoint | Analisis kedalaman/biaya query | Batas ukuran dokumen XML | Batas ukuran pesan, deadline, stream |

Perbandingan lengkap yang juga mencakup WebSocket, webhook, dan SSE ada di artikel
[WebSocket, webhook, dan SSE](03-websocket-webhook-sse.md#perbandingan-seluruh-gaya-komunikasi).

## Kesalahan pemahaman umum

- **"GraphQL lebih aman karena client hanya mendapat field yang diminta."** Client dapat
  meminta field apa pun yang ada di schema. Yang membatasi adalah otorisasi di resolver.
- **"Mematikan introspection membuat GraphQL aman."** Hanya menyulitkan penjelajahan;
  query tetap dapat dikirim.
- **"SOAP otomatis aman karena ada WS-Security."** WS-Security harus dikonfigurasi dan
  diverifikasi dengan benar; tanpa itu, ia tidak memberi perlindungan.
- **"gRPC itu internal, jadi tidak perlu autentikasi."** Satu layanan yang dikompromikan
  dapat memanggil layanan lain bila tidak ada autentikasi antarlayanan.

## Poin kunci

> **Poin kunci:** GraphQL memindahkan titik otorisasi ke resolver dan menuntut pembatasan
> kompleksitas query; SOAP menuntut parser XML yang dikonfigurasi aman dan validasi skema;
> gRPC menuntut autentikasi antarlayanan, otorisasi per method, serta batas ukuran pesan
> dan deadline. Apa pun gayanya, otorisasi objek dan properti tetap dilakukan di server.

## Pertanyaan evaluasi

1. Mengapa rate limiting yang dihitung per request HTTP kurang efektif untuk GraphQL?
   Usulkan alternatifnya.
2. Pada schema Perpustakaan Nusantara, field `email` anggota dilindungi pada query `me`,
   tetapi tidak pada relasi `book { borrowers { ... } }`. Apa jenis risiko ini dan di mana
   perbaikannya?
3. Konfigurasi parser XML apa yang wajib diperhatikan pada layanan SOAP, dan mengapa?
4. Sebutkan dua perbedaan cara gRPC melaporkan error dibandingkan REST.
5. Tim Anda ingin mengekspos layanan gRPC internal langsung ke aplikasi Android. Kontrol
   apa saja yang perlu ditinjau terlebih dahulu?

## Referensi

- GraphQL Specification (rilis terbaru: September 2026): https://spec.graphql.org/
- OWASP GraphQL Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html
- SOAP Version 1.2 Part 1: Messaging Framework (Second Edition), W3C Recommendation 27 April 2007: https://www.w3.org/TR/soap12/
- OWASP Web Service Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Web_Service_Security_Cheat_Sheet.html
- OWASP XML External Entity Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
- gRPC — Introduction to gRPC: https://grpc.io/docs/what-is-grpc/introduction/
- gRPC — Status codes: https://grpc.io/docs/guides/status-codes/
- Protocol Buffers: https://protobuf.dev/
- OWASP API Security Top 10 (2023) — API4 Unrestricted Resource Consumption: https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption

Terakhir diverifikasi: 2026-12-23.
