# Laporan Coverage Dokumentasi

> Dihasilkan otomatis (`npm run content:report`) pada 2026-12-23. Deteksi berbasis **judul heading** di sumber — bukan penilaian isi.
> Kolom kosong (–) berarti tidak ada heading yang cocok dengan pola bagian tersebut; materinya mungkin tetap ada di dalam paragraf/tabel lain.

## Pola bagian pembelajaran yang dideteksi

| Bagian | Pola heading (regex, case-insensitive) |
|---|---|
| Ringkasan/Definisi | `ringkasan`, `taksonomi`, `posisi`, `overview`, `definisi` |
| Konsep & Akar Masalah | `konsep`, `mekanisme`, `akar masalah`, `root cause` |
| Pemetaan Target/Arsitektur | `pemetaan`, `arsitektur`, `peta` |
| Metodologi/Deteksi | `metodologi`, `deteksi`, `pengujian`, `teknik` |
| Studi Kasus/Skenario | `studi kasus`, `skenario`, `poc` |
| Jebakan Umum | `jebakan`, `false.?positive` |
| Mitigasi/Remediasi | `mitigasi`, `remediasi`, `pencegahan`, `kode aman` |
| Referensi | `referensi`, `sumber belajar` |

## Web Application Security

| Dokumen | Ringkasan/Definisi | Konsep & Akar Masalah | Pemetaan Target/Arsitektur | Metodologi/Deteksi | Studi Kasus/Skenario | Jebakan Umum | Mitigasi/Remediasi | Referensi |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Catatan Belajar — OWASP Top 10 (per Kelas, 1 File per Kelas) | – | – | ✓ | – | – | – | – | – |
| A01 | ✓ | – | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| A02 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A03 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A04 | – | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A05 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A06 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A07 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A08 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A09 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| A10 | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ |
| Catatan Belajar: Celah Kritis & Sinyal Arsitektur | – | ✓ | ✓ | ✓ | ✓ | – | – | ✓ |
| Peta Fitur Wajib Diuji — Dari Sudut Pandang Fitur, Bukan Kelas Kerentanan | – | – | ✓ | – | – | – | – | ✓ |

## Android & Mobile Application Security

| Dokumen | Ringkasan/Definisi | Konsep & Akar Masalah | Pemetaan Target/Arsitektur | Metodologi/Deteksi | Studi Kasus/Skenario | Jebakan Umum | Mitigasi/Remediasi | Referensi |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Catatan Belajar — OWASP Mobile Top 10 (2024), per Kelas, 1 File per Kelas | – | – | – | – | – | – | – | – |
| Roadmap Belajar — Jadi Senior Mobile Penetration Tester (Fokus Mobile Banking) | ✓ | – | ✓ | – | – | – | – | ✓ |
| M01 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M02 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M03 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M04 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M05 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M06 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M07 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M08 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M09 | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | ✓ |
| M10 | ✓ | ✓ | – | ✓ | ✓ | ✓ | ✓ | ✓ |
| Peta Fitur & API Wajib Diuji — Mobile Banking | – | – | – | – | – | – | – | ✓ |

## Dokumentasi Umum

| Dokumen | Ringkasan/Definisi | Konsep & Akar Masalah | Pemetaan Target/Arsitektur | Metodologi/Deteksi | Studi Kasus/Skenario | Jebakan Umum | Mitigasi/Remediasi | Referensi |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Dokumentasi OWASP Top 10 — Web & Mobile (2025) | – | – | – | ✓ | – | – | – | – |

## Celah yang terdeteksi pada modul inti (untuk dilengkapi kemudian)

- **Ringkasan/Definisi** tidak ditemukan sebagai heading di: A04.
- **Konsep & Akar Masalah** tidak ditemukan sebagai heading di: A01.
- **Pemetaan Target/Arsitektur** tidak ditemukan sebagai heading di: M01, M02, M03, M04, M05, M06, M07, M08, M09, M10.
- **Jebakan Umum** tidak ditemukan sebagai heading di: M01, M02, A02, M03, A03, M04, A04, M05, A05, M06, A06, M07, A07, M08, A08, M09, A09, A10.
- **Mitigasi/Remediasi** tidak ditemukan sebagai heading di: A01, A10.

## Catatan

- Bagian **Kesimpulan** tidak dipetakan karena tidak ada satu pun dokumen sumber yang memakai heading kesimpulan/penutup; website tidak membuat bagian yang tidak ada di sumber.
- Modul web (A0X) memakai struktur: Mekanisme & Root Cause → Pemetaan Target → Metodologi → Studi Kasus → Remediasi, sering diulang per BAGIAN.
- Modul mobile (M0X) memakai struktur seragam: Ringkasan & Taksonomi → Konsep & Akar Masalah → Skenario + Kode Rentan → Metodologi (MASTG) → Mitigasi & Kode Aman.
