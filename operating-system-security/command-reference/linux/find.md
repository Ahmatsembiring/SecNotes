---
command: "find"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Dasar & file"
description: "Mencari file berdasarkan nama, ukuran, waktu, pemilik, atau permission."
synopsis: "find [LOKASI...] [EKSPRESI]"
params: ["-name", "-iname", "-type f\\|d\\|l", "-size +100M", "-mtime -1", "-mmin -10", "-user", "-group", "-perm -4000", "-maxdepth N", "-exec CMD {} +", "-print0", "-delete"]
privilege: "Pengguna biasa; direktori tanpa izin dilewati dengan pesan error"
verified: tested
equivalents:
  cmd: "dir /s /b ; where /r"
  powershell: "Get-ChildItem -Recurse -Filter"
spec:
  - { label: "find(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/find.1.html" }
  - { label: "GNU Findutils", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html" }
---

# find — Mencari file berdasarkan nama, ukuran, waktu, pemilik, atau permission

Mencari file berdasarkan nama, ukuran, waktu, pemilik, atau permission.

| Identitas | Keterangan |
|---|---|
| Nama command | `find` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Dasar & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pencarian langsung ke pohon direktori, sekaligus menjalankan tindakan pada hasilnya.

## Cara kerja internal

`find` menelusuri direktori secara rekursif dan mengevaluasi ekspresi dari kiri ke kanan untuk setiap file. Kondisi berderet berarti DAN; `-o` berarti ATAU. Hasilnya selalu terkini, tetapi lebih lambat daripada `locate` yang memakai indeks.

## Sintaks

```text
find [LOKASI...] [EKSPRESI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-name`, `-iname` | Pola nama (kutip agar tidak diperluas shell). |
| `-type f\\|d\\|l` | File, direktori, symbolic link. |
| `-size +100M` | Ukuran. |
| `-mtime -1`, `-mmin -10` | Diubah dalam 1 hari / 10 menit terakhir. |
| `-user`, `-group` | Pemilik. |
| `-perm -4000` | Semua bit tersebut aktif. |
| `-maxdepth N` | Batas kedalaman. |
| `-exec CMD {} +` | Jalankan command pada hasil. |
| `-print0` | Pisahkan dengan NUL untuk `xargs -0`. |
| `-delete` | Hapus hasil. |

**Argument:** satu atau beberapa lokasi awal.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ find . -name '*.log' -type f
./log/auth.log
./log/aplikasi.log
./log/akses.log
```

Pola dikutip supaya diproses `find`, bukan shell.

```console
$ find . -type f -size +1k -printf '%s\t%p\n' | sort -n
1513	./log/akses.log
```

File di atas 1 KiB beserta ukurannya.

### Penggunaan lanjutan yang aman

```console
$ find log -name '*.log' -exec wc -l {} +
   9 log/auth.log
   8 log/aplikasi.log
  16 log/akses.log
  33 total
```

`+` menggabungkan banyak file ke satu pemanggilan; `\;` memanggil satu per satu.

```console
$ find /usr/bin -perm -4000 -type f 2>/dev/null | head -5
/usr/bin/chfn
/usr/bin/passwd
/usr/bin/umount
/usr/bin/chsh
/usr/bin/newgrp
```

Inventaris program SUID untuk audit.

## Membaca output

Satu path per baris, diawali lokasi awal yang diberikan.

## Exit code dan hak akses

- **Exit code:** `0` semua lokasi terproses; lebih dari `0` bila ada error, misalnya direktori tidak dapat dibaca. Tidak menemukan apa pun tetap `0`.
- **Hak akses:** Pengguna biasa; direktori tanpa izin dilewati dengan pesan error.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `find . -name *.log` tanpa kutip | Shell memperluas `*` lebih dulu. Tulis `'*.log'`. |
| Menaruh `-delete` di depan kondisi | Semua file terhapus karena dievaluasi lebih dulu. Letakkan paling akhir setelah diuji dengan `-print`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Banyak `Permission denied` | Tambahkan `2>/dev/null` atau jalankan dengan hak yang sesuai. |
| Nama file berspasi rusak di pipeline | Gunakan `-exec ... +` atau `-print0 | xargs -0`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `-delete` dan `-exec rm` tidak dapat dibatalkan. Jalankan dulu tanpa tindakan dan periksa daftarnya.
- **Relevansi keamanan:** Mencari file yang baru berubah, file yang dapat ditulis semua orang (`-perm -0002`), dan program SUID yang tidak dikenal.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `dir /s /b`, `where /r` |
| Windows (PowerShell) | `Get-ChildItem -Recurse -Filter` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Temukan file `.txt` di `arsip` yang berubah dalam 7 hari terakhir dan tampilkan rincian lengkapnya.

<details><summary>Buka pembahasan latihan</summary>

`find arsip -name '*.txt' -type f -mtime -7 -exec ls -l {} +`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-find
type: single
level: fundamental
question: "Apa yang salah pada `find /data -delete -name '*.tmp'`?"
options:
  - text: "Tidak ada, hanya `.tmp` yang terhapus"
    why: "Kondisi nama belum dievaluasi saat penghapusan."
  - text: "`-delete` memerlukan `-exec`"
    why: "Keduanya berdiri sendiri."
  - text: "`-name` tidak menerima kutip"
    why: "Kutip justru dianjurkan."
  - text: "`-delete` dievaluasi lebih dulu sehingga semua isi dihapus"
    correct: true
    why: "Urutan ekspresi menentukan; kondisi harus mendahului tindakan."
ref: "Halaman find: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman find, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [find(1) — Linux manual page](https://man7.org/linux/man-pages/man1/find.1.html)
- [GNU Findutils](https://www.gnu.org/software/findutils/manual/html_mono/find.html)
- Materi terkait: [modul](../../linux/filesystem/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
