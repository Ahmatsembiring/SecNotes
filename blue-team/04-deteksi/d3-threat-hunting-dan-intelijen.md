---
description: "Threat hunting defensif berbasis hipotesis, indikator dan masa berlakunya, bukti penyangkal, tingkat keyakinan, dan hasil yang dapat dipakai."
moduleId: D3
competency: "Menguji hipotesis pada log historis dan memperlakukan indikator sesuai masa berlaku serta konteksnya."
level: D
prerequisites: [D2]
readMinutes: 18
practiceMinutes: 80
tools: ["Tabel di browser","SQLite"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "MITRE ATT&CK v20.2; FIRST TLP 2.0"
verified: 2026-12-24
evidence: "Catatan hunting dengan bukti pendukung, penyangkal, dan tingkat keyakinan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# D3 — Threat hunting dan intelijen ancaman

Sebuah daftar berisi 300 domain "berbahaya" tiba lewat email. Pencarian menemukan 12 host kampus yang pernah menghubunginya. Atasan bertanya, "Kapan kita format 12 komputer itu?"

**Apa tiga hal yang ingin Anda ketahui tentang daftar itu?**

<details><summary>Bandingkan jawaban Anda

Kapan setiap domain dianggap berbahaya, dari mana asal penilaiannya, dan apa yang dilakukan domain itu. Tanpa ketiganya, kecocokan hanya menunjukkan bahwa nama yang sama pernah ditanyakan.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) menulis hipotesis yang dapat disangkal, (2) memakai indikator dengan masa berlaku, (3) mencatat bukti pendukung dan penyangkal, (4) mengubah hasil menjadi tindakan atau deteksi.

> **Prasyarat:** [D2](../04-deteksi/d2-kualitas-deteksi.md).  Membaca sekitar 18 menit; praktik sekitar 80 menit. Keduanya perkiraan penulis.

## Hunting bukan mencari "yang aneh"

**Threat hunting** adalah pencarian terencana atas tanda yang belum memicu alert. Titik mulainya hipotesis.

| Lemah | Dapat diuji |
|---|---|
| Cari aktivitas mencurigakan | Bila ada komputer laboratorium yang memakai pemasang tiruan, akan ada pertanyaan DNS ke domain yang baru pertama kali terlihat, dari proses selain browser, dalam 7 hari terakhir |

Hipotesis kedua menyebut sumber data, periode, dan hasil yang akan menyangkalnya.

```mermaid
flowchart LR
    P[Pertanyaan] --> H[Hipotesis]
    H --> D{Data tersedia?}
    D -- tidak --> C[Catat celah visibilitas]
    D -- ya --> U[Uji dan cari penyangkal]
    U --> K[Keputusan dan keyakinan]
    K --> N[Deteksi baru, perbaikan, atau tutup]
```

Versi teks: pertanyaan menjadi hipotesis. Bila data tidak ada, hasilnya adalah celah visibilitas. Bila ada, uji sekaligus cari penyangkal, lalu putuskan. Setiap hunting berakhir dengan hasil yang tercatat.

> **Analogi:** dokter menguji dugaan dengan pemeriksaan yang dapat membantahnya, bukan hanya mengumpulkan gejala yang cocok. Batas analoginya: tubuh pasien tidak berusaha menyembunyikan penyakitnya, sedangkan jejak di log dapat dihapus atau memang tidak pernah dicatat.

## Indikator dan umurnya

**Indikator** (*indicator of compromise*, IOC) adalah petunjuk teknis seperti domain, alamat IP, atau hash. Nilainya cepat turun:

| Jenis | Mengapa cepat usang |
|---|---|
| IP | Berpindah penyewa, dipakai bersama |
| Domain | Dibersihkan, dijual, atau dipakai layanan umum |
| Hash berkas | Berubah bila satu byte berubah |
| Perilaku | Lebih tahan lama, tetapi lebih sulit dibedakan dari kegiatan sah |

Setiap indikator memerlukan sumber, masa berlaku, tingkat keyakinan, konteks, dan batas penyebaran. Kecocokan sebelum atau sesudah masa berlaku adalah konteks, bukan bukti yang sama kuatnya.

## Contoh dikerjakan

Indikator: `alat-gratis.example`, berlaku 3–10 Mei, keyakinan sedang.

