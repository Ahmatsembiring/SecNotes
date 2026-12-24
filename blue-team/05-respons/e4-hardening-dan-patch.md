---
description: "Inventaris perangkat lunak, advisori, CVSS, EPSS, KEV, jendela perubahan, rollback, dan pengecualian risiko."
moduleId: E4
competency: "Memprioritaskan perbaikan dari inventaris dan advisori, lengkap dengan pemilik, uji, dan rollback."
level: E
prerequisites: [E3]
readMinutes: 18
practiceMinutes: 75
tools: ["Tabel di browser","SQLite"]
os: ["Windows 11", "Linux", "WSL2"]
versions: "CVSS v4.0; EPSS; CISA KEV; NIST SP 800-40 Rev. 4"
verified: 2026-12-24
evidence: "Rencana perbaikan berurutan dan keputusan pengecualian."
passCriteria: "Soal objektif lab benar semua dan rubrik minimal 80 menurut penilai."
related:
  - owasp-top10/A06-vulnerable-components.md
  - owasp-top10/A05-security-misconfiguration.md
---

# E4 — Hardening, patch, dan pengecualian risiko

Daftar perbaikan berisi 140 item "High" dan "Critical". Jendela perubahan malam ini cukup untuk dua.

**Informasi apa, selain skor keparahan, yang Anda perlukan untuk memilih dua itu?**

<details><summary>Bandingkan jawaban Anda

Apakah kelemahannya sudah dieksploitasi, apakah host terpapar internet, seberapa penting layanannya, apakah versi yang terpasang memang terdampak, dan apakah perbaikannya dapat dibatalkan. Skor keparahan sendiri tidak mengetahui apa pun tentang kampus Anda.

</details>

> **Tujuan pembelajaran:** Setelah modul ini Anda dapat (1) mencocokkan inventaris dengan advisori, (2) menggabungkan CVSS, EPSS, KEV, dan paparan, (3) menyusun rencana dengan uji dan rollback, (4) menilai pengecualian risiko.

> **Prasyarat:** [E3](../05-respons/e3-pemulihan-dan-backup.md).  Membaca sekitar 18 menit; praktik sekitar 75 menit. Keduanya perkiraan penulis.

## Dari inventaris ke daftar kerja

```mermaid
flowchart LR
    I[Inventaris: produk, versi, pemilik] --> C{Terdampak advisori?}
    A[Advisori vendor] --> C
    C -- tidak --> S[Catat alasan]
    C -- ya --> P[Prioritas: eksploitasi, paparan, dampak]
    P --> T{Bisa diperbaiki sekarang?}
    T -- ya --> U[Uji, pasang, verifikasi, siap rollback]
    T -- belum --> E[Pengecualian berbatas waktu + kontrol pengganti]
```

Versi teks: cocokkan produk dan versi, tentukan prioritas, lalu pasang dengan uji atau buat pengecualian berbatas waktu. Tanpa inventaris, langkah pertama sudah gagal.

| Sinyal | Menjawab | Tidak menjawab |
|---|---|---|
| **CVSS** dasar | Seberapa parah sifat kelemahannya? | Apakah sedang dipakai penyerang; seberapa penting host Anda |
| **EPSS** | Berapa perkiraan peluang eksploitasi dalam 30 hari? | Dampaknya bagi Anda |
| **[KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)** | Apakah CISA mengetahui bukti eksploitasi nyata? | Kelemahan yang belum tercatat |
| Paparan dan kekritisan | Apa arti kelemahan ini **di sini**? | Sifat teknisnya |

