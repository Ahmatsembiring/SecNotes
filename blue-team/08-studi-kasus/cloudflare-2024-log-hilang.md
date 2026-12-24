---
description: "Kasus publik: insiden Cloudflare 14 November 2024 yang menghilangkan sebagian log pelanggan, dan pelajarannya bagi tim yang bergantung pada log."
verified: 2026-12-24
related:
  - owasp-top10/A09-logging-monitoring.md
---

# Cloudflare 2024: ketika log hilang

> **Kasus publik bersumber:** Seluruh fakta berasal dari [laporan Cloudflare, 26 November 2024](https://blog.cloudflare.com/cloudflare-incident-on-november-14-2024-resulting-in-lost-logs/). Bagian analisis adalah pendapat penyusun.

## Situasi

Cloudflare mengirim log kejadian kepada pelanggannya lewat layanan Logpush. Pelanggan memakainya antara lain untuk kepatuhan, pemantauan, dan penghitungan biaya. Menurut laporan, sekitar 4,5 triliun log dikirim pada hari biasa.

Alurnya, disederhanakan:

```mermaid
flowchart LR
    S[Layanan di seluruh jaringan] --> F[Logfwdr: memilih log yang diteruskan]
    F --> R[Logreceiver: memilah per pelanggan]
    R --> B[Buftee: satu penyangga per tugas]
    B --> P[Logpush: mengirim]
    P --> C[Pelanggan]
```

Versi teks: Logfwdr memilih log, Logreceiver memilahnya per pelanggan, Buftee menampung sementara, Logpush mengirim ke pelanggan.

## Keputusan Anda

Bayangkan Anda analis di organisasi **pelanggan**. Dashboard menunjukkan volume log turun lebih dari separuh, sedangkan situs Anda berjalan normal.

**Apa yang Anda tulis dalam catatan shift, dan aturan deteksi mana yang tidak lagi dapat dipercaya?**

<details><summary>Bandingkan jawaban Anda

Catat waktu mulai penurunan, sumbernya, dan perbandingan dengan metrik lain yang tidak bergantung pada log yang sama, misalnya permintaan di server asal. Nyatakan bahwa deteksi berbasis log itu tidak dapat diandalkan sejak waktu tersebut. "Tidak ada alert" pada masa itu tidak boleh dibaca sebagai "tidak ada kejadian".

</details>

## Kronologi yang dilaporkan

| Urutan | Fakta dari laporan |
|---|---|
| 1 | Pada 14 November 2024 dilakukan perubahan untuk mendukung kumpulan data tambahan pada Logpush |
| 2 | Bug pada sistem pembuat konfigurasi menghasilkan **konfigurasi kosong** untuk Logfwdr, seolah tidak ada pelanggan yang lognya perlu diteruskan |
| 3 | Tim menyadari dan membatalkan perubahan dalam **kurang dari lima menit** |
| 4 | Konfigurasi kosong memicu pengaman lama yang dirancang *fail open*: mengirim log **semua** pelanggan |
| 5 | Buftee membuat penyangga untuk setiap pelanggan; jumlahnya naik sekitar **40 kali** |
| 6 | Buftee kelebihan beban sampai tidak dapat dioperasikan secara normal dan memerlukan reset serta mulai ulang penuh |
| 7 | Pemulihan memerlukan beberapa jam |

Laporan tidak memberi jam untuk setiap langkah. Karena itu tabel ini hanya menunjukkan urutan.

## Dampak yang dilaporkan

- Berlangsung sekitar **3,5 jam**.
- Sekitar **55%** log yang biasanya dikirim ke pelanggan tidak terkirim dan **hilang**.
- Sebagian besar pelanggan Cloudflare Logs terdampak.

## Penyebab dan perbaikan menurut organisasi

Cloudflare menyebut dua hal. Bug konfigurasi mudah diperbaiki dan jenisnya sudah diperkirakan, tetapi kemampuan sistem menanggung keadaan *fail open* **tidak diuji berkala**. Masalah yang lebih besar: pelindung terhadap lonjakan penyangga **sudah tersedia di Buftee, tetapi tidak dikonfigurasi**. Mereka mengibaratkannya sabuk pengaman yang tidak dikancingkan.

Tindakan yang disebut: alert untuk kesalahan konfigurasi tersebut, perbaikan bug dan pengujiannya, serta uji beban berlebih (*overload test*) secara berkala.

## Tidak diungkap dalam laporan

- Jam tiap langkah dan jumlah pelanggan terdampak.
- Apakah ada pelanggan yang melewatkan insiden keamanan karena log hilang.
- Berapa lama pelanggan mengetahui bahwa lognya tidak lengkap.

## Analisis penyusun

Bagian ini bukan pernyataan Cloudflare.

1. **Pengembalian cepat tidak selalu mengakhiri dampak.** Lima menit cukup untuk memindahkan sistem ke keadaan yang tidak dapat pulih sendiri. Kriteria rollback perlu memuat "apakah sistem hilir sudah pulih?", bukan hanya "apakah perubahan sudah dibatalkan?"
2. **Kontrol yang ada tidak sama dengan kontrol yang aktif.** Ini alasan mengapa jalur ini meminta uji untuk setiap kontrol, bukan daftar fitur.
3. **Hilang berbeda dari terlambat.** Log yang tertunda dapat diproses ulang; log yang hilang meninggalkan celah permanen. Laporan insiden Anda harus membedakan keduanya.
4. **Metrik mandiri diperlukan.** Memantau log dengan log yang sama tidak akan mengungkap hilangnya log.

## Latihan terapan

Untuk Server Log Kampus Arunika (AST-08), tulis satu pemeriksaan yang akan mendeteksi hilangnya separuh log portal dalam 15 menit. Sebutkan sumber pembanding, ambang, dan pemilik.

<details><summary>Contoh jawaban

Bandingkan jumlah baris portal di server log dengan penghitung permintaan pada gateway setiap lima menit. Bila rasionya di bawah 80% selama tiga periode berturut-turut, buat tiket untuk pemilik AST-08. Penghitung gateway tidak melewati jalur log yang sama. Angka 80% adalah asumsi yang harus diukur dari keadaan normal.

</details>

Berikutnya: [BT-C2](/blue-team/lab/bt-c2) melatih pemeriksaan kesehatan sumber.
