---
description: "MySQL, MariaDB, dan PostgreSQL: layanan, akun, hak akses, transaksi, backup, dan restore."
moduleId: M15
---

# M15 · Database Server Administration

MySQL, MariaDB, dan PostgreSQL: layanan, akun, hak akses, transaksi, backup, dan restore.

## Yang akan Anda kuasai

- Menjelaskan koneksi lokal dan jarak jauh.
- Memberi hak minimum kepada akun aplikasi.
- Menjelaskan transaksi.
- Membuat backup dan membuktikan restore.
- Mengamankan konfigurasi dasar.

**Prasyarat:** [Server Fundamentals](../../linux-server/fundamentals/INDEX.md)

## Materi

1. [Layanan, koneksi, akun, dan transaksi](akun-dan-hak-akses.md) — Hak minimum untuk aplikasi, dibuktikan pada MariaDB 11.8 dan PostgreSQL 17.
2. [Backup dan restore database](backup-dan-restore.md) — Backup logis yang konsisten dan cara membuktikan hasil pemulihannya.

## Command pada modul ini

[`systemctl`](../../command-reference/linux/systemctl.md) · [`ss`](../../command-reference/linux/ss.md) · [`journalctl`](../../command-reference/linux/journalctl.md) · [`curl`](../../command-reference/linux/curl.md)

## Praktik dan evaluasi

- [LAB-15](../../laboratories/LAB-15.md) — praktik terpandu modul ini
- [Uji pemahaman M15](../../assessments/uji-15.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [A03 Injection](../../../owasp-top10/A03-injection.md)
- [Firewall and Server Security](../../linux-server/firewall/INDEX.md)
