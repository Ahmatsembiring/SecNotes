---
command: "diff"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menampilkan perbedaan antara dua file atau direktori."
synopsis: "diff [OPSI]... FILE1 FILE2"
params: ["-u", "-r", "-q", "-i", "-w", "-B", "-y", "--color=auto"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "fc"
  powershell: "Compare-Object"
spec:
  - { label: "diff(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/diff.1.html" }
  - { label: "GNU Diffutils Manual", url: "https://www.gnu.org/software/diffutils/manual/diffutils.html" }
---

# diff — Menampilkan perbedaan antara dua file atau direktori

Menampilkan perbedaan antara dua file atau direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `diff` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa apa yang berubah: konfigurasi sebelum/sesudah, dua server, atau hasil pemulihan backup.

## Cara kerja internal

`diff` mencari rangkaian baris sama terpanjang di kedua file, lalu melaporkan sisanya sebagai penghapusan dan penambahan. Format *unified* (`-u`) adalah format yang dipakai Git dan `patch`.

## Sintaks

```text
diff [OPSI]... FILE1 FILE2
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-u` | Format unified dengan konteks. |
| `-r` | Bandingkan direktori secara rekursif. |
| `-q` | Hanya laporkan file yang berbeda. |
| `-i` | Abaikan huruf besar/kecil. |
| `-w` | Abaikan semua spasi. |
| `-B` | Abaikan baris kosong. |
| `-y` | Berdampingan. |
| `--color=auto` | Warnai output di terminal. |

**Argument:** dua file atau dua direktori. Urutan lazim: lama, lalu baru.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sed 's/debug = true/debug = false/' proyek/src/config.ini > baru.ini; diff -u --label lama --label baru proyek/src/config.ini baru.ini
--- lama
+++ baru
@@ -1,7 +1,7 @@
 [server]
 host = 127.0.0.1
 port = 8081
-debug = true
+debug = false
 
 [database]
 host = db-01
```

Baris `-` hanya ada di file lama, baris `+` hanya di file baru, sisanya konteks. (Exit status `1` berarti ada perbedaan.)

### Penggunaan lanjutan yang aman

```console
$ cp -r proyek proyek2; echo tambahan >> proyek2/README.txt; touch proyek2/baru; diff -rq proyek proyek2
Files proyek/README.txt and proyek2/README.txt differ
Only in proyek2: baru
```

Ringkasan perbedaan dua pohon direktori. (Exit status: `1`.)

```console
$ diff <(cut -d, -f1 data/pegawai.csv | tail -n +2) <(cut -d, -f1 data/jabatan.csv)
7,8d6
< 107
< 108
```

Membandingkan hasil dua command tanpa file sementara. (Exit status: `1`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| `--- lama` / `+++ baru` | Nama file pertama dan kedua |
| `@@ -1,7 +1,7 @@` | Posisi: mulai baris 1 sebanyak 7 baris di kedua file |
| `-` / `+` | Dihapus dari yang lama / ditambahkan di yang baru |
| `7,8d6` (format biasa) | Baris 7–8 file 1 tidak ada di file 2; huruf `a` tambah, `c` ubah, `d` hapus |

## Exit code dan hak akses

- **Exit code:** `0` identik; `1` berbeda; `2` terjadi masalah.
- **Hak akses:** Pengguna biasa. Butuh `r` pada kedua file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap exit `1` sebagai kegagalan | Di skrip dengan `set -e`, tangani dengan `diff ... \|\| true` atau `if`. |
| Terbalik membaca `+` dan `-` | Selalu tulis file lama lebih dulu. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Semua baris dianggap berbeda | Biasanya CRLF dan LF; coba `--strip-trailing-cr`. |
| `Binary files differ` | Gunakan `cmp` atau bandingkan checksum. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Membandingkan konfigurasi berjalan dengan *baseline* yang disetujui adalah cara langsung mendeteksi perubahan tidak sah.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `fc` |
| Windows (PowerShell) | `Compare-Object` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ubah port pada salinan `config.ini`, lalu buat file patch dan terapkan ke file asli.

<details><summary>Buka pembahasan latihan</summary>

`diff -u proyek/src/config.ini uji.ini > ubah.patch`, lalu `patch proyek/src/config.ini < ubah.patch`. Batalkan dengan `patch -R`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-diff
type: single
level: fundamental
question: "Dalam `diff -u nginx.conf.bak nginx.conf`, baris `+    server_tokens off;` berarti?"
options:
  - text: "Baris itu dihapus dari konfigurasi sekarang"
    why: "Penghapusan ditandai `-`."
  - text: "Baris itu sama di kedua file"
    why: "Baris konteks diawali spasi."
  - text: "Terjadi kesalahan sintaks nginx"
    why: "`diff` tidak memeriksa sintaks."
  - text: "Baris itu ada di konfigurasi sekarang dan tidak ada di cadangan"
    correct: true
    why: "File kedua adalah versi baru; `+` berarti ditambahkan."
ref: "Halaman diff: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman diff, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [diff(1) — Linux manual page](https://man7.org/linux/man-pages/man1/diff.1.html)
- [GNU Diffutils Manual](https://www.gnu.org/software/diffutils/manual/diffutils.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
