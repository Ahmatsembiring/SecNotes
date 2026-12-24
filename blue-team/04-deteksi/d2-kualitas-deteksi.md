---
description: "True positive, false positive, false negative, precision, recall, F1, ketimpangan kelas, dan biaya triase."
moduleId: D2
competency: "Menghitung confusion matrix dan memilih ambang berdasarkan kapasitas serta dampak."
level: D
prerequisites: [D1]
readMinutes: 18
practiceMinutes: 75
tools: ["Tabel di browser","Python 3"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "Definisi statistik umum; Python 3.14"
verified: 2026-12-24
evidence: "Confusion matrix dua ambang dan rekomendasi beserta biayanya."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# D2 — Kualitas deteksi: precision, recall, dan beban analis

Vendor menawarkan deteksi dengan "akurasi 99,5%". Dari 10.000 kejadian per hari, sekitar 50 yang benar-benar perlu ditindak.

**Seberapa baik sistem yang tidak pernah berbunyi sama sekali?**

<details><summary>Bandingkan jawaban Anda

Akurasinya 9.950 ÷ 10.000 = 99,5%, persis seperti tawaran vendor. Sistem itu tidak menemukan apa pun. Tanyakan precision, recall, dan jumlah alert per hari.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) mengisi confusion matrix, (2) menghitung precision, recall, dan F1, (3) menjelaskan mengapa akurasi menyesatkan, (4) memilih ambang berdasarkan kapasitas.

> **Prasyarat:** [D1](../04-deteksi/d1-rekayasa-deteksi.md).  Membaca sekitar 18 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Empat kemungkinan

| | Perlu tindakan (nyata) | Tidak perlu |
|---|---|---|
| **Aturan berbunyi** | True positive (TP) | False positive (FP) |
| **Aturan diam** | False negative (FN) | True negative (TN) |

- **Precision** = TP ÷ (TP + FP): dari yang berbunyi, berapa yang benar?
- **Recall** = TP ÷ (TP + FN): dari yang seharusnya, berapa yang tertangkap?
- **F1** = 2TP ÷ (2TP + FP + FN): satu angka gabungan yang memberi bobot setara.

> **Analogi:** jaring ikan. Jaring rapat menangkap hampir semua ikan (recall tinggi) bersama banyak sampah (precision rendah). Batas analoginya: Anda bisa melihat ikan yang lolos di sekitar jaring, sedangkan false negative biasanya tidak diketahui sampai ada penyelidikan lain.

## Contoh dikerjakan

Dari 500 kejadian latihan, 20 perlu tindakan. Aturan berbunyi 45 kali, 15 di antaranya benar.

1. TP = 15. FP = 45 − 15 = 30. FN = 20 − 15 = 5. TN = 500 − 15 − 30 − 5 = 450.
2. Periksa jumlahnya: 15 + 30 + 5 + 450 = 500. ✔
3. Precision = 15 ÷ 45 = 33,3%.
4. Recall = 15 ÷ 20 = 75%.
5. F1 = 30 ÷ (30 + 30 + 5) = 46,2%.
6. Akurasi = 465 ÷ 500 = 93%. Terdengar bagus, padahal dua dari tiga alert percuma dan seperempat kasus terlewat.

Dengan 10 menit per alert, beban 450 menit atau 7,5 jam. Lima jam habis untuk positif palsu.

## Memindahkan ambang

```mermaid
flowchart LR
    T[Ambang diturunkan] --> A[Lebih banyak alert]
    A --> R[Recall naik atau tetap]
    A --> P[Precision biasanya turun]
    A --> B[Beban triase naik]
    B --> C{Melebihi kapasitas?}
    C -- ya --> L[Alert ditutup tanpa dibaca]
```

Versi teks: menurunkan ambang menambah alert, menaikkan recall, dan menambah beban. Bila kapasitas terlampaui, alert mulai diabaikan sehingga recall **nyata** justru turun.

Hitung **biaya per kasus tambahan**: selisih jam ÷ selisih TP. "Tiga jam untuk satu kasus tambahan" dapat didiskusikan pimpinan.

## Dari mana label berasal

Label adalah penilaian manusia, sehingga bisa salah. Tiga hal yang perlu ditulis:

- siapa yang memberi label dan kapan;
- apakah pemberi label sudah melihat hasil aturan (dapat menimbulkan bias);
- kejadian yang tidak pernah diperiksa. Recall terhadap label bukan recall terhadap kenyataan.

## Data latih dan data uji

Bila ambang dipilih dengan melihat suatu data, angka pada data itu terlalu optimistis. Bekukan aturan, lalu ukur pada data yang belum dilihat. Untuk data keamanan, pisahkan menurut **waktu**: latih pada minggu lalu, uji pada minggu ini.

Dengan kasus positif sedikit, satu kasus menggeser recall jauh. 11 dari 12 dan 12 dari 12 terpaut lebih dari delapan poin persentase, tetapi hanya berbeda satu kejadian. Laporkan jumlah mentah bersama persentasenya.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Melaporkan akurasi saja | Kelas timpang menutupi kegagalan | Laporkan TP, FP, FN, precision, recall | Keputusan pembelian memakai akurasi |
| Memilih F1 tertinggi | Menganggap FP dan FN sama mahal | Pertimbangkan dampak dan kapasitas | Aset kritis terdampak FN |
| Menyetel pada data uji | Hasil terlalu bagus | Bekukan aturan sebelum uji | Hasil produksi jauh di bawah laporan |

## Tugas terpandu dan mandiri

**Terpandu:** pada contoh di atas, hitung ulang bila lima positif palsu berhasil dihilangkan tanpa mengubah TP. Berapa precision dan jam yang dihemat? (Jawaban: 15 ÷ 40 = 37,5%; 50 menit.) **Mandiri:**

- **[BT-D2 — Harga sebuah ambang batas](/blue-team/lab/bt-d2)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Kapan recall lebih penting daripada precision?
2. Precision naik setelah aturan diubah. Apa lagi yang harus dilihat?
3. Tidak ada alert sama sekali. Berapa precision-nya?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada kepala SOC mengapa "tidak boleh ada yang lolos" tidak bisa dijawab dengan menurunkan ambang.

<details><summary>Kunci dan alasannya

1. Ketika kasus yang terlewat sangat merugikan dan jumlah alert masih tertangani, misalnya perubahan pada grup administrator.
2. Recall dan regresi. Precision naik juga ketika aturan berhenti menangkap kasus sulit.
3. Tidak terdefinisi, karena pembaginya nol. Laporkan "tidak ada alert" dan periksa sumber datanya.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: hubungan recall, beban, dan kapasitas.

</details>

## Ringkasan keputusan

- Mulai dari TP, FP, FN, dan TN, lalu hitung rasionya.
- Terjemahkan metrik ke jam analis dan biaya per kasus.
- Laporkan asal label dan jumlah kasus.

**Berikutnya:** [D3](../04-deteksi/d3-threat-hunting-dan-intelijen.md).

## Bacaan beranotasi

- [Google, Classification: Accuracy, recall, precision](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall). Penjelasan definisi dan kompromi ambang dengan contoh.
- [Python, statistics](https://docs.python.org/3/library/statistics.html). Fungsi median dan ringkasan tanpa pustaka tambahan.
- [Sigma, Rules](https://sigmahq.io/docs/basics/rules.html). Bagian falsepositives untuk mendokumentasikan derau.

Semua tautan di atas diakses 24 Desember 2026.
