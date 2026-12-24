---
description: "Batas keamanan, kontrol akses, isolasi, pengerasan, integritas, dan respons insiden di Linux maupun Windows."
moduleId: OS25
---

# OS25 · Operating System Security

Batas keamanan, kontrol akses, isolasi, pengerasan, integritas, dan respons insiden di Linux maupun Windows.

## Yang akan Anda kuasai

- Menjelaskan batas keamanan sebuah sistem operasi.
- Membedakan DAC, MAC, dan RBAC.
- Menjelaskan ASLR, DEP, sandbox, dan isolasi container.
- Menyusun baseline dan program patch.
- Menjelaskan relevansi setiap konsep bagi empat peran.

**Prasyarat:** [Linux User and Permission](../linux/permissions/INDEX.md); [Windows User, Permission and Security](../windows/permissions/INDEX.md)

## Materi

1. [Batas keamanan dan kontrol akses](batas-dan-kontrol-akses.md) — Di mana keputusan dibuat dan model apa yang dipakai.
2. [Isolasi proses dan perlindungan memori](isolasi-dan-memori.md) — ASLR, DEP, sandbox, dan apa yang sebenarnya diisolasi container.
3. [Pengerasan, patch, integritas, dan respons insiden](pengerasan-dan-operasi.md) — Program kerja berkelanjutan untuk menjaga sistem tetap aman.

## Command pada modul ini

[`sha256sum`](../command-reference/linux/sha256sum.md) · [`Get-FileHash`](../command-reference/powershell/get-filehash.md) · [`getfacl`](../command-reference/linux/getfacl.md) · [`icacls`](../command-reference/cmd/icacls.md) · [`systemd-analyze`](../command-reference/linux/systemd-analyze.md) · [`ss`](../command-reference/linux/ss.md) · [`journalctl`](../command-reference/linux/journalctl.md) · [`Get-WinEvent`](../command-reference/powershell/get-winevent.md)

## Praktik dan evaluasi

- [LAB-25](../laboratories/LAB-25.md) — praktik terpandu modul ini
- [Uji pemahaman OS25](../assessments/uji-25.md) — kuis beralasan dengan rekomendasi pengulangan

## Materi berkaitan

- [Firewall and Server Security](../linux-server/firewall/INDEX.md)
- [Active Directory Fundamentals](../windows-server/active-directory/INDEX.md)
- [Jalur Blue Team](/blue-team)
- [OWASP Top 10 Web](../../owasp-top10/INDEX.md)
