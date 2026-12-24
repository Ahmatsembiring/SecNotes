---
command: "touch"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Memperbarui waktu akses dan modifikasi file, atau membuat file kosong bila belum ada."
synopsis: "touch [OPSI]... FILE..."
params: ["-a", "-m", "-c", "--no-create", "-d", "--date=STRING", "-r", "--reference=FILE", "-t"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "type nul > file"
  powershell: "New-Item -ItemType File ; (Get-Item f).LastWriteTime = ..."
spec:
  - { label: "touch(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/touch.1.html" }
  - { label: "GNU Coreutils: touch", url: "https://www.gnu.org/software/coreutils/manual/html_node/touch-invocation.html" }
---

# touch — Memperbarui waktu akses dan modifikasi file, atau membuat file kosong bila belum ada

Memperbarui waktu akses dan modifikasi file, atau membuat file kosong bila belum ada.

| Identitas | Keterangan |
|---|---|
| Nama command | `touch` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Kegunaan aslinya adalah mengatur timestamp. Efek sampingnya, yaitu membuat file kosong, menjadi pemakaian paling umum.

## Cara kerja internal

`touch` membuka file dengan `O_CREAT`, lalu memanggil `utimensat` untuk mengisi atime dan mtime. Waktu perubahan inode (ctime) selalu diisi kernel dengan waktu sekarang dan tidak dapat ditentukan lewat `touch`.

## Sintaks

```text
touch [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-a` | Ubah waktu akses saja. |
| `-m` | Ubah waktu modifikasi saja. |
| `-c`, `--no-create` | Jangan membuat file baru. |
| `-d`, `--date=STRING` | Pakai waktu dari string, mis. `-d "2026-12-01 09:00"`. |
| `-r`, `--reference=FILE` | Salin timestamp dari file lain. |
| `-t` | Waktu berformat `[[CC]YY]MMDDhhmm[.ss]`. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ touch baru.txt; ls -l baru.txt
-rw-r--r-- 1 siswa siswa 0 Dec 24 03:51 baru.txt
```

File berukuran 0 byte dibuat.

```console
$ touch -d "2026-12-01 09:00" baru.txt; ls -l --time-style=long-iso baru.txt
-rw-r--r-- 1 siswa siswa 0 2026-12-01 09:00 baru.txt
```

mtime mengikuti tanggal yang diminta.

### Penggunaan lanjutan yang aman

```console
$ touch -r catatan.txt baru.txt; stat -c '%n  mtime=%y  ctime=%z' baru.txt
baru.txt  mtime=2026-12-20 08:00:00.000000000 +0000  ctime=2026-12-24 03:51:28.797230439 +0000
```

mtime disalin dari `catatan.txt`, tetapi ctime menunjukkan waktu sebenarnya perubahan dilakukan.

## Membaca output

`touch` tidak mencetak apa pun saat berhasil. Verifikasi memakai `ls -l` atau `stat`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada file yang gagal diproses.
- **Hak akses:** Pengguna biasa. Butuh izin tulis pada file; menetapkan waktu tertentu mensyaratkan Anda pemilik file (atau root).

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `touch` mengosongkan file yang sudah ada | Isi tidak berubah; hanya timestamp. Untuk mengosongkan: `: > file`. |
| Salah ketik nama sehingga muncul file baru | Tambahkan `-c` bila hanya ingin memperbarui yang sudah ada. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Permission denied` | Periksa izin tulis pada file dan direktori: `ls -l file; ls -ld .`. |
| Program build tidak mengompilasi ulang | `make` membandingkan mtime; perbarui sumber dengan `touch file.c`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rendah. Mengubah mtime dapat mengacaukan backup inkremental dan rotasi berbasis waktu.
- **Relevansi keamanan:** Karena mtime dapat diubah pengguna, mtime bukan bukti kuat dalam investigasi. Bandingkan dengan ctime dan log audit; selisih mtime dan ctime yang janggal layak diperiksa.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `type nul > file` |
| Windows (PowerShell) | `New-Item -ItemType File`, (Get-Item f).LastWriteTime = ... |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat `a.log` bertanggal 1 November 2026 pukul 10.00, lalu buktikan bahwa ctime-nya tetap hari ini.

<details><summary>Buka pembahasan latihan</summary>

`touch -d "2026-11-01 10:00" a.log` lalu `stat a.log`. Baris `Modify` menunjukkan 1 November; baris `Change` menunjukkan waktu Anda menjalankan command karena ctime diatur kernel.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-touch
type: single
level: fundamental
question: "Timestamp mana yang tidak dapat diatur sesuka hati memakai `touch`?"
options:
  - text: "Semua dapat diatur"
    why: "ctime dikecualikan."
  - text: "ctime"
    correct: true
    why: "ctime diisi kernel setiap kali inode berubah."
  - text: "mtime"
    why: "Dapat diatur dengan `-m` dan `-d`."
  - text: "atime"
    why: "Dapat diatur dengan `-a` dan `-d`."
ref: "Halaman touch: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman touch, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [touch(1) — Linux manual page](https://man7.org/linux/man-pages/man1/touch.1.html)
- [GNU Coreutils: touch](https://www.gnu.org/software/coreutils/manual/html_node/touch-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
