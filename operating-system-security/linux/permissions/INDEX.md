---
description: "Bagaimana Linux mengenali pengguna, memutuskan akses, dan cara merancang hak akses yang aman."
moduleId: M05
---

# M05 · Linux User and Permission

Bagaimana Linux mengenali pengguna, memutuskan akses, dan cara merancang hak akses yang aman.

## Yang akan Anda kuasai

- Menjelaskan UID, GID, dan group.
- Membaca dan menghitung permission oktal maupun simbolik.
- Merancang folder bersama dengan group dan ACL.
- Menjelaskan format passwd, group, shadow, dan sudoers.
- Menjelaskan SUID, SGID, sticky bit, dan capabilities secara konseptual.

**Prasyarat:** [Linux Filesystem](../../linux/filesystem/INDEX.md)

## Materi

1. [Pengguna, group, dan file identitas](pengguna-dan-group.md) — UID, GID, format /etc/passwd, /etc/shadow, /etc/group, dan sudoers dengan data sintetis.
2. [Permission, ACL, dan bit khusus](model-permission.md) — Cara kernel memutuskan akses dan cara merancang folder bersama tanpa 777.

## Command pada modul ini

[`whoami`](../../command-reference/linux/whoami.md) · [`id`](../../command-reference/linux/id.md) · [`groups`](../../command-reference/linux/groups.md) · [`who`](../../command-reference/linux/who.md) · [`w`](../../command-reference/linux/w.md) · [`last`](../../command-reference/linux/last.md) · [`getent`](../../command-reference/linux/getent.md) · [`chmod`](../../command-reference/linux/chmod.md) · [`chown`](../../command-reference/linux/chown.md) · [`chgrp`](../../command-reference/linux/chgrp.md) · [`umask`](../../command-reference/linux/umask.md) · [`getfacl`](../../command-reference/linux/getfacl.md) · [`setfacl`](../../command-reference/linux/setfacl.md) · [`sudo`](../../command-reference/linux/sudo.md)

## Praktik dan evaluasi

- [LAB-05](../../laboratories/LAB-05.md) — praktik terpandu modul ini
- [Uji pemahaman M05](../../assessments/uji-05.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [Windows User, Permission and Security](../../windows/permissions/INDEX.md)
- [Operating System Security](../../security/INDEX.md)
- [A01 Broken Access Control](../../../owasp-top10/A01-broken-access-control.md)
