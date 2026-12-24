---
description: "Urutan pengumpulan, salinan kerja, checksum, rantai penguasaan, selisih jam, timeline, dan batas kesimpulan forensik."
moduleId: E2
competency: "Membuat manifest, memeriksa hash, menilai rantai penguasaan, dan menulis keterbatasan."
level: E
prerequisites: [E1]
readMinutes: 20
practiceMinutes: 75
tools: ["PowerShell atau sha256sum","Tabel di browser"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "RFC 3227; NIST SP 800-86; PowerShell 5.1; coreutils"
verified: 2026-12-24
evidence: "Manifest bukti, hasil verifikasi hash, dan formulir penyerahan."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related: []
---

# E2 — Forensik dasar dan integritas bukti

Anda menerima tiga berkas bukti. Hash satu berkas tidak cocok dengan catatan awal. Petugas berkata, "Ukurannya sama kok."

**Apa yang sudah pasti, dan apa yang belum?**

<details><summary>Bandingkan jawaban Anda

Pasti: isi salinan Anda tidak identik dengan berkas yang dicatat di awal. Belum pasti: bagian mana yang berubah, kapan, oleh siapa, dan apakah disengaja. Ukuran sama tidak membantu; mengganti satu angka tidak mengubah ukuran.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) mengurutkan bukti menurut mudahnya hilang, (2) membuat dan memeriksa hash, (3) menilai rantai penguasaan, (4) menulis batas kesimpulan.

> **Prasyarat:** [E1](../05-respons/e1-respons-insiden.md).  Membaca sekitar 20 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Tujuan forensik: temuan yang bisa diperiksa orang lain

**Forensik digital** mengumpulkan dan menganalisis bukti sedemikian rupa sehingga orang lain dapat mengulang dan memeriksa kesimpulannya. [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final) membaginya menjadi pengumpulan, pemeriksaan, analisis, dan pelaporan. Kebutuhan hukum berbeda menurut kasus; libatkan bagian hukum sejak awal.

## Urutan pengumpulan

