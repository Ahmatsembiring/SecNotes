---
command: "stat"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menampilkan metadata lengkap sebuah file atau filesystem."
synopsis: "stat [OPSI]... FILE..."
params: ["-c", "--format=FORMAT", "-f", "--file-system", "-L", "--dereference", "-t"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "dir /t ; attrib"
  powershell: "Get-Item | Format-List *"
spec:
  - { label: "stat(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/stat.1.html" }
  - { label: "inode(7) — Linux manual page", url: "https://man7.org/linux/man-pages/man7/inode.7.html" }
---

# stat — Menampilkan metadata lengkap sebuah file atau filesystem

Menampilkan metadata lengkap sebuah file atau filesystem.

| Identitas | Keterangan |
|---|---|
| Nama command | `stat` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`stat` membuka seluruh isi inode: ukuran, blok, nomor inode, jumlah link, permission numerik, pemilik, dan empat timestamp.

## Cara kerja internal

Memanggil `statx` dan mencetak hasilnya. `Access` berubah saat isi dibaca (umumnya dibatasi opsi mount `relatime`), `Modify` saat isi berubah, `Change` saat metadata atau isi berubah, dan `Birth` saat inode dibuat bila filesystem mendukung.

## Sintaks

```text
stat [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-c`, `--format=FORMAT` | Cetak sesuai format, mis. `-c '%a %U %n'`. |
| `-f`, `--file-system` | Tampilkan status filesystem, bukan file. |
| `-L`, `--dereference` | Ikuti symbolic link. |
| `-t` | Bentuk ringkas satu baris. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ stat catatan.txt
  File: catatan.txt
  Size: 260       	Blocks: 8          IO Block: 4096   regular file
Device: 0,90	Inode: 265669      Links: 1
Access: (0644/-rw-r--r--)  Uid: ( 1001/   siswa)   Gid: ( 1001/   siswa)
Access: 2026-12-20 08:00:00.000000000 +0000
Modify: 2026-12-20 08:00:00.000000000 +0000
Change: 2026-12-24 03:51:29.621268011 +0000
 Birth: 2026-12-24 03:51:29.573547804 +0000
```

Perhatikan `Modify` dan `Change` yang berbeda: mtime disetel dataset, ctime waktu penyalinan sebenarnya.

### Penggunaan lanjutan yang aman

```console
$ stat -c '%a %A %U:%G %s %n' proyek/src/* data/*.csv
644 -rw-r--r-- siswa:siswa 88 proyek/src/config.ini
644 -rw-r--r-- siswa:siswa 94 proyek/src/sapa.sh
644 -rw-r--r-- siswa:siswa 135 data/jabatan.csv
644 -rw-r--r-- siswa:siswa 380 data/pegawai.csv
```

Permission oktal, simbolik, pemilik, ukuran, dan nama; ideal untuk laporan audit.

```console
$ stat -f -c 'tipe=%T blok_bebas=%f inode_bebas=%d' .
tipe=overlayfs blok_bebas=260138010 inode_bebas=66843175
```

Informasi filesystem tempat direktori berada.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Size` / `Blocks` / `IO Block` | Ukuran byte, blok 512-byte yang dialokasikan, dan ukuran I/O optimal |
| `Device` / `Inode` / `Links` | Perangkat, nomor inode, dan jumlah hard link |
| `Access: (0644/-rw-r--r--)` | Permission oktal dan simbolik |
| `Uid` / `Gid` | Pemilik dan group dalam angka dan nama |
| `Access`, `Modify`, `Change`, `Birth` | atime, mtime, ctime, dan waktu pembuatan |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila file tidak dapat dibaca.
- **Hak akses:** Pengguna biasa. Cukup izin `x` pada direktori induk; izin baca file tidak diperlukan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `Change` adalah waktu pembuatan | ctime adalah perubahan inode terakhir. Waktu pembuatan ada di `Birth`. |
| Mengira `Size` sama dengan ruang disk | File *sparse* dapat berukuran besar dengan `Blocks` kecil. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Birth: -` | Filesystem atau kernel tidak menyediakan waktu pembuatan. |
| Hasil untuk link, bukan targetnya | Tambahkan `-L`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Menyusun urutan kejadian: mtime yang jauh lebih tua daripada ctime dapat berarti file dipulihkan dari arsip, atau timestamp-nya sengaja diubah.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `dir /t`, `attrib` |
| Windows (PowerShell) | `Get-Item \| Format-List *` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan permission oktal dan nama semua file di `~/latihan/proyek` secara rekursif.

<details><summary>Buka pembahasan latihan</summary>

`find proyek -type f -exec stat -c '%a %n' {} +`. `find` mencari file, dan `{} +` memberikan banyak nama sekaligus ke satu `stat`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-stat
type: single
level: fundamental
question: "`chmod 600 kunci` dijalankan tanpa mengubah isi. Timestamp mana yang berubah?"
options:
  - text: "`Change` (ctime) saja"
    correct: true
    why: "Permission adalah metadata inode; isi tidak berubah sehingga mtime tetap."
  - text: "`Modify` (mtime) saja"
    why: "mtime hanya berubah bila isi berubah."
  - text: "`Modify` dan `Change`"
    why: "mtime tidak ikut berubah."
  - text: "Tidak ada"
    why: "Setiap perubahan inode memperbarui ctime."
ref: "Halaman stat: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman stat, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [stat(1) — Linux manual page](https://man7.org/linux/man-pages/man1/stat.1.html)
- [inode(7) — Linux manual page](https://man7.org/linux/man-pages/man7/inode.7.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
