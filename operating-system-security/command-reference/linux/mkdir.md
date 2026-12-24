---
command: "mkdir"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Membuat satu atau beberapa direktori baru."
synopsis: "mkdir [OPSI]... DIREKTORI..."
params: ["-p", "--parents", "-m", "--mode=MODE", "-v", "--verbose"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "mkdir"
  powershell: "New-Item -ItemType Directory"
spec:
  - { label: "mkdir(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/mkdir.1.html" }
  - { label: "GNU Coreutils: mkdir", url: "https://www.gnu.org/software/coreutils/manual/html_node/mkdir-invocation.html" }
---

# mkdir — Membuat satu atau beberapa direktori baru

Membuat satu atau beberapa direktori baru.

| Identitas | Keterangan |
|---|---|
| Nama command | `mkdir` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`mkdir` (*make directory*) menyiapkan struktur folder. Dengan `-p` ia aman dipanggil berulang sehingga menjadi andalan di skrip.

## Cara kerja internal

System call `mkdir` membuat inode bertipe direktori, menambahkan entri `.` dan `..`, lalu menambah nama barunya ke direktori induk. Permission awal adalah `0777` dikurangi bit pada `umask`; dengan umask `022` hasilnya `755`.

## Sintaks

```text
mkdir [OPSI]... DIREKTORI...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-p`, `--parents` | Buat direktori induk yang belum ada dan jangan error bila tujuan sudah ada. |
| `-m`, `--mode=MODE` | Tetapkan permission saat dibuat, mis. `-m 700`. |
| `-v`, `--verbose` | Laporkan setiap direktori yang dibuat. |

**Argument:** satu atau beberapa nama direktori.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ mkdir laporan; ls -ld laporan
drwxr-xr-x 2 siswa siswa 4096 Dec 24 03:51 laporan
```

Permission `drwxr-xr-x` berasal dari umask `022`.

```console
$ mkdir laporan
mkdir: cannot create directory ‘laporan’: File exists
```

Membuat ulang direktori yang sudah ada menghasilkan error. (Exit status: `1`.)

### Penggunaan lanjutan yang aman

```console
$ mkdir -pv cadangan/{harian,mingguan}/2026
mkdir: created directory 'cadangan'
mkdir: created directory 'cadangan/harian'
mkdir: created directory 'cadangan/harian/2026'
mkdir: created directory 'cadangan/mingguan'
mkdir: created directory 'cadangan/mingguan/2026'
```

`{harian,mingguan}` diperluas shell menjadi dua argument; `-p` membuat setiap induk yang belum ada.

```console
$ mkdir -m 700 rahasia; ls -ld rahasia
drwx------ 2 siswa siswa 4096 Dec 24 03:51 rahasia
```

Permission dipersempit sejak awal, sehingga tidak ada jeda saat folder masih terbaca pengguna lain.

## Membaca output

Tanpa `-v`, keberhasilan tidak mencetak apa pun. Dengan `-v`, tiap baris menyebut satu direktori yang benar-benar dibuat; direktori yang sudah ada tidak disebut.

## Exit code dan hak akses

- **Exit code:** `0` bila semua berhasil; `1` bila ada yang gagal.
- **Hak akses:** Pengguna biasa. Butuh izin tulis dan eksekusi (`w` + `x`) pada direktori induk.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membuat path bertingkat tanpa `-p` | Muncul `No such file or directory`. Tambahkan `-p`. |
| `mkdir` lalu `chmod 700` untuk data sensitif | Ada jeda saat folder masih terbuka. Pakai `mkdir -m 700`. |
| Mengira `-m` berlaku untuk semua induk pada `-p` | Mode hanya untuk direktori terakhir; induk mengikuti umask. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `File exists` | Ada file atau direktori bernama sama. Periksa dengan `ls -ld nama`. |
| `Permission denied` | Anda tidak punya `w` pada induk: `ls -ld .`. |
| `No space left on device` padahal `df -h` lega | Inode mungkin habis; periksa `df -i`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rendah; tidak menimpa data yang ada.
- **Relevansi keamanan:** Tentukan permission sejak pembuatan untuk direktori berisi kunci, cadangan, atau unggahan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `mkdir` |
| Windows (PowerShell) | `New-Item -ItemType Directory` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat `~/latihan/kerja/2026/12` dengan satu command, lalu buat `~/latihan/kerja/privat` yang hanya dapat diakses pemilik.

<details><summary>Buka pembahasan latihan</summary>

`mkdir -p ~/latihan/kerja/2026/12` dan `mkdir -m 700 ~/latihan/kerja/privat`. Verifikasi dengan `ls -ld ~/latihan/kerja/privat`; hasilnya `drwx------`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-mkdir
type: single
level: fundamental
question: "Skrip harus memastikan `/srv/app/log` ada, baik pada pemasangan pertama maupun saat dijalankan ulang. Pilihan terbaik?"
options:
  - text: "`mkdir -v /srv/app/log`"
    why: "`-v` hanya menambah laporan."
  - text: "`mkdir -p /srv/app/log`"
    correct: true
    why: "Membuat induk yang hilang dan tidak error bila sudah ada, sehingga idempoten."
  - text: "`mkdir /srv/app/log`"
    why: "Gagal bila `/srv/app` belum ada atau bila `log` sudah ada."
  - text: "`touch /srv/app/log`"
    why: "Membuat file biasa, bukan direktori."
ref: "Halaman mkdir: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman mkdir, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [mkdir(1) — Linux manual page](https://man7.org/linux/man-pages/man1/mkdir.1.html)
- [GNU Coreutils: mkdir](https://www.gnu.org/software/coreutils/manual/html_node/mkdir-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