| Host | Waktu | Proses | Pola |
|---|---|---|---|
| H1 | 5 Mei 10.02 | browser | Sekali |
| H2 | 4–8 Mei, tiap 6 jam | pembaru.exe | Berulang |
| H3 | 14 Mei 09.00 | browser | Sekali |

- **H3**: di luar masa berlaku. Catat, tidak dilanjutkan.
- **H1** mendukung: domain cocok saat berlaku. Menyangkal: kunjungan tunggal lewat browser. Keyakinan rendah; tanyakan apakah ada berkas diunduh.
- **H2** mendukung: berulang, proses selain browser. Menyangkal: mungkin pembaru aplikasi sah yang memakai domain itu. Keyakinan sedang; minta lokasi dan tanda tangan `pembaru.exe` dari pemilik, tanpa menjalankannya.

Hanya H2 yang dilanjutkan segera. Memformat ketiganya akan menghapus bukti dan mengganggu dua orang tanpa dasar.

## Tingkat keyakinan

- **Tinggi:** beberapa sumber mandiri setuju dan alternatif sudah diuji.
- **Sedang:** bukti konsisten, tetapi ada alternatif yang belum disingkirkan.
- **Rendah:** satu petunjuk atau sumber yang belum teruji.

Tulis juga **apa yang akan mengubahnya**. Kalimat itu menjadi daftar pekerjaan berikutnya.

## Hasil tanpa temuan tetap hasil

Catat rentang, sumber, kueri, celah, dan kesimpulan. "Tidak ditemukan pada log DNS 1–7 Mei; 14 host tanpa sensor endpoint tidak dapat dinilai" jauh lebih berguna daripada "aman". Bila kueri terbukti berguna, ubah menjadi deteksi dengan fixture seperti di modul D1.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Menganggap cocok daftar = terkena | Indikator usang dan umum banyak cocok | Periksa waktu, proses, dan pola | Beberapa bukti mandiri setuju |
| Hanya mencari bukti pendukung | Kesimpulan pasti terasa benar | Tulis penyangkal untuk tiap host | Penyangkal tidak dapat diuji karena data hilang |
| Membuka domain untuk memeriksa | Membahayakan dan memberi tahu pihak lain | Pakai data yang sudah ada | Diperlukan analisis khusus oleh tim berwenang |

## Tugas terpandu dan mandiri

**Terpandu:** tulis ulang "cari login aneh" menjadi hipotesis yang menyebut sumber, periode, dan penyangkal. **Mandiri:**

- **[BT-D3 — Berburu dengan indikator yang bisa kedaluwarsa](/blue-team/lab/bt-d3)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa beda hunting dan alert?
2. Kapan indikator dikeluarkan dari pencocokan otomatis?
3. Hunting tidak menemukan apa-apa. Apa yang Anda laporkan?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada atasan mengapa 12 komputer tidak langsung diformat.

<details><summary>Kunci dan alasannya

1. Alert dimulai dari aturan yang berbunyi. Hunting dimulai dari hipotesis tentang hal yang mungkin belum terdeteksi.
2. Ketika masa berlakunya habis, konteksnya berubah, atau kecocokannya didominasi kegiatan sah.
3. Hipotesis, data yang diperiksa, celah, keyakinan, dan ide deteksi atau perbaikan visibilitas.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: masa berlaku, konteks, dan akibat menghapus bukti.

</details>

## Ringkasan keputusan

- Tulis penyangkal sebelum mulai mencari.
- Indikator tanpa waktu dan konteks hanya sebuah nama.
- Celah visibilitas adalah hasil hunting yang sah.

**Berikutnya:** [D4](../04-deteksi/d4-sensor-endpoint-dan-integritas.md).

## Bacaan beranotasi

- [MITRE ATT&CK, Data Sources dan strategi deteksi](https://attack.mitre.org/). Membantu menentukan telemetri untuk suatu perilaku.
- [FIRST, TLP 2.0](https://www.first.org/tlp/). Aturan berbagi indikator.
- [NIST SP 800-150](https://csrc.nist.gov/pubs/sp/800/150/final). Panduan berbagi informasi ancaman siber.

Semua tautan di atas diakses 24 Desember 2026.
