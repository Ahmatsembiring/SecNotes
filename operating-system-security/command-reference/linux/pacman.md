---
command: "pacman"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Pengelola paket Arch Linux."
synopsis: "pacman {-S|-Q|-R|-U|-F} [OPSI] [PAKET...]"
params: ["-Syu", "-S PAKET", "-Ss KATA", "-Q", "-Qi", "-Ql", "-Qo PATH", "-Rs PAKET", "-Qdt"]
privilege: "Root untuk mengubah sistem"
verified: tested
equivalents:
  cmd: "winget"
  powershell: "winget"
spec:
  - { label: "ArchWiki: pacman", url: "https://wiki.archlinux.org/title/Pacman" }
---

# pacman — Pengelola paket Arch Linux

Pengelola paket Arch Linux.

| Identitas | Keterangan |
|---|---|
| Nama command | `pacman` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Satu alat untuk repository dan paket terpasang. Huruf besar menentukan operasi, huruf kecil menentukan rinciannya.

## Cara kerja internal

Arch memakai model *rolling release*: tidak ada versi rilis, semua paket bergerak bersama. Karena itu pembaruan sebagian (`-Sy paket`) tidak didukung: pustaka baru dapat tidak cocok dengan program lama. Paket ditandatangani dan diverifikasi memakai `pacman-key`.

## Sintaks

```text
pacman {-S|-Q|-R|-U|-F} [OPSI] [PAKET...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Syu` | Segarkan basis data dan perbarui seluruh sistem. |
| `-S PAKET` | Pasang dari repository. |
| `-Ss KATA` | Cari di repository. |
| `-Q`, `-Qi`, `-Ql` | Daftar, info, dan file paket terpasang. |
| `-Qo PATH` | Pemilik sebuah file. |
| `-Rs PAKET` | Hapus beserta dependency yang tak terpakai. |
| `-Qdt` | Paket yatim. |

**Argument:** nama paket atau path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container Arch Linux pada 2026-12-24.

### Penggunaan dasar

```console
$ pacman -Qi tree | sed -n '1,4p'; pacman -Qo /usr/bin/tree
Name            : tree
Version         : 2.3.2-1
Description     : A directory listing program displaying a depth indented list of files
Architecture    : x86_64
/usr/bin/tree is owned by tree 2.3.2-1
```

Informasi paket terpasang dan pemilik file.

### Penggunaan lanjutan yang aman

```console
$ pacman -Q | wc -l; pacman -Qe | head -3
138
base 3-4
tree 2.3.2-1
```

`-Qe` menampilkan paket yang dipasang secara eksplisit, bukan sebagai dependency.

## Membaca output

| Bagian output | Arti |
|---|---|
| `nama versi-revisi` | Format daftar `-Q` |
| `error: ... was not found` | Paket atau file tidak dikenal |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` error.
- **Hak akses:** Root untuk mengubah sistem.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `pacman -Sy paket` | Pembaruan sebagian. Gunakan `pacman -Syu paket`. |
| Tidak membaca berita Arch sebelum memperbarui | Kadang ada langkah manual. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `invalid or corrupted package (PGP signature)` | Perbarui `archlinux-keyring` lebih dulu. |
| `unable to lock database` | Pastikan tidak ada `pacman` lain sebelum menyentuh `/var/lib/pacman/db.lck`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Pembaruan besar dapat membutuhkan reboot; siapkan media penyelamatan.
- **Relevansi keamanan:** Paket AUR dibuat pengguna dan tidak diperiksa resmi. Baca `PKGBUILD` sebelum membangun.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `winget` |
| Windows (PowerShell) | `winget` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Padankan `apt purge paket && apt autoremove` di Arch.

<details><summary>Buka pembahasan latihan</summary>

`sudo pacman -Rns paket`: `-n` membuang cadangan konfigurasi, `-s` menghapus dependency yang tak terpakai.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-pacman
type: single
level: fundamental
question: "Mengapa `pacman -Sy nama` dihindari?"
options:
  - text: "Menyebabkan pembaruan sebagian pada rolling release"
    correct: true
    why: "Paket baru dapat membutuhkan pustaka yang belum diperbarui."
  - text: "Karena `-S` menghapus paket"
    why: "`-S` memasang."
  - text: "Karena tidak memeriksa tanda tangan"
    why: "Tanda tangan tetap diperiksa."
  - text: "Karena hanya bekerja offline"
    why: "`-y` justru mengunduh basis data."
ref: "Halaman pacman: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman pacman, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ArchWiki: pacman](https://wiki.archlinux.org/title/Pacman)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
