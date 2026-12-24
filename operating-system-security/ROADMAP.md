---
description: "Urutan belajar yang disarankan, perkiraan waktu, dan bukti kompetensi untuk setiap tahap."
---

# Roadmap OS Security

Waktu adalah perkiraan untuk 1–2 jam belajar per hari. Lanjutkan setelah buktinya tercapai, bukan setelah harinya habis.

| Tahap | Modul | Perkiraan | Bukti Anda siap lanjut |
|---|---|---|---|
| 1. Dasar Linux | M01–M04 | 2 minggu | Menjawab pertanyaan tentang log dengan satu pipeline |
| 2. Administrasi Linux | M05–M11 | 4 minggu | Layanan sendiri berjalan sebagai pengguna biasa, dengan backup teruji |
| 3. Linux Server | M12–M17 | 4 minggu | Mendiagnosis 502 dan disk penuh dengan bukti |
| 4. Windows | M18–M22 | 3 minggu | Laporan PowerShell dan kronologi Event Log |
| 5. Windows Server | M23–M24 | 3 minggu | Menjelaskan rantai akses AGDLP dan alur Kerberos |
| 6. Keamanan | OS25 dan studi kasus | 2 minggu | Menyelesaikan tiga kasus tanpa membuka pembahasan |

```mermaid
flowchart LR
  A["Dasar Linux"] --> B["Administrasi Linux"] --> C["Linux Server"] --> F["Keamanan"]
  A --> D["Windows"] --> E["Windows Server"] --> F
```

## Jalur menurut peran

| Peran | Prioritas |
|---|---|
| System administrator | M01–M24 berurutan, semua lab |
| SOC analyst | M01–M06, M09, M18, M21, M22, OS25, lalu [Jalur Blue Team](/blue-team) |
| Security engineer | M05, M08, M13, M16, M21, M23–M24, OS25 |
| Pentester | M01–M11, M18–M22, OS25 sebagai dasar sebelum [OWASP Top 10](../owasp-top10/INDEX.md) |

## Cara belajar setiap modul

1. Baca materi dan tebak output sebelum menjalankan command.
2. Kerjakan lab dan catat yang mengejutkan Anda.
3. Kerjakan uji pemahaman tanpa membuka materi.
4. Jelaskan satu konsep kepada orang lain.
5. Ulangi soal yang salah setelah beberapa hari.
