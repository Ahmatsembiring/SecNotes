---
command: "cp"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menyalin file dan direktori."
synopsis: "cp [OPSI]... SUMBER... TUJUAN"
params: ["-r", "-R", "--recursive", "-a", "--archive", "-p", "-i", "--interactive", "-n", "-u", "--update", "-v", "--verbose", "-b", "--backup"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "copy ; xcopy ; robocopy"
  powershell: "Copy-Item"
spec:
  - { label: "cp(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/cp.1.html" }
  - { label: "GNU Coreutils: cp", url: "https://www.gnu.org/software/coreutils/manual/html_node/cp-invocation.html" }
---

# cp — Menyalin file dan direktori

Menyalin file dan direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `cp` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`cp` membuat salinan independen. Pemakaian administratif terpentingnya adalah mencadangkan file konfigurasi sebelum mengubahnya.

## Cara kerja internal

`cp` membaca sumber dan menulis inode baru di tujuan. Pada filesystem yang mendukung (Btrfs, XFS dengan reflink), GNU `cp` dapat membuat *reflink* yang berbagi blok data sampai salah satu berubah. Bila tujuan sudah ada, isinya ditimpa di inode yang sama, sehingga permission tujuan lama dipertahankan. Untuk file baru, mode mengikuti sumber dikurangi umask kecuali memakai `-p` atau `-a`.

## Sintaks

```text
cp [OPSI]... SUMBER... TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-r`, `-R`, `--recursive` | Salin direktori beserta isinya. |
| `-a`, `--archive` | Rekursif sambil mempertahankan permission, timestamp, symbolic link, dan (bila root) kepemilikan. |
| `-p` | Pertahankan mode, kepemilikan, dan timestamp. |
| `-i`, `--interactive` | Tanya sebelum menimpa. |
| `-n` | Jangan menimpa file yang ada. |
| `-u`, `--update` | Salin hanya bila sumber lebih baru atau tujuan belum ada. |
| `-v`, `--verbose` | Laporkan setiap file. |
| `-b`, `--backup` | Cadangkan file tujuan sebelum ditimpa. |

**Argument:** satu atau beberapa `SUMBER`, lalu `TUJUAN`. Bila sumber lebih dari satu, tujuan harus direktori.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ cp -v catatan.txt catatan.bak
'catatan.txt' -> 'catatan.bak'
```

`-v` menunjukkan arah penyalinan: sumber → tujuan.

```console
$ cp log arsip/
cp: -r not specified; omitting directory 'log'
```

Direktori tidak disalin tanpa `-r`. (Exit status: `1`.)

```console
$ cp -rv log arsip/
'log' -> 'arsip/log'
'log/akses.log' -> 'arsip/log/akses.log'
'log/auth.log' -> 'arsip/log/auth.log'
'log/aplikasi.log' -> 'arsip/log/aplikasi.log'
```

Karena `arsip/` sudah ada, hasilnya `arsip/log`.

### Penggunaan lanjutan yang aman

```console
$ cp -a proyek/src/config.ini proyek/src/config.ini.$(date +%F); ls -l --time-style=long-iso proyek/src
total 12
-rw-r--r-- 1 siswa siswa 88 2026-12-20 08:00 config.ini
-rw-r--r-- 1 siswa siswa 88 2026-12-20 08:00 config.ini.2026-12-24
-rw-r--r-- 1 siswa siswa 94 2026-12-20 08:00 sapa.sh
```

Cadangan bertanggal dengan metadata utuh; pola standar sebelum mengubah konfigurasi.

```console
$ cp -b --suffix=.lama catatan.bak catatan.txt; ls catatan*
catatan.bak
catatan.txt
catatan.txt.lama
```

File tujuan lama tidak hilang, tetapi disimpan sebagai `catatan.txt.lama`.

## Membaca output

Dengan `-v`, bentuknya `'sumber' -> 'tujuan'`. Tanpa `-v`, keberhasilan tidak mencetak apa pun.

## Exit code dan hak akses

- **Exit code:** `0` bila semua tersalin; `1` bila ada kegagalan.
- **Hak akses:** Pengguna biasa. Butuh `r` pada sumber dan `w` + `x` pada direktori tujuan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menimpa tujuan tanpa sadar | `cp` tidak bertanya secara bawaan. Pakai `-i`, `-n`, atau `-b`. |
| `cp -r a b` memberi hasil berbeda saat diulang | Bila `b` belum ada, `a` menjadi `b`; bila sudah ada, hasilnya `b/a`. Gunakan `cp -rT a b` agar konsisten. |
| Mencadangkan konfigurasi tanpa `-p`/`-a` | Pemilik dan permission hilang sehingga pemulihan tidak setara dengan aslinya. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `-r not specified; omitting directory` | Tambahkan `-r` atau `-a`. |
| `Permission denied` di tujuan | Periksa `ls -ld` direktori tujuan. |
| `No space left on device` | Periksa `df -h` dan `df -i` pada tujuan. File terakhir kemungkinan terpotong, jadi salin ulang. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menimpa file tujuan tanpa peringatan. Periksa tujuan dengan `ls -l` atau pakai `-n`.
- **Relevansi keamanan:** Salinan file rahasia ikut membawa risikonya. Cadangan `config.php.bak` di document root dapat terunduh publik; simpan cadangan di luar direktori yang disajikan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `copy`, `xcopy`, `robocopy` |
| Windows (PowerShell) | `Copy-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Cadangkan `~/latihan/proyek` menjadi `~/latihan/proyek.cadangan` dengan metadata utuh, lalu buktikan isinya identik.

<details><summary>Buka pembahasan latihan</summary>

`cp -a proyek proyek.cadangan` lalu `diff -r proyek proyek.cadangan`. `diff` tanpa output dan exit status `0` berarti isi identik.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-cp
type: single
level: fundamental
question: "Sebelum menyunting `/etc/nginx/nginx.conf`, command cadangan mana yang mempertahankan pemilik, mode, dan waktu?"
options:
  - text: "`sudo touch nginx.conf.bak`"
    why: "Hanya membuat file kosong."
  - text: "`sudo cp -a nginx.conf nginx.conf.2026-12-24`"
    correct: true
    why: "`-a` mempertahankan metadata, dan nama bertanggal memudahkan rollback."
  - text: "`cp nginx.conf`"
    why: "Kurang argument tujuan."
  - text: "`sudo mv nginx.conf nginx.conf.bak`"
    why: "File asli hilang sehingga layanan gagal dimuat ulang."
ref: "Halaman cp: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman cp, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [cp(1) — Linux manual page](https://man7.org/linux/man-pages/man1/cp.1.html)
- [GNU Coreutils: cp](https://www.gnu.org/software/coreutils/manual/html_node/cp-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
