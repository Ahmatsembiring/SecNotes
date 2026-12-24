---
command: "rmdir"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menghapus direktori yang benar-benar kosong."
synopsis: "rmdir [OPSI]... DIREKTORI..."
params: ["-p", "--parents", "-v", "--verbose", "--ignore-fail-on-non-empty"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "rmdir"
  powershell: "Remove-Item"
spec:
  - { label: "rmdir(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/rmdir.1.html" }
  - { label: "GNU Coreutils: rmdir", url: "https://www.gnu.org/software/coreutils/manual/html_node/rmdir-invocation.html" }
---

# rmdir — Menghapus direktori yang benar-benar kosong

Menghapus direktori yang benar-benar kosong.

| Identitas | Keterangan |
|---|---|
| Nama command | `rmdir` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`rmdir` adalah cara menghapus direktori yang aman: ia menolak bekerja bila masih ada isi, sehingga tidak mungkin menghapus data tanpa sengaja.

## Cara kerja internal

System call `rmdir` mengharuskan direktori hanya berisi `.` dan `..`. Bila ada entri lain, kernel mengembalikan `ENOTEMPTY` dan tidak ada yang berubah.

## Sintaks

```text
rmdir [OPSI]... DIREKTORI...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-p`, `--parents` | Hapus juga induk yang menjadi kosong, mis. `rmdir -p a/b/c`. |
| `-v`, `--verbose` | Laporkan setiap direktori yang diproses. |
| `--ignore-fail-on-non-empty` | Jangan anggap error bila direktori tidak kosong. |

**Argument:** satu atau beberapa direktori.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ mkdir -p uji/a/b; rmdir -v uji/a/b
rmdir: removing directory, 'uji/a/b'
```

Hanya direktori terdalam yang dihapus.

```console
$ rmdir proyek
rmdir: failed to remove 'proyek': Directory not empty
```

Direktori berisi data ditolak. Inilah pengaman yang diinginkan. (Exit status: `1`.)

### Penggunaan lanjutan yang aman

```console
$ mkdir -p kosong/satu/dua; rmdir -pv kosong/satu/dua
rmdir: removing directory, 'kosong/satu/dua'
rmdir: removing directory, 'kosong/satu'
rmdir: removing directory, 'kosong'
```

`-p` menghapus dari yang terdalam ke atas selama semuanya kosong.

## Membaca output

Dengan `-v`, setiap baris `removing directory` menyebut target yang dicoba. Pesan `Directory not empty` berarti tidak ada yang dihapus.

## Exit code dan hak akses

- **Exit code:** `0` bila semua terhapus; `1` bila ada yang gagal.
- **Hak akses:** Pengguna biasa. Butuh `w` + `x` pada direktori induk, bukan pada direktori yang dihapus.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Beralih ke `rm -rf` begitu `rmdir` menolak | Penolakan adalah informasi: masih ada isi. Lihat dulu dengan `ls -A`. |
| Mengira direktori kosong padahal ada dotfile | `ls` biasa tidak menampilkannya; pakai `ls -A`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Directory not empty` | `ls -A dir` untuk melihat isi tersembunyi. |
| `Device or resource busy` | Direktori adalah mount point. Periksa `findmnt dir`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Sangat rendah karena hanya menghapus direktori kosong.
- **Relevansi keamanan:** Pilihan tepat di skrip pembersihan: kesalahan variabel tidak berujung kehilangan data.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `rmdir` |
| Windows (PowerShell) | `Remove-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat `~/latihan/x/y/z`, taruh satu file di `x/y`, lalu jalankan `rmdir -p x/y/z`. Jelaskan apa yang tersisa.

<details><summary>Buka pembahasan latihan</summary>

`z` terhapus karena kosong. Penghapusan `x/y` gagal karena berisi file, sehingga `x/y` dan `x` tetap ada dan exit status bernilai `1`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-rmdir
type: single
level: fundamental
question: "`rmdir data` menampilkan `Directory not empty` padahal `ls data` kosong. Penyebab paling mungkin?"
options:
  - text: "`data` adalah file"
    why: "Pesannya akan `Not a directory`."
  - text: "Harus memakai `-v`"
    why: "`-v` hanya menampilkan proses."
  - text: "Ada dotfile di dalam `data`"
    correct: true
    why: "`ls` tanpa `-A` menyembunyikan nama berawalan titik."
  - text: "`data` milik pengguna lain"
    why: "Pesannya akan `Permission denied`."
ref: "Halaman rmdir: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman rmdir, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [rmdir(1) — Linux manual page](https://man7.org/linux/man-pages/man1/rmdir.1.html)
- [GNU Coreutils: rmdir](https://www.gnu.org/software/coreutils/manual/html_node/rmdir-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
