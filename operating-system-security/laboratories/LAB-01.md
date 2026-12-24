---
description: "Menyiapkan folder latihan yang dipakai semua lab Linux"
labId: LAB-01
moduleRef: M01
labOs: "Linux"
labLevel: beginner
minutes: 20
verified: tested
---

# LAB-01 — Orientasi sistem dan menyiapkan dataset

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-01 |
| Sistem operasi | Linux |
| Tingkat | beginner |
| Perkiraan waktu | 20 menit |
| Alat | Bash, coreutils |
| Dataset | `laboratories/dataset` |
| Prasyarat | Salah satu lingkungan pada halaman Menyiapkan lingkungan |

## Tujuan

- Menyiapkan folder latihan yang dipakai semua lab Linux.
- Mengenali kernel, distribusi, dan identitas Anda.
- Membedakan command internal shell dan program.

## Langkah

Salin dataset lebih dulu. Dari folder repo: `bash operating-system-security/laboratories/dataset/siapkan-latihan.sh`. Skrip itu membuat `~/latihan` dan tidak pernah menimpa folder lama.

### 1. Kenali sistem

```console
$ uname -srm; . /etc/os-release; echo "$PRETTY_NAME"
Linux 6.18.33.2-microsoft-standard-WSL2 x86_64
Ubuntu 24.04.5 LTS
```

Baris pertama berasal dari kernel, baris kedua dari distribusi.

```console
$ id; echo "shell: $SHELL"
uid=1001(siswa) gid=1001(siswa) groups=1001(siswa),27(sudo),2000(proyek)
shell: /bin/bash
```

Identitas yang menentukan semua keputusan akses.

### 2. Periksa dataset

```console
$ pwd; ls -A
/home/siswa/latihan
arsip
catatan.txt
data
log
proyek
```

Lima entri dataset harus ada.

```console
$ wc -l log/*.log data/pegawai.csv
  16 log/akses.log
   8 log/aplikasi.log
   9 log/auth.log
   9 data/pegawai.csv
  42 total
```

Jumlah baris menjadi acuan untuk lab berikutnya.

### 3. Bedakan jenis command

```console
$ type cd ls grep
cd is a shell builtin
ls is hashed (/usr/bin/ls)
grep is /usr/bin/grep
```

`cd` harus bagian dari shell, karena program lain tidak dapat mengganti direktori kerja shell Anda.

## Interpretasi

Nama kernel dan distribusi berasal dari dua sumber berbeda. Pada container, kernel adalah milik host, sehingga baris pertama dapat menyebut `microsoft` atau versi yang tidak cocok dengan distribusinya. Jumlah baris 16, 9, dan 8 pada log membuktikan dataset utuh.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `~/latihan` sudah ada | Skrip memberi nama lain pada folder lama; periksa `ls -d ~/latihan*`. |
| Jumlah baris berbeda | Dataset berubah; jalankan ulang skrip penyiapan. |

## Pembersihan

Tidak ada. Folder `~/latihan` dipakai lab berikutnya.

## Pertanyaan evaluasi

1. Mengapa `uname -r` di dalam container dapat berbeda dari versi kernel bawaan distribusinya?
2. Mengapa `cd` tidak dapat dibuat sebagai program terpisah?

<details><summary>Pembahasan</summary>

1. Container memakai kernel host. Image hanya menyediakan userland.
2. Proses anak tidak dapat mengubah direktori kerja induknya, jadi `cd` harus dijalankan shell itu sendiri.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Dataset siap | Jumlah baris log 16, 9, 8 | 4 |
| Identifikasi sistem | Kernel dan distribusi disebut terpisah | 3 |
| Penjelasan builtin | Alasan `cd` benar | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
