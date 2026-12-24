---
command: "ln"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Membuat hard link atau symbolic link ke file."
synopsis: "ln [OPSI]... TARGET NAMA_LINK"
params: ["-s", "--symbolic", "-f", "--force", "-n", "--no-dereference", "-r", "--relative", "-v", "--verbose"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "mklink"
  powershell: "New-Item -ItemType SymbolicLink"
spec:
  - { label: "ln(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/ln.1.html" }
  - { label: "GNU Coreutils: ln", url: "https://www.gnu.org/software/coreutils/manual/html_node/ln-invocation.html" }
  - { label: "symlink(7) — Linux manual page", url: "https://man7.org/linux/man-pages/man7/symlink.7.html" }
---

# ln — Membuat hard link atau symbolic link ke file

Membuat hard link atau symbolic link ke file.

| Identitas | Keterangan |
|---|---|
| Nama command | `ln` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Link memberi file lebih dari satu nama. Symbolic link paling umum: versi aplikasi aktif, konfigurasi situs yang diaktifkan, dan pustaka bersama.

## Cara kerja internal

**Hard link** menambah entri direktori baru ke inode yang sama; tidak ada "asli" dan "salinan", dan data hidup sampai link terakhir dihapus. **Symbolic link** adalah inode terpisah yang isinya teks path; kernel mengikuti teks itu saat link dibuka. Akibatnya hard link tidak dapat melintasi filesystem dan tidak dapat menunjuk direktori, sedangkan symbolic link bisa, tetapi dapat putus.

## Sintaks

```text
ln [OPSI]... TARGET NAMA_LINK
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-s`, `--symbolic` | Buat symbolic link. |
| `-f`, `--force` | Ganti tujuan yang sudah ada. |
| `-n`, `--no-dereference` | Perlakukan link ke direktori sebagai file biasa saat mengganti. |
| `-r`, `--relative` | Buat target relatif terhadap lokasi link (bersama `-s`). |
| `-v`, `--verbose` | Laporkan link yang dibuat. |

**Argument:** `TARGET` yang sudah ada, lalu nama link. Urutannya sama dengan `cp`: yang ada → yang baru.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ln catatan.txt keras.txt; ln -s catatan.txt lunak.txt; ls -li *.txt
265669 -rw-r--r-- 2 siswa siswa 260 Dec 20 08:00 catatan.txt
265669 -rw-r--r-- 2 siswa siswa 260 Dec 20 08:00 keras.txt
265687 lrwxrwxrwx 1 siswa siswa  11 Dec 24 03:51 lunak.txt -> catatan.txt
```

Dua nama berbagi nomor inode (hard link, jumlah link 2). Link simbolik memiliki inode sendiri.

### Penggunaan lanjutan yang aman

```console
$ rm catatan.txt; cat keras.txt | head -1; cat lunak.txt
Catatan latihan administrasi sistem
cat: lunak.txt: No such file or directory
```

Data tetap ada lewat hard link, sedangkan symbolic link putus. (Exit status: `1`.)

```console
$ mkdir -p rilis/v1 rilis/v2; ln -sfn v1 rilis/aktif; ln -sfn v2 rilis/aktif; ls -l rilis
total 8
lrwxrwxrwx 1 siswa siswa    2 Dec 24 03:51 aktif -> v2
drwxr-xr-x 2 siswa siswa 4096 Dec 24 03:51 v1
drwxr-xr-x 2 siswa siswa 4096 Dec 24 03:51 v2
```

Pola "versi aktif": `-n` memastikan link lama diganti, bukan membuat link di dalam `v1`.

## Membaca output

| Bagian output | Arti |
|---|---|
| Kolom inode sama | Kedua nama menunjuk inode yang sama (hard link) |
| Angka jumlah link `2` | Ada dua nama untuk inode itu |
| `l` di awal dan `->` | Symbolic link beserta teks targetnya |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa. Butuh `w` pada direktori tempat link dibuat. Kernel membatasi hard link ke file milik orang lain (`fs.protected_hardlinks`).

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membalik urutan argument | Ingat: target dulu, nama link belakangan. |
| Target relatif dihitung dari direktori kerja | Teks target dihitung dari lokasi link. Gunakan `-r` atau path absolut. |
| Mengganti link direktori tanpa `-n` | Link baru muncul di dalam direktori lama. Gunakan `ln -sfn`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Invalid cross-device link` | Hard link antarfilesystem tidak mungkin; pakai `-s`. |
| Link ada tetapi `No such file or directory` | Target hilang. Cari link putus: `find . -xtype l`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `-f` menimpa file dengan nama yang sama. Periksa dulu dengan `ls -l`.
- **Relevansi keamanan:** Program berhak tinggi yang menulis ke `/tmp` dapat diarahkan lewat symbolic link. Pertahanannya: `mktemp`, sticky bit, dan `fs.protected_symlinks=1` (periksa dengan `sysctl fs.protected_symlinks`).

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `mklink` |
| Windows (PowerShell) | `New-Item -ItemType SymbolicLink` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat symbolic link `log-hari-ini` di `~/latihan` ke `log/akses.log`, lalu pindahkan link itu ke `arsip/`. Apa yang terjadi?

<details><summary>Buka pembahasan latihan</summary>

Link putus karena target relatif `log/akses.log` kini dihitung dari `arsip/`. Buat ulang dengan `ln -sr log/akses.log arsip/log-hari-ini`, yang menulis target `../log/akses.log`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ln
type: single
level: fundamental
question: "Mana yang benar tentang hard link?"
options:
  - text: "Hard link dapat menunjuk direktori di disk lain"
    why: "Tidak dapat melintasi filesystem ataupun menunjuk direktori."
  - text: "Hard link menggandakan pemakaian disk"
    why: "Data hanya disimpan sekali."
  - text: "Data tetap ada selama masih ada satu nama yang menunjuk inode"
    correct: true
    why: "Blok dibebaskan setelah jumlah link nol dan file tidak dibuka."
  - text: "Hard link rusak bila file \"asli\" dihapus"
    why: "Semua nama setara; tidak ada yang asli."
ref: "Halaman ln: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ln, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ln(1) — Linux manual page](https://man7.org/linux/man-pages/man1/ln.1.html)
- [GNU Coreutils: ln](https://www.gnu.org/software/coreutils/manual/html_node/ln-invocation.html)
- [symlink(7) — Linux manual page](https://man7.org/linux/man-pages/man7/symlink.7.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
