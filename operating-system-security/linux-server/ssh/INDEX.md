---
description: "Cara SSH membuktikan identitas, konfigurasi aman, transfer file, dan pencatatannya."
moduleId: M13
---

# M13 · SSH and Remote Administration

Cara SSH membuktikan identitas, konfigurasi aman, transfer file, dan pencatatannya.

## Yang akan Anda kuasai

- Menjelaskan pertukaran kunci dan host key.
- Membuat dan memasang kunci pribadi.
- Mengeraskan sshd tanpa mengunci diri.
- Memindahkan file dengan aman.
- Membaca log autentikasi.

**Prasyarat:** [Linux User and Permission](../../linux/permissions/INDEX.md); [Linux Networking](../../linux/networking/INDEX.md)

## Materi

1. [Cara kerja SSH](cara-kerja-ssh.md) — Tiga lapis protokol dan dua arah pembuktian identitas.
2. [Mengamankan server SSH](mengamankan-ssh.md) — Perubahan bertahap yang tervalidasi, lengkap dengan rollback dan pembacaan log.

## Command pada modul ini

[`ssh`](../../command-reference/linux/ssh.md) · [`ssh-keygen`](../../command-reference/linux/ssh-keygen.md) · [`scp`](../../command-reference/linux/scp.md) · [`sftp`](../../command-reference/linux/sftp.md) · [`journalctl`](../../command-reference/linux/journalctl.md) · [`last`](../../command-reference/linux/last.md)

## Praktik dan evaluasi

- [LAB-13](../../laboratories/LAB-13.md) — praktik terpandu modul ini
- [Uji pemahaman M13](../../assessments/uji-13.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [Firewall and Server Security](../../linux-server/firewall/INDEX.md)
- [Autentikasi API](../../../api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md)
- [Jalur Blue Team](/blue-team)
