---
description: "DNS, IP, port, TCP, TLS, dan HTTP dari sudut pandang pembela: data yang terlihat di jaringan, di server, dan yang tidak tercatat di mana pun."
moduleId: A2
competency: "Menelusuri permintaan lewat DNS, TCP, TLS, dan HTTP serta menyebutkan data yang terlihat dan yang tidak."
level: A
prerequisites: [A1]
readMinutes: 16
practiceMinutes: 50
tools: ["Tabel di browser"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "RFC 9110; RFC 8446; RFC 9849 (Encrypted Client Hello)"
verified: 2026-12-24
evidence: "Diagram permintaan dan tabel fakta menurut titik pengamatan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md
  - api-security/01-fundamentals/04-siklus-request-response-dan-state.md
---

# A2 — Perjalanan permintaan: apa yang terlihat di tiap lapisan

Seorang dosen bertanya, "Tim jaringan bisa melihat nilai mahasiswa lewat Wi-Fi kampus, bukan?" Tim aplikasi di sebelahnya bertanya hal lain: "Portal lambat. Salah jaringan atau server?"

**Coba jawab keduanya dalam satu kalimat masing-masing.** Tandai bagian yang Anda tebak.

<details><summary>Bandingkan jawaban Anda

Pada HTTPS yang berjalan normal, isi halaman terenkripsi, tetapi alamat tujuan, waktu, ukuran, dan biasanya nama situs tetap terlihat. Untuk kelambatan, data yang dibutuhkan adalah lama tiap tahap. Tanpa itu, "jaringan" dan "server" sama-sama tebakan.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) mengurutkan DNS, TCP, TLS, dan HTTP, (2) menghitung lama tiap tahap, (3) menyebutkan fakta yang terlihat di jaringan dan di server, (4) menulis data yang tidak tersedia tanpa menebak.

> **Prasyarat:** [A1](../01-fondasi/a1-peran-aset-dan-risiko.md).  Membaca sekitar 16 menit; praktik sekitar 50 menit. Keduanya perkiraan penulis.

## Empat tahap, empat jenis bukti

Rincian cara kerja koneksi sudah tersedia di [Dari domain ke koneksi aman](../../api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md). Di sini kita memakai urutan yang sama untuk satu tujuan: mengetahui **bukti apa yang ditinggalkan** tiap tahap.

```mermaid
sequenceDiagram
    participant K as Klien 10.20.14.87
    participant D as Resolver DNS
    participant S as Server portal
    K->>D: Alamat portal.arunika.example?
    D-->>K: 203.0.113.20
    K->>S: TCP SYN ke port 443
    S-->>K: SYN-ACK
    K->>S: ACK, lalu TLS ClientHello
    S-->>K: Sertifikat dan kunci sesi
    K->>S: GET /nilai/semester (terenkripsi)
    S-->>K: 200 OK (terenkripsi)
```

Versi teks: klien menanyakan alamat ke resolver, membuka koneksi TCP dengan tiga langkah, menegosiasikan TLS, lalu mengirim permintaan HTTP di dalam saluran terenkripsi.

| Tahap | Yang terlihat di jaringan | Yang dicatat server | Bukti yang sering hilang |
|---|---|---|---|
| **DNS** (nama → alamat) | Nama yang ditanyakan, jawaban, penanya | Tidak ada di log aplikasi | Pertanyaan lewat DNS terenkripsi atau jawaban dari cache |
| **TCP** (saluran andal antar port) | IP, port, ukuran, lama, cara berakhir | IP dan port klien | Siapa orang di balik IP |
| **TLS** (enkripsi dan identitas server) | Versi, ukuran, biasanya nama server (SNI) | Versi dan cipher bila dicatat | Isi percakapan |
| **HTTP** (permintaan dan respons) | Tidak terbaca | Method, path, status, durasi, ID permintaan | Isi yang sengaja tidak dicatat |

