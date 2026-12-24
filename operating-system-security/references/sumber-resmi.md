---
description: "Dokumentasi primer yang dipakai jalur ini dan cara memeriksa apakah informasinya masih berlaku."
---

# Sumber Resmi dan Versi Acuan

Versi diperiksa pada 24 Desember 2026. Periksa kembali sebelum memakai angka ini untuk keputusan produksi.

| Produk | Versi acuan | Sumber |
|---|---|---|
| Kernel Linux | 7.3 stabil; LTS 6.18, 6.12, 6.6, 6.1 | [kernel.org](https://www.kernel.org/) |
| Ubuntu | 26.04 LTS dan 24.04 LTS | [Ubuntu release cycle](https://ubuntu.com/about/release-cycle) |
| Debian | 13 | [Debian releases](https://www.debian.org/releases/) |
| Fedora | 45 | [Fedora docs](https://docs.fedoraproject.org/) |
| RHEL | 10 dan 9 | [RHEL life cycle](https://access.redhat.com/support/policy/updates/errata) |
| Windows 11 | 26H2 dan rilis yang masih didukung | [Windows 11 release information](https://learn.microsoft.com/en-us/windows/release-health/windows11-release-information) |
| Windows Server | 2025 dan 2022 | [Windows Server release info](https://learn.microsoft.com/en-us/windows-server/get-started/windows-server-release-info) |
| PowerShell | 7.6 LTS; Windows PowerShell 5.1 bawaan Windows | [PowerShell support lifecycle](https://learn.microsoft.com/en-us/powershell/scripting/install/powershell-support-lifecycle) |

## Dokumentasi utama

- [Linux man-pages](https://man7.org/linux/man-pages/) dan [GNU Coreutils](https://www.gnu.org/software/coreutils/manual/)
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/)
- [systemd](https://www.freedesktop.org/software/systemd/man/latest/)
- [Arch Wiki](https://wiki.archlinux.org/)
- [Windows Commands](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands)
- [PowerShell documentation](https://learn.microsoft.com/en-us/powershell/)
- [NGINX documentation](https://nginx.org/en/docs/), [OpenSSH manual](https://www.openssh.com/manual.html), [PostgreSQL](https://www.postgresql.org/docs/), [MariaDB](https://mariadb.com/docs/)
- [NIST CSRC](https://csrc.nist.gov/publications) dan [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks)

## Cara memeriksa klaim

1. Bandingkan versi alat Anda (`--version`, `$PSVersionTable`) dengan dokumentasi versi yang sama.
2. Utamakan `man`, `--help`, `/?`, dan `Get-Help` di mesin Anda sendiri.
3. Halaman berlabel **Diuji** berisi rekaman nyata. Yang berlabel **dari dokumentasi** belum dijalankan oleh penyusun.