[RFC 3227](https://www.rfc-editor.org/rfc/rfc3227) menganjurkan mulai dari yang paling mudah hilang:

1. Memori, koneksi, dan proses yang sedang berjalan.
2. Berkas sementara dan log yang akan diputar.
3. Disk.
4. Log jarak jauh dan data pemantauan.
5. Konfigurasi fisik, topologi, dan arsip.

Mematikan komputer menghapus kelompok pertama. Membiarkannya menyala memberi kesempatan perubahan. Pilihan itu keputusan tim yang berwenang, dan alasannya dicatat.

## Hash dan manifest

```mermaid
sequenceDiagram
    participant P as Petugas pengumpul
    participant L as Penyimpanan bukti
    participant A as Analis
    P->>P: Kumpulkan, hitung SHA-256
    P->>L: Serahkan asli dan manifest terpisah
    L->>A: Salinan kerja
    A->>A: Hitung ulang SHA-256
    A->>L: Cocok atau tidak, tertulis
```

Versi teks: hash dihitung saat pengumpulan, disimpan terpisah dari bukti, lalu dihitung ulang pada salinan kerja sebelum analisis.

> **Analogi:** segel bernomor pada kotak barang bukti. Segel utuh menunjukkan kotak belum dibuka. Batas analoginya: segel rusak terlihat di satu tempat, sedangkan hash yang berbeda tidak menunjukkan bagian mana yang berubah atau siapa yang melakukannya.

Contoh dikerjakan di PowerShell:

```powershell
Set-Content -Path contoh.txt -Value "status=403" -NoNewline -Encoding ascii
(Get-FileHash contoh.txt).Hash
Set-Content -Path contoh.txt -Value "status=200" -NoNewline -Encoding ascii
(Get-FileHash contoh.txt).Hash
```

Kedua isi berukuran sepuluh byte, tetapi hash-nya sama sekali berbeda. Kerjakan di folder latihan kosong.

Hash cocok membuktikan isi sama dengan saat hash dicatat. Hash tidak membuktikan bahwa berkas itu benar sejak awal.

## Rantai penguasaan

**Rantai penguasaan** (*chain of custody*) mencatat siapa memegang bukti, kapan, untuk apa, dan di mana. Setiap perpindahan memiliki pelepas dan penerima.

| Hash | Penguasaan | Arti |
|---|---|---|
| Cocok | Lengkap | Kuat |
| Cocok | Ada jeda | Isi sama; jelaskan jedanya |
| Berbeda | Lengkap | Ambil ulang; cari kapan berubah |
| Berbeda | Ada jeda | Jangan dipakai untuk kesimpulan |

## Timeline

Gabungkan artefak ke satu zona waktu. Simpan waktu asli, koreksi, dan hasilnya dalam kolom terpisah:

| Waktu tercatat | Koreksi | UTC | WIB | Sumber | Fakta |
|---|---|---|---|---|---|
| 03:14:00 | −420 dtk | 03:07:00 | 10.07.00 | PC-TU-3 | Koneksi berkala dimulai |

Tuliskan arah koreksinya. "Jam host lebih cepat 420 detik, sehingga dikurangi 420."

## Batas pernyataan

Bedakan **dibaca**, **disalin**, dan **dikirim keluar**. Berkas yang diarsipkan belum tentu dikirim. Akun yang dipakai belum tentu dipakai pemiliknya. Bila bukti tidak menjawab, tulis bukti apa yang akan menjawabnya.

Laporan forensik juga mencantumkan alat dan versinya, langkah yang diambil, perubahan yang tidak dapat dihindari, dan data yang tidak dikumpulkan. [Panduan forensik](../07-panduan-alat/autopsy-dan-manifest-bukti.md) menunjukkan alur dengan Autopsy dan alternatif lokalnya.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Membuka bukti asli untuk "melihat sebentar" | Waktu akses dan isi dapat berubah | Bekerja pada salinan yang hash-nya cocok | Bukti asli telanjur dibuka |
| Menyimpan manifest bersama bukti | Keduanya dapat diubah bersamaan | Simpan terpisah dengan akses berbeda | Manifest berubah atau hilang |
| "Akun s_31, berarti orangnya s_31" | Akun dapat dipakai pihak lain | Tulis akun, cari bukti pendukung lain | Ada rencana tindakan terhadap orang |

## Tugas terpandu dan mandiri

**Terpandu:** kerjakan contoh hash di atas, lalu buat manifest satu baris untuk berkas latihan Anda. **Mandiri:**

- **[BT-E2 — Bukti yang berubah di tengah jalan](/blue-team/lab/bt-e2)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. Apa yang dibuktikan hash yang cocok?
2. Mengapa memori dikumpulkan sebelum disk?
3. Rantai penguasaan memiliki jeda empat jam. Apakah bukti dibuang?

**Jelaskan kembali dalam 90 detik:** jelaskan mengapa ukuran berkas yang sama tidak membuktikan isinya sama.

<details><summary>Kunci dan alasannya

1. Isi berkas identik dengan saat hash itu dicatat. Kebenaran isi dan asalnya memerlukan bukti lain.
2. Memori hilang saat perangkat mati dan terus berubah, sedangkan disk bertahan lebih lama.
3. Tidak otomatis. Catat jedanya, periksa hash, cari penjelasan, dan serahkan penilaian pemakaiannya kepada koordinator atau bagian hukum.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: apa yang dihitung hash dan apa yang tidak dijelaskannya.

</details>

## Ringkasan keputusan

- Hash dihitung sebelum bukti dibuka, manifest disimpan terpisah.
- Integritas dan penguasaan dinilai sebagai dua hal.
- Tulis batas kesimpulan dan bukti yang masih dibutuhkan.

**Berikutnya:** [E3](../05-respons/e3-pemulihan-dan-backup.md).

## Bacaan beranotasi

- [RFC 3227](https://www.rfc-editor.org/rfc/rfc3227). Panduan pengumpulan dan pengarsipan bukti (BCP 55).
- [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final). Mengintegrasikan teknik forensik ke respons insiden.
- [Microsoft Learn, Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash). Algoritma dan contoh.

Semua tautan di atas diakses 24 Desember 2026.
