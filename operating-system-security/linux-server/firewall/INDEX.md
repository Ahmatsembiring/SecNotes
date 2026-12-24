---
description: "Firewall stateful, default deny, SELinux, AppArmor, dan pengerasan dengan validasi serta rollback."
moduleId: M16
---

# M16 · Firewall and Server Security

Firewall stateful, default deny, SELinux, AppArmor, dan pengerasan dengan validasi serta rollback.

## Yang akan Anda kuasai

- Menjelaskan firewall stateful dan default deny.
- Menulis kebijakan UFW, nftables, dan firewalld.
- Menjelaskan MAC dengan SELinux dan AppArmor.
- Mengubah konfigurasi dengan cadangan, validasi, dan rollback.

**Prasyarat:** [Linux Networking](../../linux/networking/INDEX.md); [SSH and Remote Administration](../../linux-server/ssh/INDEX.md)

## Materi

1. [Arsitektur firewall Linux](firewall-linux.md) — Netfilter, status koneksi, dan kebijakan yang sama dalam tiga alat.
2. [SELinux, AppArmor, dan pengerasan server](mac-dan-pengerasan.md) — Lapis kontrol di atas permission biasa dan urutan pengerasan yang dapat dibatalkan.

## Command pada modul ini

[`ufw`](../../command-reference/linux/ufw.md) · [`nft`](../../command-reference/linux/nft.md) · [`firewall-cmd`](../../command-reference/linux/firewall-cmd.md) · [`ss`](../../command-reference/linux/ss.md) · [`systemd-analyze`](../../command-reference/linux/systemd-analyze.md)

## Praktik dan evaluasi

- [LAB-16](../../laboratories/LAB-16.md) — praktik terpandu modul ini
- [Uji pemahaman M16](../../assessments/uji-16.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [Operating System Security](../../security/INDEX.md)
- [Windows User, Permission and Security](../../windows/permissions/INDEX.md)
- [Jalur Blue Team](/blue-team)
