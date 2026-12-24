---
description: "Fondasi Blue Team: peran SOC, CSIRT, dan pemilik layanan, aset dan ketergantungan, kerahasiaan–integritas–ketersediaan, risiko, dampak bisnis, dan batas kewenangan analis."
moduleId: A1
competency: "Memetakan aset, pemilik, ketergantungan, dan prioritas, serta tahu siapa yang mengambil keputusan."
level: A
prerequisites: []
readMinutes: 18
practiceMinutes: 50
tools: ["Tabel di browser","Spreadsheet"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "NIST CSF 2.0; NIST SP 800-61 Rev. 3; NICE Framework Components 2.0.0"
verified: 2026-12-24
evidence: "Peta aset, titik kegagalan tunggal, dan permintaan penetapan pemilik."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - api-security/12-case-studies/01-studi-kasus-perpustakaan-digital.md
---

# A1 — Peran, aset, dan risiko

Pukul 08.10. Direktori pengguna Kampus Arunika melambat. Portal, email, dan aplikasi Android ikut terganggu. Unit TI Aplikasi menunggu Unit TI Infrastruktur. Unit TI Infrastruktur bertanya siapa yang boleh menyalakan ulang direktori. Anda baru bergabung dengan tim keamanan.

**Sebelum membaca lanjut:** tulis tiga hal yang ingin Anda ketahui lebih dulu, dan siapa yang Anda hubungi.

<details><summary>Bandingkan jawaban Anda

Tiga pertanyaan yang paling membantu: apa saja yang bergantung pada direktori, siapa pemiliknya, dan tindakan apa yang sudah disetujui sebelumnya. Bila tidak ada pemilik, masalah pertama Anda bukan teknis. Hubungi koordinator SOC agar pemutus sementara ditetapkan. Menyalakan ulang direktori sendiri melewati kewenangan Anda, walaupun Anda tahu caranya.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) membedakan peran SOC, CSIRT, dan pemilik layanan, (2) memetakan aset beserta ketergantungannya, (3) menulis risiko sebagai kalimat yang dapat diputuskan, (4) menentukan siapa yang berwenang bertindak.

> **Prasyarat:** tidak ada; mulai dari sini.  Membaca sekitar 18 menit; praktik sekitar 50 menit. Keduanya perkiraan penulis.

## Siapa saja yang terlibat

**Blue Team** adalah orang-orang yang menjaga sistem: mencegah, mendeteksi, menangani, dan memulihkan. Istilah ini menyebut fungsi, bukan satu departemen.

| Peran | Tugas utama | Boleh memutuskan |
|---|---|---|
| **SOC** (*Security Operations Center*) | Memantau, melakukan triase, menyelidiki tahap awal | Prioritas kerja, eskalasi |
| **CSIRT** (*Computer Security Incident Response Team*) | Mengoordinasikan penanganan insiden | Menyatakan insiden bila diberi mandat |
| **Pemilik layanan** | Bertanggung jawab atas fungsi dan data layanan | Menghentikan, memulihkan, atau mengubah layanan |
| **Pemilik risiko** | Biasanya pimpinan unit | Menerima risiko, menyetujui biaya |
| **Bagian hukum dan komunikasi** | Kewajiban hukum, pesan ke luar | Pemberitahuan dan pernyataan resmi |

Di kampus kecil, satu orang dapat memegang beberapa peran. Itu wajar, asalkan tertulis peran mana yang sedang ia jalankan. [NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center) menguraikan pekerjaan menjadi tugas, pengetahuan, dan keterampilan. Itu berguna untuk menilai apa yang benar-benar bisa Anda lakukan, lepas dari nama jabatan.

> **Analogi:** SOC mirip petugas ruang pantau gedung. Mereka melihat alarm, menilai, dan memanggil pihak yang tepat. Pemilik gedung memutuskan apakah lantai dikosongkan. Batas analoginya: alarm gedung mengukur satu hal, seperti asap. Alert keamanan sering hanya petunjuk tidak langsung, sehingga penilaiannya jauh lebih banyak.

## Aset dan ketergantungan

