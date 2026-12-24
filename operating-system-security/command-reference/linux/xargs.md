---
command: "xargs"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Mengubah standard input menjadi argument untuk command lain."
synopsis: "xargs [OPSI]... [COMMAND [ARGUMENT-AWAL]...]"
params: ["-0", "--null", "-n N", "-I {}", "-P N", "-r", "-t", "-p"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "for %f in (*.log) do command %f"
  powershell: "ForEach-Object"
spec:
  - { label: "xargs(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/xargs.1.html" }
  - { label: "GNU Findutils Manual", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html" }
---

# xargs — Mengubah standard input menjadi argument untuk command lain

Mengubah standard input menjadi argument untuk command lain.

| Identitas | Keterangan |
|---|---|
| Nama command | `xargs` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Banyak command tidak membaca daftar nama file dari pipe. `xargs` menjembataninya dan dapat menjalankan pekerjaan secara paralel.

## Cara kerja internal

`xargs` membaca item yang dipisahkan spasi atau baris baru, mengumpulkannya sampai mendekati batas panjang command line, lalu menjalankan command. Karena spasi dianggap pemisah, nama file berspasi terpecah kecuali memakai pemisah NUL (`-0`).

## Sintaks

```text
xargs [OPSI]... [COMMAND [ARGUMENT-AWAL]...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-0`, `--null` | Item dipisahkan NUL; pasangan `find -print0`. |
| `-n N` | Paling banyak `N` argument per pemanggilan. |
| `-I {}` | Ganti `{}` dengan item; satu item per pemanggilan. |
| `-P N` | Jalankan `N` proses secara paralel. |
| `-r` | Jangan menjalankan command bila input kosong (GNU). |
| `-t` | Tampilkan command sebelum dijalankan. |
| `-p` | Minta konfirmasi setiap command. |

**Argument:** command beserta argument awalnya; bawaannya `echo`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ find log -name '*.log' -print0 | sort -z | xargs -0 wc -l
  16 log/akses.log
   8 log/aplikasi.log
   9 log/auth.log
  33 total
```

Pasangan `-print0` dan `-0` aman untuk semua nama file.

```console
$ seq 5 | xargs -n 2 echo item
item 1 2
item 3 4
item 5
```

Dua item per pemanggilan.

### Penggunaan lanjutan yang aman

```console
$ touch "nama berspasi.tmp"; ls *.tmp | xargs -t ls -l
ls -l nama berspasi.tmp
ls: cannot access 'nama': No such file or directory
ls: cannot access 'berspasi.tmp': No such file or directory
```

Tanpa `-0`, satu nama terpecah menjadi dua argument. (Exit status: `123`.)

```console
$ printf '%s\0' *.tmp | xargs -0 -t rm -v --
rm -v -- 'nama berspasi.tmp'
removed 'nama berspasi.tmp'
```

Bentuk yang benar. `-t` memperlihatkan command yang dijalankan.

## Membaca output

Output berasal dari command yang dijalankan. Dengan `-t`, setiap command dicetak dulu ke stderr.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `123` bila ada command yang keluar dengan 1–125; `126` command tidak dapat dijalankan; `127` command tidak ditemukan.
- **Hak akses:** Pengguna biasa. Sesuai command yang dijalankan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `find | xargs rm` tanpa `-0` | Nama berspasi dapat menyebabkan file yang salah terhapus. |
| Lupa `-r` | Pada input kosong, command tetap berjalan sekali tanpa argument. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `argument line too long` | Gunakan `-n` untuk membatasi, atau periksa item yang tidak wajar panjangnya. |
| Output paralel bercampur | `-P` tidak mengurutkan output; tulis ke file terpisah. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Sebesar command yang dijalankan. Uji dulu dengan `xargs -t echo` atau `-p`.
- **Relevansi keamanan:** Nama file berawalan `-` dapat dianggap opsi; tambahkan `--`. Jangan meneruskan input tak tepercaya ke `xargs sh -c`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `for %f in (*.log) do command %f` |
| Windows (PowerShell) | `ForEach-Object` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung SHA-256 semua file di `~/latihan` dengan 4 proses paralel dan simpan terurut.

<details><summary>Buka pembahasan latihan</summary>

`find . -type f -print0 | xargs -0 -P 4 -n 8 sha256sum | sort -k2 > daftar.sha256`. Setiap baris pendek ditulis sekaligus, dan `sort` merapikan urutan yang acak.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-xargs
type: single
level: fundamental
question: "Pasangan mana yang aman untuk nama file apa pun?"
options:
  - text: "`find . | xargs cmd`"
    why: "Spasi dan baris baru memecah nama."
  - text: "`ls | xargs cmd`"
    why: "Masalah yang sama, dan hanya satu direktori."
  - text: "`echo * | xargs cmd`"
    why: "Spasi pemisah tidak dapat dibedakan dari spasi di nama."
  - text: "`find . -print0 | xargs -0 cmd`"
    correct: true
    why: "NUL adalah satu-satunya byte yang tidak mungkin ada dalam path."
ref: "Halaman xargs: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman xargs, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [xargs(1) — Linux manual page](https://man7.org/linux/man-pages/man1/xargs.1.html)
- [GNU Findutils Manual](https://www.gnu.org/software/findutils/manual/html_mono/find.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
