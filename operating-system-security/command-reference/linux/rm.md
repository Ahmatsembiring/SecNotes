---
command: "rm"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Navigasi & file"
description: "Menghapus file atau pohon direktori secara permanen."
synopsis: "rm [OPSI]... [FILE]..."
params: ["-i", "-I", "-r", "-R", "--recursive", "-f", "--force", "-d", "-v", "--verbose", "--one-file-system"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "del ; rmdir /s"
  powershell: "Remove-Item"
spec:
  - { label: "rm(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/rm.1.html" }
  - { label: "GNU Coreutils: rm", url: "https://www.gnu.org/software/coreutils/manual/html_node/rm-invocation.html" }
  - { label: "unlink(2) — Linux manual page", url: "https://man7.org/linux/man-pages/man2/unlink.2.html" }
---

# rm — Menghapus file atau pohon direktori secara permanen

Menghapus file atau pohon direktori secara permanen.

| Identitas | Keterangan |
|---|---|
| Nama command | `rm` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Navigasi & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`rm` (*remove*) menghapus nama file. Tidak ada tempat sampah di command line, sehingga command ini menuntut kebiasaan memeriksa dulu.

## Cara kerja internal

`rm` memanggil `unlink` yang menghapus entri nama dari direktori dan mengurangi jumlah hard link pada inode. Data baru dibebaskan bila jumlah link nol dan tidak ada proses yang masih membuka file. Karena itu menghapus log yang masih ditulis layanan tidak langsung mengembalikan ruang disk.

## Sintaks

```text
rm [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-i` | Tanya untuk setiap file. |
| `-I` | Tanya sekali bila menghapus lebih dari tiga file atau rekursif. |
| `-r`, `-R`, `--recursive` | Hapus direktori beserta seluruh isinya. |
| `-f`, `--force` | Abaikan file yang tidak ada dan jangan pernah bertanya. |
| `-d` | Hapus direktori kosong. |
| `-v`, `--verbose` | Laporkan setiap penghapusan. |
| `--one-file-system` | Saat rekursif, jangan masuk ke filesystem lain. |

**Argument:** satu atau beberapa path. Gunakan `--` sebelum nama yang diawali `-`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ touch hapus-1.tmp hapus-2.tmp; ls hapus-*.tmp
hapus-1.tmp
hapus-2.tmp
```

Selalu lihat dulu hasil glob dengan `ls` sebelum memberikannya ke `rm`.

```console
$ rm -v hapus-*.tmp
removed 'hapus-1.tmp'
removed 'hapus-2.tmp'
```

Pola yang sama persis, kini dihapus.

```console
$ rm arsip
rm: cannot remove 'arsip': Is a directory
```

Direktori ditolak tanpa `-r`. (Exit status: `1`.)

### Penggunaan lanjutan yang aman

```console
$ mkdir -p uji/a; touch uji/a/x; rm -rv uji
removed 'uji/a/x'
removed directory 'uji/a'
removed directory 'uji'
```

Rekursif di direktori latihan. Isi dihapus lebih dulu, baru direktorinya.

```console
$ touch -- -aneh.txt; rm -v -- -aneh.txt
removed '-aneh.txt'
```

`--` menandai akhir opsi sehingga nama berawalan tanda hubung tidak dianggap opsi.

## Membaca output

Dengan `-v`: `removed 'nama'` untuk file dan `removed directory 'nama'` untuk direktori.

## Exit code dan hak akses

- **Exit code:** `0` bila semua terhapus (atau tidak ada tetapi memakai `-f`); `1` bila ada kegagalan.
- **Hak akses:** Pengguna biasa. Yang menentukan adalah `w` + `x` pada direktori induk, bukan izin tulis pada file. Karena itu Anda dapat menghapus file milik orang lain di direktori Anda sendiri.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `rm -rf $DIR/*` saat `DIR` kosong | Berubah menjadi `rm -rf /*`. Tulis `rm -rf -- "${DIR:?}/"*` agar skrip berhenti bila variabel kosong. |
| Spasi tak sengaja: `rm -rf proyek /tmp` | Menghapus dua target. Gunakan penyelesaian Tab dan baca ulang sebelum Enter. |
| Menambahkan `-f` sebagai kebiasaan | `-f` menghilangkan peringatan yang justru berguna. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Ruang disk tidak kembali | Proses masih membuka file: `sudo lsof +L1`. Muat ulang layanan pemiliknya. |
| `Operation not permitted` walau root | File mungkin beratribut *immutable*; periksa `lsattr file`. |
| `Is a directory` | Pakai `rmdir` bila kosong, atau `rm -r` setelah memeriksa isinya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** **Tinggi.** Penghapusan tidak dapat dibatalkan. Kerjakan contoh hanya di `~/latihan`, periksa target dengan `ls`, dan pastikan cadangan tersedia. GNU `rm` menolak `rm -r /` secara bawaan (`--preserve-root`), tetapi tidak melindungi `/*`.
- **Relevansi keamanan:** `rm` tidak menimpa data di disk sehingga data sensitif mungkin masih dapat dipulihkan. Untuk perlindungan data, andalkan enkripsi disk; penimpaan file tidak dapat dijamin pada SSD dan filesystem copy-on-write.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `del`, `rmdir /s` |
| Windows (PowerShell) | `Remove-Item` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat sepuluh file `uji-1.tmp` sampai `uji-10.tmp`, lalu hapus hanya yang bernomor genap setelah memeriksa daftar targetnya.

<details><summary>Buka pembahasan latihan</summary>

`touch uji-{1..10}.tmp`; periksa `ls uji-{2..10..2}.tmp`; lalu `rm -v uji-{2..10..2}.tmp`. `{2..10..2}` menghasilkan 2, 4, 6, 8, 10.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-rm
type: single
level: fundamental
question: "Log 20 GB dihapus dengan `rm`, tetapi `df -h` tidak berubah. Mengapa?"
options:
  - text: "File perlu dihapus dua kali"
    why: "Nama sudah hilang; yang tersisa adalah inode yang masih dibuka."
  - text: "Sebuah proses masih membuka file tersebut"
    correct: true
    why: "Blok data dibebaskan setelah link nol dan semua file descriptor ditutup."
  - text: "`rm` memindahkan file ke tempat sampah"
    why: "Command line tidak memakai tempat sampah."
  - text: "`df` selalu terlambat satu hari"
    why: "`df` membaca keadaan filesystem saat itu juga."
ref: "Halaman rm: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman rm, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [rm(1) — Linux manual page](https://man7.org/linux/man-pages/man1/rm.1.html)
- [GNU Coreutils: rm](https://www.gnu.org/software/coreutils/manual/html_node/rm-invocation.html)
- [unlink(2) — Linux manual page](https://man7.org/linux/man-pages/man2/unlink.2.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
