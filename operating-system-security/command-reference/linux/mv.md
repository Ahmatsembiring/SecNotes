---
command: "mv"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Memindahkan atau mengganti nama file dan direktori."
synopsis: "mv [OPSI]... SUMBER... TUJUAN"
params: ["-i", "--interactive", "-n", "-f", "--force", "-v", "--verbose", "-b", "--backup", "-t", "--target-directory=DIR"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "move ; ren"
  powershell: "Move-Item ; Rename-Item"
spec:
  - { label: "mv(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/mv.1.html" }
  - { label: "GNU Coreutils: mv", url: "https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html" }
  - { label: "rename(2) — Linux manual page", url: "https://man7.org/linux/man-pages/man2/rename.2.html" }
---

# mv — Memindahkan atau mengganti nama file dan direktori

Memindahkan atau mengganti nama file dan direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `mv` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Linux tidak memiliki command rename dasar yang terpisah: mengganti nama adalah memindahkan ke nama lain.

## Cara kerja internal

Di filesystem yang sama, `mv` memanggil `rename`. Operasi ini atomik dan nyaris instan berapa pun ukuran filenya karena hanya entri direktori yang berubah; inode dan data tetap. Bila tujuan berada di filesystem lain, `mv` menyalin seluruh data lalu menghapus sumber, sehingga lebih lambat dan tidak atomik.

## Sintaks

```text
mv [OPSI]... SUMBER... TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-i`, `--interactive` | Tanya sebelum menimpa. |
| `-n` | Jangan menimpa. |
| `-f`, `--force` | Timpa tanpa bertanya. |
| `-v`, `--verbose` | Laporkan setiap perpindahan. |
| `-b`, `--backup` | Cadangkan tujuan yang akan ditimpa. |
| `-t`, `--target-directory=DIR` | Tentukan direktori tujuan di depan; praktis bersama `xargs`. |

**Argument:** `SUMBER` satu atau lebih, lalu `TUJUAN`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ mv -v catatan.txt catatan-lama.txt
renamed 'catatan.txt' -> 'catatan-lama.txt'
```

Mengganti nama di direktori yang sama.

```console
$ mv -v catatan-lama.txt arsip/
renamed 'catatan-lama.txt' -> 'arsip/catatan-lama.txt'
```

Memindahkan ke direktori lain; garis miring di akhir menegaskan bahwa tujuannya direktori.

### Penggunaan lanjutan yang aman

```console
$ ls -i arsip/laporan-2026-11.txt; mv arsip/laporan-2026-11.txt arsip/nov.txt; ls -i arsip/nov.txt
265685 arsip/laporan-2026-11.txt
265685 arsip/nov.txt
```

Nomor inode sama: yang berubah hanya nama, bukan datanya.

```console
$ mv -n arsip/nov.txt arsip/laporan-2026-12.txt; ls arsip
mv: not replacing 'arsip/laporan-2026-12.txt'
catatan-lama.txt
laporan-2026-12.txt
nov.txt
```

`-n` menolak menimpa sehingga kedua file tetap ada.

## Membaca output

Dengan `-v` tertulis `renamed 'a' -> 'b'`. Untuk perpindahan antarfilesystem tertulis `copied` lalu `removed`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada yang gagal.
- **Hak akses:** Pengguna biasa. Butuh `w` + `x` pada direktori asal dan tujuan. Izin tulis pada file itu sendiri tidak diperlukan karena yang diubah adalah direktori.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Salah mengeja direktori tujuan | `mv a.txt arsp` membuat file bernama `arsp`. Akhiri tujuan dengan `/` agar salah eja menjadi error. |
| Memakai glob tanpa tujuan direktori, `mv *.txt` | Argument terakhir dianggap tujuan. Pada dua file yang cocok, file kedua tertimpa. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `cannot stat ... No such file or directory` | Sumber salah atau glob tidak cocok; uji dengan `ls`. |
| `Operation not permitted` di `/tmp` | Sticky bit: hanya pemilik file yang boleh memindahkannya. |
| `Device or resource busy` | Sumber adalah mount point; cek `findmnt`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menimpa tujuan tanpa peringatan dan tidak dapat dibatalkan. Gunakan `-i` atau `-n` saat ragu.
- **Relevansi keamanan:** Sifat atomik `rename` dipakai untuk mengganti konfigurasi dengan aman: tulis ke file sementara, validasi, lalu `mv` menimpa yang lama. Pembaca tidak pernah melihat file setengah jadi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `move`, `ren` |
| Windows (PowerShell) | `Move-Item`, `Rename-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ganti semua `arsip/*.txt` menjadi berakhiran `.arsip` tanpa memakai program `rename`.

<details><summary>Buka pembahasan latihan</summary>

`for f in arsip/*.txt; do mv -n -- "$f" "${f%.txt}.arsip"; done`. `${f%.txt}` membuang akhiran `.txt`; `--` melindungi dari nama yang diawali tanda hubung.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-mv
type: single
level: fundamental
question: "Memindahkan file 50 GB dalam filesystem yang sama selesai seketika karena:"
options:
  - text: "File dipindahkan di latar belakang"
    why: "Operasinya sudah selesai saat prompt kembali."
  - text: "Hanya entri direktori yang diubah"
    correct: true
    why: "`rename` tidak menyentuh blok data."
  - text: "Data disimpan di RAM"
    why: "Tidak ada penyalinan data sama sekali."
  - text: "`mv` mengompresi file"
    why: "`mv` tidak melakukan kompresi."
ref: "Halaman mv: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman mv, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [mv(1) — Linux manual page](https://man7.org/linux/man-pages/man1/mv.1.html)
- [GNU Coreutils: mv](https://www.gnu.org/software/coreutils/manual/html_node/mv-invocation.html)
- [rename(2) — Linux manual page](https://man7.org/linux/man-pages/man2/rename.2.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
