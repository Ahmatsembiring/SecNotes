# Progres — Operating System Security & Command Line Mastery

Diperbarui: 2026-12-24. Berkas ini mencatat status kerja, bukan materi belajar.

| Phase | Status |
|---|---|
| 1–3. Audit, riset sumber resmi, kurikulum | Selesai |
| 4. Linux M01–M11 | Selesai |
| 5. Linux Server M12–M17 | Selesai |
| 6. Windows M18–M22 | Selesai |
| 7. Windows Server dan Active Directory M23–M24 | Selesai; labnya belum dijalankan |
| 8. Keamanan sistem operasi | Selesai |
| 9. Ensiklopedia command | Selesai: 108 Linux, 36 CMD, 21 PowerShell |
| 10. Simulator terminal | Selesai: 15 latihan, 5 tantangan, 8 soal output |
| 11. Laboratorium dan studi kasus | Selesai: 25 lab, 10 kasus |
| 12. Soal dan pembahasan | Selesai: 200 soal modul, 165 soal command |
| 13. Integrasi website | Selesai |
| 14. Pengujian dan review akhir | Selesai: 725 unit test dan 45 uji browser lulus |

Rincian angka dan hasil uji: `reports/OS-SECURITY-COVERAGE.md`.

## Pekerjaan berikutnya

1. Jalankan LAB-23 dan LAB-24 pada VM Windows Server, rekam keluarannya, lalu ubah `verified: docs` menjadi `tested`.
2. Lengkapi 14 command yang belum diuji langsung (daftarnya ada di laporan cakupan).
3. Buka URL gnu.org dari jaringan yang dapat menjangkaunya.

## Catatan teknis

- Markdown di `operating-system-security/` adalah sumber kebenaran. Perekam dan generatornya sekali pakai dan tidak disimpan.
- `verified: tested` berarti contoh dijalankan sungguhan; `docs` berarti disusun dari dokumentasi resmi.
- Perekaman memakai container Ubuntu 24.04, Fedora 45, Arch, MariaDB 11.8, dan PostgreSQL 17, serta Windows 11.
