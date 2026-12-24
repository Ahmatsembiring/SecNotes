---
command: "chgrp"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Mengubah group pemilik file."
synopsis: "chgrp [OPSI]... GROUP FILE..."
params: ["-R", "-v", "--reference=FILE"]
privilege: "Pemilik file yang menjadi anggota group tujuan, atau root"
verified: tested
equivalents:
  cmd: "icacls /grant"
  powershell: "Set-Acl"
spec:
  - { label: "chgrp(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/chgrp.1.html" }
  - { label: "GNU Coreutils: chgrp", url: "https://www.gnu.org/software/coreutils/manual/html_node/chgrp-invocation.html" }
---

# chgrp — Mengubah group pemilik file

Mengubah group pemilik file.

| Identitas | Keterangan |
|---|---|
| Nama command | `chgrp` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Berbagi file kepada sebuah tim tanpa membukanya untuk semua orang.

## Cara kerja internal

Sama dengan `chown :GROUP`. Pemilik file boleh mengganti ke group yang ia ikuti; root boleh ke group mana pun.

## Sintaks

```text
chgrp [OPSI]... GROUP FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-R` | Rekursif. |
| `-v` | Laporkan setiap file. |
| `--reference=FILE` | Tiru group file lain. |

**Argument:** nama atau GID group, lalu file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ chgrp -v proyek catatan.txt; chmod g+w catatan.txt; ls -l catatan.txt
changed group of 'catatan.txt' from siswa to proyek
-rw-rw-r-- 1 siswa proyek 260 Dec 20 08:00 catatan.txt
```

Anggota `proyek` kini dapat menulis.

```console
$ chgrp adm catatan.txt
chgrp: changing group of 'catatan.txt': Operation not permitted
```

Ditolak karena `siswa` bukan anggota `adm`. (Exit status: `1`.)

## Membaca output

Dengan `-v`: `changed group of 'x' from A to B`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pemilik file yang menjadi anggota group tujuan, atau root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengganti group tetapi lupa bit group | Group tidak berguna tanpa `chmod g+r` atau `g+w`. |
| File baru kembali ke group lama | Pasang SGID pada direktori: `chmod g+s dir`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `invalid group` | Periksa `getent group nama`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Memperluas akses ke seluruh anggota group. Periksa anggotanya dulu.
- **Relevansi keamanan:** Berbagi lewat group lebih mudah dicabut dan diaudit daripada `chmod o+rw`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `icacls /grant` |
| Windows (PowerShell) | `Set-Acl` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Siapkan direktori `tim/` agar setiap file baru otomatis milik group `proyek` dan dapat ditulis anggotanya.

<details><summary>Buka pembahasan latihan</summary>

`mkdir tim && chgrp proyek tim && chmod 2770 tim`, lalu gunakan `umask 007` atau ACL default `setfacl -d -m g:proyek:rwX tim`. SGID hanya mengatur group; bit tulis mengikuti umask pembuat file.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-chgrp
type: single
level: fundamental
question: "Bit apa pada direktori yang membuat file baru mewarisi group direktori?"
options:
  - text: "SGID"
    correct: true
    why: "Pada direktori, SGID menentukan group file baru."
  - text: "SUID"
    why: "Hanya bermakna pada file program di Linux."
  - text: "Sticky bit"
    why: "Membatasi siapa yang boleh menghapus."
  - text: "`x` untuk group"
    why: "Mengizinkan masuk, bukan mengatur pewarisan."
ref: "Halaman chgrp: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman chgrp, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [chgrp(1) — Linux manual page](https://man7.org/linux/man-pages/man1/chgrp.1.html)
- [GNU Coreutils: chgrp](https://www.gnu.org/software/coreutils/manual/html_node/chgrp-invocation.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