**Aset** adalah apa pun yang bernilai bagi organisasi: layanan, data, perangkat, akun, bahkan reputasi. Daftar aset menjawab "apa yang kita miliki". Peta ketergantungan menjawab pertanyaan yang lebih penting saat gangguan: "bila ini berhenti, apa lagi yang berhenti?"

```mermaid
flowchart LR
    M[Mahasiswa] --> P[Portal AST-01]
    M --> A[Android AST-03]
    P --> API[API Akademik AST-02]
    A --> API
    API --> DB[(Basis data AST-07)]
    P --> D[Direktori AST-05]
    A --> D
    API --> D
    E[Email AST-04] --> D
```

Versi teks: portal dan aplikasi Android membutuhkan API Akademik. API membutuhkan basis data. Portal, Android, API, dan email semuanya membutuhkan direktori. Jadi basis data hanya memiliki satu pemakai langsung, tetapi kerusakannya menghentikan API, lalu portal dan Android. Komponen yang kegagalannya menghentikan banyak layanan disebut **titik kegagalan tunggal** (*single point of failure*).

## Tiga kebutuhan: CIA

- **Kerahasiaan** (*confidentiality*): hanya pihak berhak yang dapat membaca. Contoh gagal: nilai terlihat mahasiswa lain.
- **Integritas** (*integrity*): data benar dan tidak diubah tanpa hak. Contoh gagal: SKS berubah tanpa persetujuan.
- **Ketersediaan** (*availability*): layanan dapat dipakai saat dibutuhkan. Contoh gagal: portal mati pada hari terakhir KRS.

Kebutuhan ini berbeda per aset dan per waktu. Situs berita tidak rahasia, tetapi integritasnya penting karena orang memercayai isinya. Portal KRS pada bulan biasa dan pada hari terakhir pengisian memiliki kebutuhan ketersediaan yang berbeda.

## Menulis risiko yang bisa diputuskan

"Server log berisiko tinggi" tidak dapat ditindaklanjuti. Pakai pola: **bila [peristiwa] terjadi pada [aset], maka [dampak pada orang atau proses], karena [kondisi sekarang].**

Contoh dikerjakan:

> Bila direktori pengguna berhenti pada jam kuliah, sekitar 9.800 pengguna tidak dapat masuk ke portal, email, dan aplikasi, karena direktori tidak memiliki cadangan dan belum memiliki pemilik yang berwenang menyetujui pemulihan.

Bagian per bagian: peristiwanya dapat diamati, asetnya jelas, dampaknya dalam bahasa orang, dan kondisinya menunjukkan apa yang dapat diperbaiki. Angka 9.800 berasal dari kolom `pengguna_harian` pada data lab, yang merupakan asumsi latihan. Kalimat itu kini dapat dijawab pimpinan: tetapkan pemilik, sediakan cadangan, atau terima risikonya secara tertulis.

## Posisi pekerjaan Anda dalam gambaran besar

