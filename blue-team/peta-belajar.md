---
description: "Peta belajar Blue Team: urutan, perkiraan jam, syarat berpindah tingkat, dan contoh jadwal mingguan."
verified: 2026-12-24
related: []
---

# Peta belajar

> **Ringkasan:** Urutan yang disarankan adalah A sampai F, dengan proyek di antaranya. Angka jam adalah perkiraan penyusun dan belum diukur pada pemelajar.

```mermaid
flowchart TD
    T[Tes penempatan] --> A[A Fondasi]
    A --> B[B Telemetri]
    B --> C[C Operasi SOC]
    C --> P1[Proyek 1]
    P1 --> D[D Deteksi]
    D --> P2[Proyek 2]
    P2 --> E[E Respons dan pemulihan]
    E --> P3[Proyek 3]
    P3 --> F[F Cloud, otomasi, tata kelola]
    F --> P4[Proyek 4]
    E --> S[Satu jalur pendalaman]
    F --> S
```

Versi teks: tes penempatan, Tingkat A, B, C, Proyek 1, D, Proyek 2, E, Proyek 3, F, Proyek 4. Jalur pendalaman dapat dimulai setelah Tingkat E.

## Tingkat dan hasilnya

| Tingkat | Modul | Anda mampu | Syarat berpindah |
|---|---|---|---|
| A Fondasi | [A1](01-fondasi/a1-peran-aset-dan-risiko.md), [A2](01-fondasi/a2-perjalanan-permintaan.md), [A3](01-fondasi/a3-windows-dan-linux.md), [A4](01-fondasi/a4-event-log-alert-incident.md) | Menjelaskan aset, alur permintaan, dan arti log | BT-001 varian benar tanpa petunjuk |
| B Telemetri | [B1](02-telemetri/b1-windows-event-dan-sysmon.md), [B2](02-telemetri/b2-linux-journal-dan-syslog.md), [B3](02-telemetri/b3-jaringan-wireshark-dan-zeek.md), [B4](02-telemetri/b4-observabilitas-web-api-android.md) | Menyatukan bukti dari beberapa sumber | Timeline yang dapat diulang orang lain |
| C Operasi SOC | [C1](03-operasi-soc/c1-pengumpulan-dan-mutu-log.md), [C2](03-operasi-soc/c2-siem-baseline-dan-dashboard.md), [C3](03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md), [C4](03-operasi-soc/c4-email-identitas-dan-akses.md) | Menilai mutu data dan mengelola antrean | [Proyek 1](10-proyek-akhir/pro-1-shift-pertama.md) dinilai minimal 80 |
| D Deteksi | [D1](04-deteksi/d1-rekayasa-deteksi.md), [D2](04-deteksi/d2-kualitas-deteksi.md), [D3](04-deteksi/d3-threat-hunting-dan-intelijen.md), [D4](04-deteksi/d4-sensor-endpoint-dan-integritas.md) | Membuat dan mengukur deteksi | [Proyek 2](10-proyek-akhir/pro-2-deteksi-yang-terlalu-sering.md) dengan hasil uji jujur |
| E Respons | [E1](05-respons/e1-respons-insiden.md), [E2](05-respons/e2-forensik-dan-integritas-bukti.md), [E3](05-respons/e3-pemulihan-dan-backup.md), [E4](05-respons/e4-hardening-dan-patch.md) | Memutuskan, menjaga bukti, memulihkan | [Proyek 3](10-proyek-akhir/pro-3-gangguan-lintas-layanan.md) dinilai |
| F Lanjutan | [F1](06-lanjutan/f1-cloud-dan-iam.md), [F2](06-lanjutan/f2-container-cicd-dan-sbom.md), [F3](06-lanjutan/f3-otomasi-soc.md), [F4](06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md) | Meninjau cloud, mengotomasi, merancang SOC | [Proyek 4](10-proyek-akhir/pro-4-pimpin-operasi-pertahanan.md) dibela di depan penilai |

Halaman [kompetensi](/blue-team/kompetensi) mencatat bukti untuk setiap modul.

## Contoh jadwal 8 jam per minggu

| Minggu | Kegiatan |
|---|---|
| 1–2 | Tes penempatan, Tingkat A |
| 3–5 | Tingkat B dan dua panduan alat |
| 6–8 | Tingkat C dan Proyek 1 |
| 9–11 | Tingkat D dan Proyek 2 |
| 12–14 | Tingkat E dan Proyek 3 |
| 15–17 | Tingkat F dan Proyek 4 |
| 18–20 | Satu jalur pendalaman dan perapian portofolio |

Jadwal ini contoh. Tertinggal satu minggu lebih baik daripada menyalin jawaban agar tepat waktu.

## Kebiasaan yang membuat berhasil

- **Catatan kesalahan.** Simpan daftar "saya mengira … padahal …". Baca lagi sebelum proyek.
- **Jeda.** Set varian dikerjakan beberapa hari setelah set utama.
- **Teman penilai.** Tukarkan hasil kerja; pakai rubrik yang sama.
- **Satu alat sampai nyaman.** Menguasai SQLite lebih berguna daripada membuka lima SIEM sebentar-sebentar.

## Setelah selesai

Rapikan dua atau tiga hasil terbaik menurut [panduan portofolio](portofolio-dan-anonimisasi.md). Bila ingin mendalami aplikasi web, API, atau Android, lanjutkan ke jalur lain di situs ini. Untuk pengalaman nyata, cari magang, tim keamanan kampus, atau komunitas yang memberi izin dan pendampingan.
