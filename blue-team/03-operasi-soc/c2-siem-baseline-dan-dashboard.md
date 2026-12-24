---
description: "Fungsi SIEM, pencarian dan agregasi, baseline, dashboard yang menjawab pertanyaan, serta pemantauan kesehatan sumber log."
moduleId: C2
competency: "Membaca dashboard, membangun baseline, dan mengenali sumber yang berhenti mengirim."
level: C
prerequisites: [C1]
readMinutes: 18
practiceMinutes: 80
tools: ["Tabel di browser","Python 3","SQLite"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "SQLite 3.53; Wazuh 5.0, Microsoft Sentinel, dan Splunk (dokumentasi)"
verified: 2026-12-24
evidence: "Dashboard lokal dengan volume, keterlambatan, status, dan kesehatan sumber."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# C2 — SIEM, baseline, dan dashboard

Pukul 09.00, dashboard sepi. Apakah layanan sehat atau log berhenti masuk?

**Sebutkan satu panel** yang harus ada agar pertanyaan itu terjawab dalam sepuluh detik.

<details><summary>Bandingkan jawaban Anda

Panel kesehatan sumber: waktu kejadian terakhir tiap sumber dibandingkan jeda wajarnya. Panel volume total tidak cukup, karena penurunan satu sumber kecil tertutup sumber besar.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menjelaskan fungsi dan batas SIEM, (2) menulis agregasi sederhana, (3) membangun baseline yang adil, (4) memantau kesehatan sumber.

> **Prasyarat:** [C1](../03-operasi-soc/c1-pengumpulan-dan-mutu-log.md).  Membaca sekitar 18 menit; praktik sekitar 80 menit. Keduanya perkiraan penulis.

## Apa yang dilakukan SIEM

**SIEM** (*Security Information and Event Management*) mengumpulkan log dari banyak sumber, menormalkannya, menyediakan pencarian, menjalankan aturan, dan menyimpan hasilnya.

```mermaid
flowchart LR
    S1[Portal] --> I[Ingest dan normalisasi]
    S2[Direktori] --> I
    S3[Email] --> I
    I --> X[(Indeks)]
    X --> Q[Pencarian]
    X --> R[Aturan]
    X --> B[Dashboard]
    R --> A[Alert dan tiket]
    I --> H[Kesehatan sumber]
```

Versi teks: semua sumber masuk ke satu jalur ingest, lalu tersimpan di indeks yang dipakai pencarian, aturan, dan dashboard. Kesehatan sumber dihitung terpisah agar ketiadaan data terlihat.

SIEM tidak membuat data yang tidak dikirim, tidak memahami dampak bisnis, dan tidak memutuskan insiden. Hasil CSV di lab melatih cara berpikirnya. Pengalaman mengoperasikan SIEM tetap memerlukan produknya.

> **Analogi:** SIEM seperti ruang kendali lalu lintas dengan banyak kamera. Layar kosong bisa berarti jalan lengang atau kamera mati. Batas analoginya: petugas mengenali kamera mati dari gambarnya, sedangkan grafik log yang turun ke nol sering tampak rapi dan wajar.

## Agregasi: pertanyaan dalam bentuk kelompok

```sql
SELECT source,
       count(*) AS jumlah,
       sum(CASE WHEN severity = 'error' THEN 1 ELSE 0 END) AS error,
       max(event_time_utc) AS terakhir
FROM ingest
GROUP BY source
ORDER BY terakhir;
```

`GROUP BY` membuat satu baris per sumber. `count` menghitung, `max` mencari waktu terbaru. Sumber yang paling lama diam muncul di atas. Pertanyaan sama dalam KQL dan SPL ditunjukkan di [panduan Sentinel dan Splunk](../07-panduan-alat/sentinel-kql-dan-splunk-spl.md).

## Baseline yang adil

Baseline menjawab "biasanya berapa?" Bandingkan jam dan jenis hari yang sama, per sumber. Beberapa jebakan:

- Rata-rata mudah tertarik nilai ekstrem. Median dan rentang persentil lebih stabil.
- Masa KRS, ujian, dan libur mengubah pola. Tandai di kalender.
- Baseline yang dihitung saat sumber sudah rusak akan menganggap kerusakan sebagai kebiasaan.
- Persentase memerlukan penyebut. "Error naik 100%" bisa berarti dari satu menjadi dua.

## Contoh dikerjakan: menilai diam

| Sumber | Terakhir | Akhir ekspor | Diam | Jeda wajar | Penilaian |
|---|---|---|---|---|---|
| portal | 10.59.50 | 11.00.00 | 10 detik | 10 menit | Mengirim |
| api | 10.20.00 | 11.00.00 | 40 menit | 10 menit | **Berhenti** |
| arsip | 08.00.00 | 11.00.00 | 3 jam | 24 jam | Wajar |

Fakta: api tidak mengirim selama 40 menit. Dugaan: agen berhenti, jaringan putus, atau layanan mati. Belum diketahui: apakah portal yang bergantung pada api terganggu. Keputusan: hubungi pemilik api, dan tulis pada laporan shift bahwa deteksi untuk api tidak berfungsi sejak 10.20.

Arsip tiga jam diam tetapi wajar. Satu ambang untuk semua sumber akan salah pada salah satunya.

## Dashboard yang baik

Setiap panel menjawab satu pertanyaan dan mengarah ke satu tindakan. Bila tidak ada orang yang bertindak ketika panel berubah, panel itu hiasan. Tuliskan juga satuan, zona waktu, rentang, dan waktu pembaruan terakhir. Jangan hanya mengandalkan warna untuk menyatakan keadaan.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| "Tidak ada alert, berarti aman" | Sumber dapat mati | Periksa kesehatan sumber dulu | Sumber kritis diam melewati batas |
| Satu ambang untuk semua sumber | Pola tiap sumber berbeda | Tetapkan jeda wajar per sumber | Pemilik tidak menyepakati batas |
| Menampilkan sebanyak mungkin grafik | Pertanyaan penting tenggelam | Mulai dari empat panel | Keputusan tertunda karena dashboard membingungkan |

## Tugas terpandu dan mandiri

**Terpandu:** buka [penampil log](/blue-team/penampil-log), muat `ingest.csv` set contoh, lalu lihat volume per sumber. **Mandiri:** kerjakan lab, buat dashboard dengan `dasbor.py`, kemudian tambahkan satu panel Anda sendiri.

- **[BT-C2 — Dashboard sepi pukul 09.00](/blue-team/lab/bt-c2)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa yang tidak dapat dilakukan SIEM sebaik apa pun?
2. Mengapa median sering lebih baik daripada rata-rata untuk keterlambatan?
3. Sumber log mati 50 menit. Apa yang Anda tulis untuk shift berikutnya?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada pimpinan mengapa layar yang tenang perlu diperiksa.

<details><summary>Kunci dan alasannya

1. Menganalisis data yang tidak dikirim, menentukan dampak bisnis, dan mengambil keputusan yang memerlukan kewenangan.
2. Beberapa nilai sangat besar menarik rata-rata. Median menunjukkan pengalaman umum; tambahkan P95 untuk menunjukkan ekornya.
3. Sumber, waktu berhenti, deteksi yang terdampak, pemilik yang dihubungi, dan rencana memeriksa data susulan setelah pulih.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: beda sepi karena normal dan sepi karena data hilang.

</details>

## Ringkasan keputusan

- Kesehatan sumber diperiksa sebelum isi dashboard.
- Baseline dibandingkan per sumber dan per jenis waktu.
- Panel tanpa tindakan sebaiknya dihapus.

**Berikutnya:** [C3](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md).

## Bacaan beranotasi

- [Wazuh, Architecture](https://documentation.wazuh.com/current/getting-started/architecture.html). Contoh pembagian agen, manajer, pengindeks, dan dashboard.
- [Microsoft Learn, What is Microsoft Sentinel](https://learn.microsoft.com/en-us/azure/sentinel/overview). Gambaran SIEM berbasis cloud.
- [SQLite, Command Line Shell](https://sqlite.org/cli.html). Impor CSV dan format keluaran untuk latihan lokal.
- [NIST SP 800-92](https://csrc.nist.gov/pubs/sp/800/92/final). Prinsip pengelolaan log.

Semua tautan di atas diakses 24 Desember 2026.