[NIST CSF 2.0](https://www.nist.gov/cyberframework) membagi hasil keamanan ke enam fungsi:

| Fungsi | Pertanyaan | Modul |
|---|---|---|
| Govern | Siapa memutuskan, dengan kebijakan apa? | A1, F4 |
| Identify | Apa yang kita miliki dan apa risikonya? | A1, E4 |
| Protect | Apa yang mengurangi peluang dan dampak? | C4, E4, F1, F2 |
| Detect | Bagaimana kita mengetahui ada masalah? | B1–D4 |
| Respond | Apa yang dilakukan saat insiden? | E1, E2 |
| Recover | Bagaimana layanan dan data kembali? | E3 |

[SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) (April 2025) menempatkan respons insiden di dalam keenam fungsi itu. Penanganan insiden dipandang sebagai bagian dari manajemen risiko, bukan kegiatan yang baru dimulai ketika alarm berbunyi. Buku lama yang masih memakai siklus empat fase mengacu pada Rev. 2, yang sudah digantikan.

## Batas kewenangan

Kemampuan teknis tidak sama dengan izin. Sebelum bertindak, jawab empat pertanyaan:

1. Apakah tindakan ini hanya membaca, atau mengubah sesuatu?
2. Siapa yang menanggung akibatnya bila saya salah?
3. Apakah orang itu sudah menyetujui, atau ada persetujuan tertulis sebelumnya?
4. Bagaimana tindakan ini dibatalkan?

Bila jawaban nomor 3 "belum", tugas Anda adalah menyiapkan bukti dan pilihan, lalu mengeskalasi.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Mengisi pemilik aset berdasarkan tebakan | Orang yang salah akan dihubungi saat darurat | Tulis "belum ditetapkan" dan minta keputusan | Aset kritis tanpa pemilik |
| Mengurutkan aset hanya dari nilai CIA | Ketergantungan tersembunyi terlewat | Telusuri minimal dua tingkat ketergantungan | Satu komponen menghentikan layanan utama |
| Menyebut semua gangguan sebagai serangan | Sebagian besar gangguan berasal dari perubahan atau kesalahan | Periksa kalender perubahan dan minta bukti | Ada tanda akses tidak sah |

## Tugas terpandu dan mandiri

**Terpandu:** pilih satu layanan yang Anda pakai setiap hari. Tulis tiga ketergantungannya dan satu kalimat risiko dengan pola di atas. **Mandiri:** kerjakan lab berikut, lalu bandingkan urutan prioritas Anda dengan teman. Perbedaan yang disertai alasan lebih berharga daripada jawaban yang sama.

- **[BT-A1 — Peta aset dan ketergantungan kampus](/blue-team/lab/bt-a1)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Pewawancara: "Anda melihat direktori rusak dan tahu cara memperbaikinya. Apa yang Anda lakukan?"
2. Mengapa basis data yang hanya dibutuhkan satu layanan dapat menjadi prioritas tinggi?
3. Apa beda pemilik layanan dan pemilik risiko?

**Jelaskan kembali dalam 90 detik:** ceritakan kepada teman nonteknis mengapa tim keamanan tidak boleh mematikan layanan sendiri.

<details><summary>Kunci dan alasannya

1. Kumpulkan bukti, hubungi pemilik atau pemutus pengganti, usulkan tindakan beserta risikonya, lalu tunggu persetujuan. Pengecualian hanya untuk tindakan yang sudah disetujui dalam playbook. Jawaban "langsung saya perbaiki" menunjukkan kemampuan, tetapi mengabaikan akibat bagi layanan lain.
2. Karena layanan yang membutuhkannya (API) dibutuhkan portal dan Android. Hitung dampak sampai ke pengguna, bukan jumlah panah langsung.
3. Pemilik layanan mengurus fungsi sehari-hari. Pemilik risiko berwenang menerima akibat dan membiayai perbaikan. Keduanya bisa orang yang sama, tetapi keputusannya berbeda.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: siapa pemutusnya, apa tugas analis, dan apa risikonya bila batas itu dilanggar.

</details>

## Ringkasan keputusan

- Mulai dari aset, pemilik, dan ketergantungan sebelum membahas alat.
- Risiko yang baik berisi peristiwa, aset, dampak, dan kondisi.
- Analis menyiapkan bukti dan pilihan. Pemilik memutuskan tindakan yang mengubah layanan.

**Berikutnya:** [A2](../01-fondasi/a2-perjalanan-permintaan.md).

## Bacaan beranotasi

- [NIST, Cybersecurity Framework 2.0 (CSWP 29)](https://www.nist.gov/cyberframework). Standar sukarela. Baca ringkasan enam fungsi; rinciannya dapat menyusul.
- [NIST SP 800-61 Rev. 3 (April 2025)](https://csrc.nist.gov/pubs/sp/800/61/r3/final). Rekomendasi respons insiden yang mengikuti CSF 2.0. Menggantikan Rev. 2.
- [NICE Framework Resource Center](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center). Rujukan tugas, pengetahuan, dan keterampilan untuk menyusun rencana belajar.
- [FIRST CSIRT Services Framework 2.1](https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1). Daftar layanan yang dapat diberikan CSIRT; membantu menulis mandat tim.

Semua tautan di atas diakses 24 Desember 2026.
