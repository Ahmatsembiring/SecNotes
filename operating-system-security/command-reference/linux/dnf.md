---
command: "dnf"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Pengelola paket pada Fedora, RHEL, dan turunannya."
synopsis: "dnf [OPSI] {install|upgrade|remove|info|search|repoquery|history|check-upgrade} [PAKET...]"
params: ["install", "upgrade", "remove", "check-upgrade", "repoquery --whatprovides PATH", "history", "--security", "-y"]
privilege: "Root untuk mengubah sistem"
verified: tested
equivalents:
  cmd: "winget"
  powershell: "winget"
spec:
  - { label: "DNF5 Documentation", url: "https://dnf5.readthedocs.io/en/latest/" }
  - { label: "Red Hat: Managing software with DNF", url: "https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/managing_software_with_the_dnf_tool/index" }
---

# dnf — Pengelola paket pada Fedora, RHEL, dan turunannya

Pengelola paket pada Fedora, RHEL, dan turunannya.

| Identitas | Keterangan |
|---|---|
| Nama command | `dnf` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Padanan `apt` untuk keluarga Red Hat, dengan riwayat transaksi yang dapat dibatalkan.

## Cara kerja internal

DNF mengambil metadata repository dari `/etc/yum.repos.d/*.repo`, menyelesaikan dependency dengan pustaka libsolv, lalu menjalankan transaksi RPM. Tanda tangan GPG paket diperiksa bila `gpgcheck=1`. Fedora 41 ke atas memakai DNF5; RHEL 8–10 memakai DNF generasi sebelumnya, sehingga sebagian format output berbeda. `yum` di RHEL hanyalah nama lain untuk `dnf`.

## Sintaks

```text
dnf [OPSI] {install|upgrade|remove|info|search|repoquery|history|check-upgrade} [PAKET...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `install` | Pasang paket. |
| `upgrade` | Perbarui paket (metadata disegarkan otomatis). |
| `remove` | Hapus paket. |
| `check-upgrade` | Daftar pembaruan yang tersedia. |
| `repoquery --whatprovides PATH` | Paket penyedia sebuah file. |
| `history` | Riwayat transaksi; `history undo ID` membatalkan. |
| `--security` | Batasi ke pembaruan keamanan (bersama `upgrade` atau `check-upgrade`). |
| `-y` | Jawab "ya" otomatis. |

**Argument:** nama paket, grup `@nama`, atau file `.rpm`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container Fedora pada 2026-12-24.

### Penggunaan dasar

```console
$ dnf -q info tree 2>/dev/null | head -9
Available packages
Name           : tree
Epoch          : 0
Version        : 2.3.1
Release        : 2.fc45
Architecture   : x86_64
Download size  : 65.9 KiB
Installed size : 120.9 KiB
Source         : tree-pkg-2.3.1-2.fc45.src.rpm
```

Metadata dari repository Fedora.

### Penggunaan lanjutan yang aman

```console
$ dnf -q repoquery --whatprovides /usr/bin/ss 2>/dev/null
iproute-0:7.0.0-2.fc45.x86_64
```

Mencari paket yang menyediakan sebuah program.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Name`, `Version`, `Release` | Nama, versi hulu, dan revisi distribusi |
| `Epoch` | Pengganti urutan versi; biasanya 0 |
| `.fc45`, `.el10` | Distribusi tujuan paket |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` error; `100` pada `check-upgrade` bila ada pembaruan.
- **Hak akses:** Root untuk mengubah sistem.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap exit `100` dari `check-upgrade` sebagai kegagalan | Itu berarti ada pembaruan tersedia. |
| Mematikan `gpgcheck` agar pemasangan berhasil | Menghilangkan verifikasi asal paket. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `No match for argument` | Periksa ejaan dan repository aktif: `dnf repolist`. Beberapa paket RHEL ada di EPEL. |
| Pembaruan merusak aplikasi | `dnf history` lalu `sudo dnf history undo ID`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `remove` ikut menghapus paket yang bergantung padanya. Baca ringkasan transaksi.
- **Relevansi keamanan:** `dnf upgrade --security` mempercepat penambalan darurat; `dnf history` memberi jejak audit perubahan paket.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `winget` |
| Windows (PowerShell) | `winget` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Sebutkan command Fedora yang setara dengan `apt update && apt upgrade`.

<details><summary>Buka pembahasan latihan</summary>

`sudo dnf upgrade --refresh`. DNF menyegarkan metadata sendiri; `--refresh` memaksanya sekarang.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-dnf
type: single
level: fundamental
question: "Skrip pemantauan menjalankan `dnf check-upgrade` dan menerima exit code 100. Artinya?"
options:
  - text: "Ada pembaruan yang tersedia"
    correct: true
    why: "Nilai 100 dipakai khusus untuk keadaan ini."
  - text: "Repository tidak dapat dijangkau"
    why: "Error menghasilkan `1`."
  - text: "Semua paket sudah terbaru"
    why: "Itu `0`."
  - text: "Hak akses kurang"
    why: "`check-upgrade` tidak membutuhkan root."
ref: "Halaman dnf: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman dnf, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [DNF5 Documentation](https://dnf5.readthedocs.io/en/latest/)
- [Red Hat: Managing software with DNF](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/managing_software_with_the_dnf_tool/index)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
