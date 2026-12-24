---
description: "Jalur pendalaman analis SOC: korelasi alert, mutu penutupan, dan laporan shift senior."
prerequisites: [C3, D2, E1]
practiceMinutes: 180
evidence: "Daftar kasus, tinjauan mutu, dan laporan shift senior."
related: []
---

# Pendalaman — Analis SOC

> **Simulasi sintetis:** Lab jalur ini memakai data fiktif.

Analis pemula bertanya, "Apakah alert ini benar?" Analis senior juga bertanya, "Alert mana yang menceritakan kejadian yang sama, dan alert mana yang ditutup terlalu cepat?"

## Prasyarat

[C3](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md), [D2](../04-deteksi/d2-kualitas-deteksi.md), [E1](../05-respons/e1-respons-insiden.md), dan [Proyek 1](../10-proyek-akhir/pro-1-shift-pertama.md).

## Kompetensi tambahan

**1. Korelasi yang beralasan.** Gabungkan alert berdasarkan entitas (akun, host, alamat), waktu, dan perilaku. Tulis alasan penggabungan **dan** syarat untuk memisahkannya lagi. Pengelompokan yang terlalu longgar menghasilkan satu kasus raksasa yang tidak dapat ditutup.

| Dasar | Kuat bila | Lemah bila |
|---|---|---|
| Akun sama | Akun dipakai satu orang | Akun layanan bersama |
| Host sama | Rentang waktu dekat | Server dengan ribuan pengguna |
| Alamat IP sama | Alamat tetap | NAT, VPN, jaringan kampus |

**2. Tinjauan mutu.** Ambil contoh penutupan berdasarkan risiko: severity tinggi, aset kritis, ditutup sangat cepat, atau tanpa alasan. Tambahkan contoh acak agar pola yang tidak diduga ikut terlihat. Tinjauan menilai proses; jangan memakainya untuk mempermalukan orang.

**3. Umpan balik ke deteksi.** Setiap minggu serahkan tiga hal kepada pemilik deteksi: aturan paling banyak ditutup sebagai derau, kasus yang ditemukan tanpa alert, dan konteks yang selalu dicari manual.

## Hasil kerja pembeda

- [ ] Daftar kasus dari puluhan alert, dengan alasan penggabungan.
- [ ] Tinjauan penutupan: contoh, temuan, dan usulan.
- [ ] Laporan shift senior satu halaman: pola, risiko, permintaan keputusan.

**[Kerjakan SP-1](/blue-team/lab/sp-1)**

## Kriteria penilaian senior

| Kriteria | Tanda sudah tercapai |
|---|---|
| Kompromi | Menjelaskan apa yang sengaja tidak dikerjakan pada shift itu |
| Bukti | Setiap kasus dapat ditelusuri ke alert dan log |
| Pengaruh | Usulan disampaikan sehingga tim lain mau melakukannya |
| Pembinaan | Catatan tinjauan membuat rekan lebih baik, bukan takut |

## Langkah lanjutan

Bangun kumpulan catatan kasus dari lab, masing-masing dua halaman: pertanyaan, bukti, alternatif yang ditolak, keputusan. Minta rekan menantang kesimpulannya. Bila memiliki akses sah ke SIEM lewat magang atau kampus, tulis pengalaman itu terpisah dari latihan ini.

Kembali ke [jalur pendalaman](INDEX.md).
