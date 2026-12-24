---
command: "du"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Storage & disk"
description: "Menghitung ruang disk yang dipakai file dan direktori."
synopsis: "du [OPSI]... [FILE]..."
params: ["-h", "--human-readable", "-s", "--summarize", "-d", "--max-depth=N", "-a", "--all", "-x", "--one-file-system", "-c", "--total", "--apparent-size", "--exclude=POLA"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "dir /s"
  powershell: "Get-ChildItem -Recurse | Measure-Object Length -Sum"
spec:
  - { label: "du(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/du.1.html" }
  - { label: "GNU Coreutils: du", url: "https://www.gnu.org/software/coreutils/manual/html_node/du-invocation.html" }
---

# du — Menghitung ruang disk yang dipakai file dan direktori

Menghitung ruang disk yang dipakai file dan direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `du` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Storage & disk |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

`du` (*disk usage*) menjawab "apa yang menghabiskan disk?". `df` memberi tahu bahwa disk penuh; `du` membantu menemukan penyebabnya.

## Cara kerja internal

`du` menelusuri pohon direktori dan menjumlahkan blok yang dialokasikan setiap inode (`st_blocks`), bukan ukuran logisnya. Hard link dihitung sekali. File yang sudah dihapus tetapi masih dibuka tidak punya nama, jadi tidak terlihat `du`; inilah penyebab umum selisih `du` dan `df`.

## Sintaks

```text
du [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-h`, `--human-readable` | Ukuran K, M, G. |
| `-s`, `--summarize` | Hanya total untuk setiap argument. |
| `-d`, `--max-depth=N` | Tampilkan total sampai kedalaman `N`. |
| `-a`, `--all` | Sertakan setiap file, bukan hanya direktori. |
| `-x`, `--one-file-system` | Jangan masuk ke filesystem lain. |
| `-c`, `--total` | Tambahkan baris total. |
| `--apparent-size` | Pakai ukuran logis, bukan blok disk. |
| `--exclude=POLA` | Abaikan yang cocok pola. |

**Argument:** satu atau beberapa file/direktori; bawaan direktori kerja.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ du -h
16K	./log
12K	./arsip
16K	./data
12K	./proyek/src
24K	./proyek
76K	.
```

Setiap direktori dengan total isinya. Baris terakhir `.` adalah total keseluruhan.

```console
$ du -sh log data
16K	log
16K	data
```

Ringkas satu baris per argument.

### Penggunaan lanjutan yang aman

```console
$ head -c 5M /dev/zero > besar.bin; du -ah --max-depth=1 . | sort -hr | head -4
5.1M	.
5.0M	./besar.bin
24K	./proyek
16K	./log
```

Pola pencarian penyebab disk penuh: urutkan ukuran manusiawi (`sort -h`) dari yang terbesar.

```console
$ truncate -s 1G jarang.img; du -h jarang.img; du -h --apparent-size jarang.img
0	jarang.img
1.0G	jarang.img
```

File *sparse*: ukuran logis 1G, tetapi hampir tidak memakai blok disk.

## Membaca output

| Bagian output | Arti |
|---|---|
| Kolom pertama | Ruang yang dipakai (blok 1K tanpa `-h`) |
| Kolom kedua | File atau direktori |
| Baris `.` | Total direktori kerja |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada direktori yang tidak dapat dibaca.
- **Hak akses:** Pengguna biasa. Tanpa hak baca, sebagian direktori terlewat; gunakan `sudo` untuk menghitung seluruh sistem.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `sort -n` bersama `du -h` | `9K` dianggap lebih besar dari `1G`. Pakai `sort -h`. |
| Lupa `-x` saat memeriksa `/` | Mount lain ikut terhitung dan menyesatkan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `du` jauh lebih kecil dari `df` | File terhapus yang masih dibuka: `sudo lsof +L1`. Bisa juga data tersembunyi di bawah mount point. |
| Banyak `Permission denied` | Jalankan dengan `sudo`, atau buang pesan dengan `2>/dev/null` bila memang tidak relevan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca, tetapi menimbulkan I/O besar pada pohon direktori besar. Jalankan di luar jam sibuk.
- **Relevansi keamanan:** Pertumbuhan mendadak `/var/log` atau `/tmp` bisa berarti serangan yang membanjiri log, aplikasi bermasalah, atau data yang dikumpulkan tanpa izin.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `dir /s` |
| Windows (PowerShell) | `Get-ChildItem -Recurse \| Measure-Object Length -Sum` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Temukan tiga sub-direktori terbesar di `/usr` tanpa masuk ke filesystem lain.

<details><summary>Buka pembahasan latihan</summary>

`sudo du -xh --max-depth=1 /usr | sort -hr | sed -n '2,4p'`. Baris pertama adalah total `/usr` sehingga dilewati.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-du
type: single
level: fundamental
question: "`df` menunjukkan 95% terpakai, tetapi `du -xsh /` hanya menghitung separuhnya. Langkah berikut yang paling tepat?"
options:
  - text: "Memformat ulang disk"
    why: "Merusak data dan tidak berdasarkan bukti."
  - text: "`sync` lalu menganggap selesai"
    why: "Tidak membebaskan file yang masih dibuka."
  - text: "Menghapus `/var/lib`"
    why: "Berisi data layanan; menghapusnya merusak sistem."
  - text: "`sudo lsof +L1`"
    correct: true
    why: "Mencari file terhapus yang masih dibuka proses, penyebab umum selisih ini."
ref: "Halaman du: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman du, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [du(1) — Linux manual page](https://man7.org/linux/man-pages/man1/du.1.html)
- [GNU Coreutils: du](https://www.gnu.org/software/coreutils/manual/html_node/du-invocation.html)
- Materi terkait: [modul](../../linux/essential-commands/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