[FIRST](https://www.first.org/cvss/v4-0/) menyatakan skor dasar CVSS perlu dilengkapi penilaian ancaman dan lingkungan. Memakai skor dasar sendirian berarti mengabaikan dua bagian itu.

> **Analogi:** atap bocor di gudang kosong dan jendela pecah di ruang server. Kerusakan atap mungkin lebih besar, tetapi jendela itu yang Anda tutup malam ini. Batas analoginya: Anda bisa melihat seluruh gedung, sedangkan perangkat lunak yang tidak tercatat di inventaris tidak terlihat sampai bermasalah.

## Contoh dikerjakan

| Item | CVSS | EPSS | Dieksploitasi | Internet | Kekritisan |
|---|---|---|---|---|---|
| X | 9,8 | 0,02 | tidak | tidak | 2 |
| Y | 7,2 | 0,58 | ya | ya | 4 |
| Z | 8,8 | 0,04 | tidak | tidak | 5 |

1. **Y** pertama: dieksploitasi dan terpapar.
2. **Z** kedua: kekritisan 5. Akses internal tetap perlu dinilai.
3. **X** ketiga walaupun skornya tertinggi: host kurang penting dan tidak terpapar.

Tuliskan asumsinya: "tidak terpapar internet" harus diperiksa dari konfigurasi, bukan ingatan.

## Rencana yang dapat dijalankan

| Bagian | Contoh |
|---|---|
| Pemilik | Unit TI Infrastruktur |
| Waktu | 22.00–23.00 WIB |
| Uji sebelum | Staging: login, unggah berkas |
| Uji sesudah | Tiga alur utama dan rasio 5xx selama 30 menit |
| Pemicu rollback | 5xx > 2% selama 5 menit (asumsi latihan) |
| Cara rollback | Paket sebelumnya dan konfigurasi cadangan |
| Pemutus | Pemilik portal |
| Verifikasi | Versi terpasang terbaca dari host, bukan dari tiket |

[NIST SP 800-40 Rev. 4](https://csrc.nist.gov/pubs/sp/800/40/r4/final) memandang patching sebagai pemeliharaan pencegahan: biaya rutin yang direncanakan, bukan kejutan.

## Pengecualian yang sehat

Pengecualian memuat alasan, kontrol pengganti, tanggal berakhir, pemilik, dan penanda tangan yang berwenang menerima risiko. Pengecualian yang berakhir **tidak** diperpanjang otomatis. Tanpa kontrol pengganti, pengecualian hanya mencatat bahwa kita membiarkannya.

## Hardening

**Hardening** mengurangi yang terbuka: layanan yang tidak dipakai, akun bawaan, izin longgar, dan pengaturan lemah. Mulai dari acuan yang sudah ada, uji di lingkungan terpisah, dan pantau penyimpangannya seperti di modul [A3](../01-fondasi/a3-windows-dan-linux.md). Pengaturan yang terlalu ketat tanpa uji dapat menghentikan layanan.

## Kesalahan pemula

| Kekeliruan | Mengapa keliru | Perbaikan | Eskalasi bila |
|---|---|---|---|
| Mengurutkan dari CVSS tertinggi | Mengabaikan eksploitasi dan paparan | Gabungkan empat sinyal | Kelemahan sudah dieksploitasi pada host terpapar |
| Membandingkan versi sebagai teks | "920" dianggap lebih besar dari "1000" | Bandingkan sebagai angka atau pakai alat versi | Hasil pemindai dan inventaris berbeda |
| Menutup tiket setelah pemasangan | Pemasangan bisa gagal diam-diam | Verifikasi versi dan fungsi | Versi lama masih berjalan |

## Tugas terpandu dan mandiri

**Terpandu:** ubah EPSS X menjadi 0,70 dan paparannya menjadi ya. Tulis ulang urutannya beserta alasannya. **Mandiri:**

- **[BT-E4 — Delapan perbaikan, satu jendela perubahan](/blue-team/lab/bt-e4)**: baca tab Langkah (data contoh), kerjakan set utama, lalu ulangi dengan set varian.

## Uji pemahaman

1. CVSS 9,8 tidak Anda dahulukan. Bagaimana menjelaskannya?
2. Apa kontrol pengganti yang masuk akal untuk server yang tidak bisa ditambal?
3. Produk tidak muncul di advisori. Apakah aman?

**Jelaskan kembali dalam 90 detik:** jelaskan kepada pemilik situs berita mengapa situsnya ditambal sebelum server yang skornya lebih tinggi.

<details><summary>Kunci dan alasannya

1. Tunjukkan bahwa host tidak terpapar, belum ada bukti eksploitasi, dan item lain menggabungkan ketiganya. Sebutkan tenggat untuk item 9,8 itu.
2. Pembatasan jaringan, pemantauan tambahan, penghapusan hak, atau penghentian fungsi rentan. Pilihannya harus benar-benar mengurangi kelemahan itu.
3. Tidak ada informasi. Periksa apakah inventaris tepat, produk masih didukung, dan sumber advisorinya benar.

Untuk penjelasan 90 detik, pendengar Anda harus dapat menjawab: beda keparahan, peluang, dan paparan.

</details>

## Ringkasan keputusan

- Pastikan versi terdampak sebelum memprioritaskan.
- Gabungkan eksploitasi, paparan, kekritisan, dan keparahan.
- Pengecualian memiliki tanggal akhir dan penanda tangan.

**Berikutnya:** [F1](../06-lanjutan/f1-cloud-dan-iam.md).

## Bacaan beranotasi

- [FIRST, CVSS v4.0](https://www.first.org/cvss/v4-0/). Kelompok metrik dasar, ancaman, dan lingkungan.
- [FIRST, EPSS](https://www.first.org/epss/). Model perkiraan peluang eksploitasi.
- [CISA, Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog). Katalog kelemahan dengan bukti eksploitasi.
- [NIST SP 800-40 Rev. 4](https://csrc.nist.gov/pubs/sp/800/40/r4/final). Perencanaan patch tingkat organisasi.

Semua tautan di atas diakses 24 Desember 2026.
