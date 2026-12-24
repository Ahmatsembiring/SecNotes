---
description: "Model operasi SOC, kapasitas, biaya, retensi dan privasi, KPI, perbaikan berkelanjutan, dan komunikasi keputusan."
moduleId: F4
competency: "Merancang SOC kecil dengan asumsi terbuka dan mempertanggungjawabkan komprominya kepada manajemen."
level: F
prerequisites: [F3]
readMinutes: 22
practiceMinutes: 90
tools: ["Tabel di browser","Spreadsheet"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "NIST CSF 2.0; NICE Framework Components 2.0.0"
verified: 2026-12-24
evidence: "Rancangan, perhitungan kapasitas, uji kepekaan, dan memo keputusan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# F4 — Arsitektur dan tata kelola SOC

Rektor bertanya, "Kita sudah membeli alat keamanan. Mengapa masih perlu orang?" Dana cukup untuk satu dari dua hal: alat kedua atau satu analis.

**Data apa yang Anda perlukan sebelum menjawab?**

<details><summary>Bandingkan jawaban Anda

Beban kerja saat ini, waktu triase, alert yang tidak terbaca, celah sumber log, dan biaya operasional alat. Alat yang menambah alert tanpa menambah kapasitas dapat memperburuk keadaan.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) memilih model operasi, (2) menghitung kapasitas dari asumsi, (3) menyusun KPI yang sulit dimanipulasi, (4) menulis memo keputusan.

> **Prasyarat:** [F3](../06-lanjutan/f3-otomasi-soc.md).  Membaca sekitar 22 menit; praktik sekitar 90 menit. Keduanya perkiraan penulis.

## Mulai dari layanan, bukan alat

SOC adalah kumpulan layanan: pemantauan, triase, penyelidikan, koordinasi insiden, rekayasa deteksi, dan pelaporan. Tentukan layanan, jam, dan penerimanya. Setelah itu baru peran, proses, data, dan alat.

| Model | Cocok bila | Kelemahan |
|---|---|---|
| Internal jam kerja | Tim kecil, risiko malam diterima | Kejadian malam terlambat diketahui |
| Hibrida: internal + pihak luar malam | Perlu cakupan malam dengan dana terbatas | Pihak luar kurang mengenal konteks; akses harus dibatasi |
| Internal 24 jam | Dampak sangat tinggi | Mahal; memerlukan banyak orang |
| Bersama antar kampus | Kebutuhan serupa | Tata kelola data bersama rumit |

Satu kursi yang terisi 24 jam × 7 hari berarti 168 jam per minggu. Dengan 40 jam kerja, itu 4,2 orang **sebelum** cuti, sakit, pelatihan, dan serah terima. Karena itu cakupan 24 jam jarang masuk akal untuk tim tiga orang.

> **Analogi:** klinik kampus. Tidak semua kampus memerlukan unit gawat darurat; sebagian cukup klinik siang dan jalur rujukan yang jelas. Batas analoginya: pasien datang karena merasa sakit, sedangkan gangguan keamanan dapat berlangsung tanpa ada yang mengeluh.

## Kapasitas dari asumsi terbuka

Rumus: **jam dibutuhkan = Σ (jumlah × menit) ÷ 60**, dan **utilisasi = dibutuhkan ÷ jam efektif**.

Contoh dikerjakan:

| Pekerjaan | Jumlah per bulan | Menit | Jam |
|---|---|---|---|
| Triase alert | 900 | 8 | 120 |
| Penyelidikan | 60 | 60 | 60 |
| Penyetelan | 10 | 90 | 15 |
| **Total** | | | **195** |

Dua analis masing-masing 110 jam efektif = 220 jam. Utilisasi 88,6%.

- Sisa 25 jam habis oleh satu insiden besar.
- Bila menit triase sebenarnya 11, triase menjadi 165 jam dan total 240: utilisasi 109%.
- Asumsi paling berpengaruh adalah menit triase. **Ukur itu lebih dulu.**

Jam efektif lebih kecil daripada jam kontrak karena rapat, cuti, dan pelatihan. Tulis cara Anda menghitungnya.

## Data, retensi, dan privasi

```mermaid
flowchart LR
    T[Tujuan penyelidikan] --> D[Data minimum]
    D --> R[Lama simpan]
    R --> A[Siapa boleh membaca]
    A --> H[Penghapusan dan audit akses]
```

Versi teks: tujuan menentukan data, data menentukan lama simpan, lalu akses dan penghapusan. Mulai dari "simpan semuanya" membalik urutan ini.

