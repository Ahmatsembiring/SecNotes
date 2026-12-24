---
description: "systemd, unit file, target, journal, cron, dan timer: menjalankan program secara andal."
moduleId: M08
---

# M08 · Linux Service Management

systemd, unit file, target, journal, cron, dan timer: menjalankan program secara andal.

## Yang akan Anda kuasai

- Menulis dan memvalidasi unit file.
- Membedakan active dan enabled.
- Menelusuri dependency dan penyebab layanan gagal.
- Membaca journal.
- Memilih antara cron dan systemd timer.

**Prasyarat:** [Process and Resource Management](../../linux/processes/INDEX.md)

## Materi

1. [systemd dan unit file](systemd-dan-unit.md) — Menulis layanan sendiri, membaca statusnya, dan memperbaikinya saat gagal.
2. [Penjadwalan: cron dan systemd timer](penjadwalan.md) — Menjalankan tugas berkala yang dapat dipantau dan tidak bertumpuk.

## Command pada modul ini

[`systemctl`](../../command-reference/linux/systemctl.md) · [`journalctl`](../../command-reference/linux/journalctl.md) · [`service`](../../command-reference/linux/service.md) · [`crontab`](../../command-reference/linux/crontab.md) · [`systemd-analyze`](../../command-reference/linux/systemd-analyze.md)

## Praktik dan evaluasi

- [LAB-08](../../laboratories/LAB-08.md) — praktik terpandu modul ini
- [Uji pemahaman M08](../../assessments/uji-08.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [Linux Server Monitoring and Troubleshooting](../../linux-server/monitoring/INDEX.md)
- [Windows Process and Service](../../windows/processes/INDEX.md)
