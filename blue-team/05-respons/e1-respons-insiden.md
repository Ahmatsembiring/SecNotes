---
description: "Menyatakan insiden, peran dan otoritas, cakupan, containment, komunikasi, kriteria penutupan, dan tinjauan pascainsiden."
moduleId: E1
competency: "Mencatat keputusan insiden, memisahkan cakupan yang terbukti dari dugaan, dan menulis pembaruan untuk manajemen."
level: E
prerequisites: [C3, D4]
readMinutes: 22
practiceMinutes: 90
tools: ["Tabel di browser"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "NIST SP 800-61 Rev. 3 (April 2025); UU Nomor 27 Tahun 2022"
verified: 2026-12-24
evidence: "Log keputusan, pernyataan cakupan, dan pembaruan manajemen."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/12-case-studies/01-studi-kasus-perpustakaan-digital.md
---

# E1 — Respons insiden: keputusan, cakupan, dan komunikasi

Tiga dosen melihat nilai yang bukan haknya. Media sosial menyebut email juga bocor. Pimpinan meminta pernyataan dalam sepuluh menit.

**Tulis dua kalimat** yang berani Anda kirim sekarang.

<details><summary>Bandingkan jawaban Anda

Contoh: "Kami menerima laporan bahwa sebagian nilai dapat dilihat pihak yang tidak berhak dan sedang memeriksanya. Fitur nilai sedang ditinjau untuk dibatasi; kabar berikutnya pukul 08.40." Klaim tentang email tidak dimasukkan sebagai fakta. Tulis bahwa klaim itu sedang diperiksa hanya bila ditanya.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menentukan kapan insiden dinyatakan, (2) memisahkan cakupan menurut kepastian, (3) mencatat keputusan dan pemutusnya, (4) menulis pembaruan yang jujur.

> **Prasyarat:** [C3](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md), [D4](../04-deteksi/d4-sensor-endpoint-dan-integritas.md).  Membaca sekitar 22 menit; praktik sekitar 90 menit. Keduanya perkiraan penulis.

## Insiden adalah keputusan

Sebuah alert berubah menjadi insiden ketika seseorang yang berwenang menyatakan demikian berdasarkan kriteria. Contoh kriteria (asumsi latihan):

| Tingkat | Kriteria | Pemutus | Pembaruan |
|---|---|---|---|
| Rendah | Satu akun, tanpa data sensitif | Analis senior | Harian |
| Sedang | Data internal terbuka, dampak terbatas | Koordinator insiden | Tiap 2 jam |
| Tinggi | Data pribadi, akun istimewa, atau layanan utama | Koordinator dan pimpinan TI | Tiap 30 menit |

Menyatakan insiden lebih awal lalu menurunkannya lebih murah daripada terlambat. Keduanya dicatat.

[SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) menyusun rekomendasi menurut fungsi CSF 2.0: persiapan berada pada Govern, Identify, dan Protect; penanganan pada Detect, Respond, dan Recover; pelajaran kembali memperbaiki semuanya.

```mermaid
flowchart LR
    A[Laporan atau alert] --> V[Verifikasi]
    V --> N{Kriteria terpenuhi?}
    N -- ya --> D[Nyatakan insiden dan peran]
    D --> C[Batasi dampak]
    C --> E[Hilangkan penyebab]
    E --> R[Pulihkan dan validasi]
    R --> L[Tinjauan dan perbaikan]
    D --> K[Komunikasi berkala]
    C --> K
    R --> K
    D --> B[Jaga bukti]
    C --> B
```

Versi teks: verifikasi, nyatakan, batasi dampak, hilangkan penyebab, pulihkan, lalu tinjau. Komunikasi dan penjagaan bukti berjalan sepanjang waktu. Dalam praktik langkahnya berulang ketika cakupan berubah.

> **Analogi:** kepala regu pemadam tidak memegang selang. Ia melihat keseluruhan, membagi tugas, dan mencatat. Batas analoginya: api terlihat, sedangkan cakupan insiden siber harus disimpulkan dari bukti yang tidak lengkap.

## Lima peran

Koordinator memimpin. Penyelidik mengumpulkan bukti. Pemilik layanan memutuskan perubahan layanan. Komunikasi menyetujui pesan. Pencatat menjaga log keputusan. Bila tim kecil, gabungkan pencatat dengan komunikasi; jangan bebankan pencatatan kepada koordinator yang sedang mengambil keputusan.

## Cakupan bertingkat

| Terkonfirmasi | Diduga | Belum diperiksa |
|---|---|---|
| Ada bukti langsung | Ada alasan, bukti belum cukup | Belum ada data |

Rumor masuk ke daftar pertanyaan. Cakupan boleh mengecil atau membesar; tulis bukti yang mengubahnya.

## Containment: batasi dampak

| Pilihan | Keuntungan | Biaya | Cocok bila |
|---|---|---|---|
| Matikan satu fitur | Layanan lain tetap jalan | Fitur tidak tersedia | Celah terlokalisasi |
| Nonaktifkan akun **dan** cabut sesi | Akses berhenti | Pemilik akun terganggu | Akun disalahgunakan |
| Isolasi host | Menahan penyebaran | Bukti di memori dapat berubah | Host menjalankan proses tak dikenal |
| Matikan layanan | Dampak berhenti total | Gangguan besar | Kerugian melebihi biaya henti |

Menonaktifkan akun tidak selalu memutus sesi yang terbuka. Tanyakan keduanya. Sebelum mengubah apa pun, tanyakan bukti apa yang akan hilang.

## Contoh dikerjakan: satu baris log keputusan

| Kolom | Isi |
|---|---|
| Waktu | 08.38 WIB |
| Keputusan | Fitur nilai dimatikan |
| Alasan | Pemeriksaan hak akses tidak berjalan sejak CHG-0650 (bukti I103) |
| Pilihan yang ditolak | Mematikan seluruh portal; KRS masih berjalan |
| Pemutus | Pemilik layanan p_02 |
| Pemilik tindakan | Unit TI Aplikasi |
| Tinjau ulang | 09.15 WIB atau bila rilis dikembalikan |

Kolom "pilihan yang ditolak" sering dilupakan, padahal itulah yang ditanyakan saat tinjauan.

## Pembaruan untuk manajemen

Susun: **dampak, tindakan, yang belum diketahui, keputusan yang diminta, waktu berikutnya.** Tulis tanpa istilah teknis yang tidak perlu. Jangan memberi angka yang belum dihitung; tulis "masih dihitung".

Pemberitahuan kepada orang terdampak atau lembaga diputuskan bagian hukum. [UU PDP](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022) memuat kewajiban ketika terjadi kegagalan pelindungan data pribadi, termasuk tenggat. Tugas Anda menyediakan kapan diketahui, data apa, berapa orang, dan tindakan yang diambil.

## Menutup dan belajar

Tutup bila penyebab ditangani dan diuji, cakupan selesai atau batasnya dinyatakan, pemberitahuan diputuskan, dan pemantauan tambahan berjalan. Tinjauan pascainsiden mencari kondisi yang memungkinkan kesalahan, bukan orang yang bersalah. Setiap perbaikan memiliki pemilik dan tenggat. Lihat contohnya pada [studi kasus publik](../08-studi-kasus/INDEX.md).

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Menunggu bukti lengkap sebelum menyatakan insiden | Dampak terus bertambah | Pakai kriteria; nyatakan lalu sesuaikan | Data pribadi atau akun istimewa terlibat |
| Mengumumkan jumlah korban sementara | Angka berubah dan kepercayaan turun | Tulis "masih dihitung" beserta jadwal | Pihak luar meminta angka |
| Menganggap akun dinonaktifkan = akses berhenti | Sesi lama bertahan | Cabut sesi dan token, lalu periksa akses terakhir | Akses terlihat setelah containment |

## Tugas terpandu dan mandiri

**Terpandu:** ubah pembaruan ini menjadi versi yang lebih baik: "Sistem kena hack, kami sedang perbaiki." Pakai lima bagian di atas. **Mandiri:** jalankan lab bersama dua teman; satu orang membuka informasi satu per satu.

- **[BT-E1 — Rapat insiden yang bergerak](/blue-team/lab/bt-e1)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Siapa yang memutuskan layanan dimatikan?
2. Bagaimana menangani informasi dari media sosial?
3. Apa tanda tinjauan pascainsiden yang buruk?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada pimpinan mengapa Anda belum bisa menyebut jumlah orang terdampak.

<details><summary>Kunci dan alasannya

1. Pemilik layanan, berdasarkan bukti dan pilihan yang disiapkan tim respons. Playbook dapat memberi persetujuan sebelumnya untuk keadaan tertentu.
2. Catat sebagai laporan belum terverifikasi, cari bukti pada sumber sendiri, dan jangan memasukkannya ke cakupan sebelum terbukti.
3. Berisi nama orang yang salah, tanpa perubahan pada proses, alat, atau pengujian, dan tanpa pemilik perbaikan.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: apa yang sudah diketahui, yang sedang dihitung, dan kapan kabar berikutnya.

</details>

## Ringkasan keputusan

- Nyatakan insiden dengan kriteria, bukan perasaan.
- Catat keputusan, alasan, pemutus, dan waktu tinjau ulang.
- Komunikasi yang jujur memuat ketidaktahuan dan jadwal berikutnya.

**Berikutnya:** [E2](../05-respons/e2-forensik-dan-integritas-bukti.md).

## Bacaan beranotasi

- [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final). Rekomendasi respons insiden terkini.
- [UU Nomor 27 Tahun 2022](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022). Teks resmi. Penafsirannya dilakukan bagian hukum.
- [FIRST CSIRT Services Framework 2.1](https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1). Pembagian layanan koordinasi, analisis, dan komunikasi.

Semua tautan di atas diakses 24 Desember 2026.