**Port** adalah nomor pintu layanan pada sebuah alamat. 443 lazim untuk HTTPS, tetapi nomor port tidak membuktikan protokolnya. **SNI** (*Server Name Indication*) adalah nama situs yang dikirim klien di awal TLS. Encrypted Client Hello ([RFC 9849](https://www.rfc-editor.org/info/rfc9849), 2026) menyembunyikannya bila klien dan server mendukung.

> **Analogi:** surat dalam amplop tertutup. Petugas pos melihat alamat, cap waktu, dan tebalnya. Isi surat tidak. Batas analoginya: pada koneksi terenkripsi, pola ukuran dan waktu dari banyak paket tetap dapat memberi petunjuk, dan perangkat yang memasang sertifikat pemeriksa milik organisasi dapat membuka "amplop" itu.

## Contoh dikerjakan: di mana waktunya habis?

Satu permintaan dicatat relatif terhadap awal (data latihan):

| Tahap | Mulai (ms) | Selesai (ms) | Lama (ms) |
|---|---|---|---|
| DNS | 0 | 24 | 24 |
| TCP | 24 | 46 | 22 |
| TLS | 46 | 91 | 45 |
| HTTP | 91 | 312 | 221 |

1. **Hitung** lama = selesai − mulai. Satuannya milidetik.
2. **Bandingkan.** HTTP memakan 221 dari 312 ms.
3. **Tafsirkan dengan hati-hati.** Tahap HTTP berisi waktu proses server *dan* pengiriman isi. Untuk memisahkannya perlu waktu byte pertama respons.
4. **Batasi.** Ini satu permintaan dari satu tempat. Keluhan umum memerlukan sampel lebih banyak.

Fakta: HTTP paling lama. Dugaan: server memproses lambat. Belum diketahui: apakah pengguna lain mengalami hal sama.

## Alamat IP bukan orang

Satu IP publik dapat mewakili ribuan perangkat di belakang **NAT** (penerjemahan alamat). Satu orang dapat memakai beberapa IP dalam sehari. Alamat pada log juga dapat berupa proxy atau load balancer. Karena itu tulis "permintaan dari 203.0.113.77", bukan "pelaku di 203.0.113.77".

Header seperti `X-Forwarded-For` dapat diisi klien. Percayai hanya nilai yang ditambahkan proxy milik Anda sendiri.

## Dari bukti ke keputusan

| Pertanyaan | Mulai dari |
|---|---|
| Apakah klien menemukan alamat yang benar? | Log DNS |
| Apakah koneksi terbentuk? | Metadata TCP, log firewall |
| Halaman apa yang diminta dan berhasil? | Log server ([arti status code](../../http-reference/status-codes/INDEX.md)) |
| Siapa penggunanya? | Log autentikasi, dihubungkan lewat ID sesi tersamar |

Bila sumber yang tepat tidak ada, tulis itu sebagai keterbatasan. Sumber lain yang "hampir menjawab" sering menghasilkan kesimpulan yang salah.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| "HTTPS berarti semuanya tersembunyi" | Tujuan, waktu, dan ukuran tetap terlihat | Sebutkan per lapisan | Data sensitif muncul di URL atau DNS |
| "IP ini milik pelaku" | NAT, proxy, dan IP dinamis | Tulis sebagai alamat asal menurut log | Ada permintaan identifikasi orang: serahkan ke koordinator dan bagian hukum |
| Menyimpulkan dari satu permintaan | Satu sampel tidak mewakili layanan | Bandingkan dengan waktu dan pengguna lain | Banyak sampel menunjukkan pola sama |

## Tugas terpandu dan mandiri

**Terpandu:** di browser Anda, buka alat pengembang (F12), tab **Network**, muat situs milik Anda atau situs dokumentasi publik, lalu buka rincian *Timing* pada satu permintaan. Cocokkan istilahnya dengan tabel di atas. Jangan menyalin cookie atau token ke catatan. **Mandiri:** kerjakan lab berikut.

- **[BT-A2 — Perjalanan satu permintaan portal](/blue-team/lab/bt-a2)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa yang masih dapat diketahui dari koneksi HTTPS tanpa membuka enkripsinya?
2. Log server menunjukkan status 200, tetapi pengguna berkata halaman kosong. Mungkinkah?
3. Mengapa DNS tetap berguna walaupun semua situs memakai HTTPS?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada dosen tadi apa yang bisa dan tidak bisa dilihat tim jaringan.

<details><summary>Kunci dan alasannya

1. IP dan port, waktu, lama, jumlah byte, cara koneksi berakhir, dan biasanya nama server dari SNI atau DNS. Path, isi, cookie, dan status tidak.
2. Mungkin. Status 200 berarti server menjawab berhasil menurut dirinya. Isi dapat kosong, skrip di browser dapat gagal, atau respons dapat terpotong di jalan. Perlu data dari sisi klien.
3. Karena menunjukkan nama yang dicari dan kapan. Batasnya: nama yang ditanyakan belum tentu dikunjungi, dan DNS terenkripsi dapat menghilangkan visibilitas itu.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: apa yang terlihat, apa yang terenkripsi, dan pengecualiannya.

</details>

## Ringkasan keputusan

- Tentukan lapisan dulu, lalu pilih sumber bukti.
- Pisahkan yang terlihat, yang tercatat, dan yang tidak tersedia.
- IP menunjukkan alamat jaringan. Mengaitkannya dengan orang memerlukan bukti lain.

**Berikutnya:** [A3](../01-fondasi/a3-windows-dan-linux.md).

## Bacaan beranotasi

- [RFC 9110, HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110). Standar arti method, status, dan header.
- [RFC 8446, TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446). Standar TLS. Baca bagian handshake untuk mengetahui apa yang sudah terenkripsi.
- [RFC 9849, TLS Encrypted Client Hello](https://www.rfc-editor.org/info/rfc9849). Alasan nama server tidak selalu terlihat.
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html). Rekomendasi komunitas tentang data yang dicatat dan yang dikecualikan.

Semua tautan di atas diakses 24 Desember 2026.