SOC melihat kebiasaan banyak orang. Batasi pencarian atas nama orang, catat siapa yang mencari, dan pisahkan pemantauan keamanan dari pengawasan kinerja. Kewajiban hukumnya ditinjau bagian hukum.

## KPI yang tidak menyesatkan

| KPI | Cara salah pakai | Pendamping |
|---|---|---|
| Waktu tanggapan pertama | Balasan otomatis dianggap tanggapan | Contoh tiket yang ditinjau |
| Jumlah alert | Aturan dibisukan | Regresi dan kesehatan sumber |
| Tiket ditutup | Ditutup tanpa bukti | Persentase dibuka ulang |
| Cakupan sumber | Log masuk tetapi field kosong | Kelengkapan field |
| Uji pemulihan berhasil | Uji pada data kecil | Waktu dan data nyata yang diuji |

Setiap KPI menjawab: keputusan apa yang berubah bila angkanya berubah?

## Perbaikan berkelanjutan

Sediakan waktu tetap untuk memperbaiki deteksi. Waktu itu selalu kalah oleh antrean bila tidak dilindungi, padahal penyetelanlah yang memperkecil antrean. Ambil bahan dari insiden, penutupan tanpa alasan, celah hunting, dan keluhan analis.

## Memo keputusan

Satu halaman: keputusan yang diminta, dua atau tiga pilihan, biaya, risiko tersisa, rekomendasi, dan kapan ditinjau. Tuliskan asumsi dan apa yang sengaja tidak dilakukan. Contoh terisi ada di [templat ringkasan eksekutif](/blue-team/templat).

> **Contoh rekomendasi:** Kami menyarankan satu analis, bukan alat kedua. Sekitar sepertiga alert bulan ini tidak sempat dibaca (contoh latihan). Alat baru akan menambah alert, sedangkan satu analis dapat membaca sisa alert dan memperbaiki aturan yang ribut. Risiko tersisa: jaringan laboratorium belum terpantau sampai tahun depan.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Membeli alat sebelum menghitung kapasitas | Alert bertambah, pembaca tidak | Hitung jam dan ukur menit triase | Utilisasi melewati 100% |
| Menjanjikan 24 jam dengan tiga orang | Tidak mungkin tanpa kelelahan | Nyatakan jam layanan dan risiko malam | Pimpinan tetap meminta 24 jam |
| Menyajikan asumsi sebagai data | Keputusan berdiri di atas tebakan | Beri label dan uji kepekaan | Asumsi terbesar belum pernah diukur |

## Tugas terpandu dan mandiri

**Terpandu:** pada contoh kapasitas, berapa menit triase maksimum agar utilisasi tetap 90%? (Jawaban: 198 − 75 = 123 jam untuk 900 alert, yaitu 8,2 menit.) **Mandiri:**

- **[BT-F4 — Berapa orang untuk menjaga kampus?](/blue-team/lab/bt-f4)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Pimpinan ingin SOC 24 jam. Dana cukup untuk tiga orang. Apa jawaban Anda?
2. KPI apa yang paling mudah dimanipulasi?
3. Bagaimana Anda menjaga privasi dalam SOC?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada rektor mengapa orang dan alat harus dihitung bersama.

<details><summary>Kunci dan alasannya

1. Tunjukkan hitungan 168 jam per minggu, tawarkan jam kerja ditambah pihak luar atau jaga panggilan, dan minta pimpinan memilih risiko malam yang diterima.
2. Jumlah tiket ditutup dan jumlah alert. Keduanya dapat membaik tanpa keamanan membaik; pasangkan dengan ukuran mutu.
3. Tujuan tertulis, data minimum, akses terbatas dan tercatat, retensi berakhir, serta pemisahan dari penilaian kinerja.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: hubungan alert, waktu triase, dan kapasitas.

</details>

## Ringkasan keputusan

- Tetapkan layanan dan jamnya sebelum memilih alat.
- Buka asumsi dan uji yang paling berpengaruh.
- Pimpinan memilih risiko; Anda menyediakan pilihan yang jelas.

**Berikutnya:** [proyek akhir](../10-proyek-akhir/INDEX.md) dan [jalur pendalaman](../09-pendalaman/INDEX.md).

## Bacaan beranotasi

- [NIST CSF 2.0](https://www.nist.gov/cyberframework). Fungsi Govern sangat relevan di modul ini.
- [NICE Framework](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center). Menyusun peran dan kebutuhan pelatihan.
- [FIRST CSIRT Services Framework 2.1](https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1). Memilih layanan yang akan ditawarkan.

Semua tautan di atas diakses 24 Desember 2026.
