---
command: "ls"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menampilkan isi direktori beserta metadata file seperti permission, pemilik, ukuran, dan waktu."
synopsis: "ls [OPSI]... [FILE]..."
params: ["-l", "-a", "--all", "-A", "-h", "--human-readable", "-t", "-S", "-r", "-R", "-d", "-i", "-n", "--time-style=long-iso"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "dir"
  powershell: "Get-ChildItem"
spec:
  - { label: "ls(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/ls.1.html" }
  - { label: "GNU Coreutils: ls", url: "https://www.gnu.org/software/coreutils/manual/html_node/ls-invocation.html" }
---

# ls — Menampilkan isi direktori beserta metadata file seperti permission, pemilik, ukuran, dan waktu

Menampilkan isi direktori beserta metadata file seperti permission, pemilik, ukuran, dan waktu.

| Identitas | Keterangan |
|---|---|
| Nama command | `ls` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`ls` (*list*) memperlihatkan nama entri di sebuah direktori. Dengan `-l`, ia menjadi alat baca metadata: siapa pemilik file, siapa yang boleh mengubahnya, dan kapan terakhir diubah.

## Cara kerja internal

`ls` membuka direktori dan membaca entri dengan system call `getdents64`. Direktori hanya menyimpan pasangan nama → nomor inode; untuk `-l`, `ls` memanggil `statx` pada setiap nama untuk mengambil metadata dari inode. Itulah sebabnya `ls -l` pada direktori berisi ratusan ribu file terasa jauh lebih lambat daripada `ls` biasa. Hasil diurutkan menurut abjad oleh `ls`, bukan oleh kernel.

## Sintaks

```text
ls [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-l` | Format panjang: satu baris per entri lengkap dengan metadata. |
| `-a`, `--all` | Tampilkan juga entri yang diawali titik, termasuk `.` dan `..`. |
| `-A` | Seperti `-a`, tetapi tanpa `.` dan `..`. |
| `-h`, `--human-readable` | Bersama `-l`, tampilkan ukuran dalam K, M, G. |
| `-t` | Urutkan menurut waktu modifikasi, terbaru lebih dulu. |
| `-S` | Urutkan menurut ukuran, terbesar lebih dulu. |
| `-r` | Balik urutan. |
| `-R` | Telusuri sub-direktori secara rekursif. |
| `-d` | Tampilkan direktorinya sendiri, bukan isinya. |
| `-i` | Tampilkan nomor inode. |
| `-n` | Seperti `-l`, tetapi UID dan GID ditampilkan sebagai angka. |
| `--time-style=long-iso` | Tanggal berformat `YYYY-MM-DD HH:MM` yang tidak ambigu. |

**Argument:** `FILE` boleh berupa file, direktori, atau pola glob. Tanpa argument, `ls` memakai direktori kerja.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ls
arsip
catatan.txt
data
log
proyek
```

Nama saja, terurut abjad. File `.env.contoh` di dalam `proyek` tidak akan terlihat tanpa `-a`.

```console
$ ls -l
total 20
drwxr-xr-x 2 siswa siswa 4096 Dec 20 08:00 arsip
-rw-r--r-- 1 siswa siswa  260 Dec 20 08:00 catatan.txt
drwxr-xr-x 2 siswa siswa 4096 Dec 20 08:00 data
drwxr-xr-x 2 siswa siswa 4096 Dec 20 08:00 log
drwxr-xr-x 3 siswa siswa 4096 Dec 20 08:00 proyek
```

Format panjang. Baris `total` adalah jumlah blok disk yang dipakai entri di daftar, bukan jumlah file.

### Penggunaan lanjutan yang aman

```console
$ ls -lA --time-style=long-iso proyek
total 12
-rw-r--r-- 1 siswa siswa   45 2026-12-20 08:00 .env.contoh
-rw-r--r-- 1 siswa siswa   41 2026-12-20 08:00 README.txt
drwxr-xr-x 2 siswa siswa 4096 2026-12-20 08:00 src
```

Menampilkan dotfile dengan tanggal yang mudah dibandingkan.

```console
$ ls -lhS log
total 12K
-rw-r--r-- 1 siswa siswa 1.5K Dec 20 08:00 akses.log
-rw-r--r-- 1 siswa siswa  962 Dec 20 08:00 auth.log
-rw-r--r-- 1 siswa siswa  482 Dec 20 08:00 aplikasi.log
```

Mengurutkan log dari yang terbesar; langkah awal saat mencari penyebab disk penuh.

```console
$ ls -ld /tmp /etc/shadow
-rw-r----- 1 root shadow 709 Dec 24 03:41 /etc/shadow
drwxrwxrwt 8 root root   180 Dec 24 03:51 /tmp
```

`-d` memperlihatkan permission direktori `/tmp` itu sendiri. Huruf `t` di akhir adalah *sticky bit*.

## Membaca output

| Bagian output | Arti |
|---|---|
| Karakter pertama (`-`, `d`, `l`) | Tipe: file biasa, direktori, symbolic link (`c`/`b` untuk perangkat, `s` socket, `p` pipe) |
| Sembilan karakter berikutnya | Permission pemilik, group, dan pengguna lain (masing-masing `rwx`) |
| Angka setelah permission | Jumlah hard link |
| Dua kolom nama | Pemilik dan group |
| Angka ukuran | Ukuran dalam byte (atau K/M/G dengan `-h`) |
| Tanggal | Waktu modifikasi isi (mtime) |
| Kolom terakhir | Nama entri; symbolic link ditulis `nama -> target` |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` masalah kecil (mis. sub-direktori tidak dapat dibaca); `2` masalah serius (mis. argument tidak dapat diakses).
- **Hak akses:** Pengguna biasa. Butuh izin baca (`r`) pada direktori untuk melihat nama, dan izin eksekusi (`x`) untuk mengambil metadata isinya.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `total` sebagai jumlah file | `total` adalah jumlah blok. Untuk menghitung entri gunakan `ls -A | wc -l`. |
| Mengolah output `ls` di dalam skrip | Nama file dapat memuat spasi atau baris baru. Gunakan glob (`for f in *`) atau `find -print0`. |
| Memakai `ls -l dir` padahal ingin melihat permission `dir` | Tambahkan `-d`: `ls -ld dir`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Permission denied` pada direktori | Periksa `ls -ld` direktori itu dan direktori induknya; pastikan ada `r` dan `x` untuk Anda. |
| Kolom metadata berisi `?` | Anda punya `r` tanpa `x` pada direktori: nama terbaca, inode tidak. |
| File terasa hilang | Coba `ls -A`; nama yang diawali titik disembunyikan secara konvensi. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca. `-R` pada `/` dapat membebani disk dan membanjiri terminal.
- **Relevansi keamanan:** `ls -l` adalah pemeriksaan pertama untuk salah konfigurasi: file konfigurasi yang dapat ditulis semua orang (`rw-rw-rw-`), kunci privat yang terbaca group, atau pemilik yang tidak semestinya.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `dir` |
| Windows (PowerShell) | `Get-ChildItem` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan semua isi `~/latihan/proyek` termasuk dotfile, urut dari yang paling lama diubah, dengan ukuran mudah dibaca. Lalu jelaskan arti `drwxr-xr-x`.

<details><summary>Buka pembahasan latihan</summary>

`ls -lAhtr ~/latihan/proyek`. `-t` mengurutkan terbaru dulu dan `-r` membaliknya. `drwxr-xr-x` berarti direktori; pemilik boleh membaca, menulis, dan masuk; group serta pengguna lain boleh membaca daftar dan masuk, tetapi tidak dapat menambah atau menghapus isi.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ls
type: single
level: fundamental
question: "Output `-rw-r----- 1 root adm 962 ... auth.log`. Siapa yang dapat membaca file ini?"
options:
  - text: "Tidak ada, karena tidak ada `x`"
    why: "`x` tidak diperlukan untuk membaca file biasa."
  - text: "Pemilik `root` dan anggota group `adm`"
    correct: true
    why: "Tiga huruf pertama `rw-` untuk pemilik dan `r--` untuk group; pengguna lain `---`."
  - text: "Semua pengguna"
    why: "Tiga huruf terakhir `---` berarti pengguna lain tidak punya izin apa pun."
  - text: "Hanya `root`"
    why: "Group `adm` juga memiliki `r`."
ref: "Halaman ls: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ls, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ls(1) — Linux manual page](https://man7.org/linux/man-pages/man1/ls.1.html)
- [GNU Coreutils: ls](https://www.gnu.org/software/coreutils/manual/html_node/ls-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
