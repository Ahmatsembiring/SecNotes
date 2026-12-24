---
command: "readlink"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menampilkan teks target yang disimpan di dalam symbolic link."
synopsis: "readlink [OPSI]... FILE..."
params: ["-f", "--canonicalize", "-e", "-m", "-n"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "dir /al"
  powershell: "(Get-Item nama).Target"
spec:
  - { label: "readlink(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/readlink.1.html" }
  - { label: "proc(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" }
---

# readlink — Menampilkan teks target yang disimpan di dalam symbolic link

Menampilkan teks target yang disimpan di dalam symbolic link.

| Identitas | Keterangan |
|---|---|
| Nama command | `readlink` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjawab "link ini menunjuk ke mana?" secara langsung, tanpa mengurai output `ls -l`.

## Cara kerja internal

Memanggil `readlink`, yang membaca isi link itu sendiri tanpa mengikutinya. Dengan `-f`, path ditelusuri sampai tujuan akhir seperti `realpath`.

## Sintaks

```text
readlink [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-f`, `--canonicalize` | Ikuti semua link sampai path kanonis; semua kecuali komponen terakhir harus ada. |
| `-e` | Seperti `-f`, semua komponen harus ada. |
| `-m` | Seperti `-f`, tidak ada yang wajib ada. |
| `-n` | Tanpa baris baru di akhir. |

**Argument:** satu atau beberapa symbolic link.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ln -s log/akses.log terkini; readlink terkini; readlink -f terkini
log/akses.log
/home/siswa/latihan/log/akses.log
```

Tanpa opsi: teks target apa adanya. Dengan `-f`: path absolut akhirnya.

### Penggunaan lanjutan yang aman

```console
$ readlink /proc/self/exe; readlink /proc/$$/cwd
/usr/bin/readlink
/home/siswa/latihan
```

`/proc` memakai link untuk menunjukkan program dan direktori kerja suatu proses.

```console
$ readlink -f /bin/sh
/usr/bin/dash
```

Mengetahui shell apa yang sebenarnya dipakai skrip `#!/bin/sh`.

## Membaca output

Satu path per argument. Tidak ada output dan exit status `1` berarti file itu bukan symbolic link.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila bukan symbolic link atau tidak ada.
- **Hak akses:** Pengguna biasa. Untuk `/proc/PID` milik pengguna lain diperlukan root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `readlink` pada file biasa | Diam dan exit `1`. Gunakan `readlink -f` atau `realpath`. |
| Mengira hasil tanpa `-f` relatif terhadap direktori kerja | Relatif terhadap lokasi link. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Tidak ada output | Cek tipenya: `ls -ld nama`. |
| Target berakhiran ` (deleted)` di `/proc/PID/exe` | Program telah dihapus atau diganti saat proses berjalan, misalnya setelah pembaruan paket. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** `/proc/PID/exe` menunjukkan lokasi program sebenarnya walaupun nama proses menyamar. Program yang berjalan dari `/tmp` atau bertanda `(deleted)` perlu dijelaskan asalnya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `dir /al` |
| Windows (PowerShell) | (Get-Item nama).Target |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Temukan program sebenarnya di balik `/usr/bin/awk` dengan menampilkan setiap tahap link.

<details><summary>Buka pembahasan latihan</summary>

`readlink /usr/bin/awk` → `/etc/alternatives/awk`; `readlink /etc/alternatives/awk` → `/usr/bin/mawk` (pada Ubuntu 24.04 container). `readlink -f` langsung memberi hasil akhirnya.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-readlink
type: single
level: fundamental
question: "`readlink konfigurasi` tidak mencetak apa pun dan `echo $?` bernilai 1. Artinya?"
options:
  - text: "Butuh `sudo`"
    why: "Membaca link tidak memerlukan hak khusus."
  - text: "Link putus"
    why: "Target link putus tetap dapat dicetak."
  - text: "`konfigurasi` bukan symbolic link (atau tidak ada)"
    correct: true
    why: "Tanpa `-f`, `readlink` hanya bekerja pada symbolic link."
  - text: "Link menunjuk ke file kosong"
    why: "Yang dibaca teks target, bukan isi file tujuan."
ref: "Halaman readlink: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman readlink, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [readlink(1) — Linux manual page](https://man7.org/linux/man-pages/man1/readlink.1.html)
- [proc(5) — Linux manual page](https://man7.org/linux/man-pages/man5/proc.5.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
