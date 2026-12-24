---
command: "head"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Pengolahan teks"
description: "Menampilkan bagian awal file atau aliran data."
synopsis: "head [OPSI]... [FILE]..."
params: ["-n N", "-n -N", "-c N", "-q"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-Content -TotalCount ; Select-Object -First"
spec:
  - { label: "head(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/head.1.html" }
  - { label: "GNU Coreutils: head", url: "https://www.gnu.org/software/coreutils/manual/html_node/head-invocation.html" }
---

# head — Menampilkan bagian awal file atau aliran data

Menampilkan bagian awal file atau aliran data.

| Identitas | Keterangan |
|---|---|
| Nama command | `head` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Pengolahan teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat judul kolom CSV, format log, atau membatasi output panjang.

## Cara kerja internal

`head` membaca sampai jumlah baris atau byte terpenuhi lalu keluar. Pada pipe, keluarnya `head` membuat proses hulu menerima sinyal `SIGPIPE` saat menulis lagi, sehingga ikut berhenti. Itu normal dan menghemat pekerjaan.

## Sintaks

```text
head [OPSI]... [FILE]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n N` | Tampilkan `N` baris pertama (bawaan 10). |
| `-n -N` | Tampilkan semua kecuali `N` baris terakhir. |
| `-c N` | Tampilkan `N` byte pertama; menerima akhiran K, M. |
| `-q` | Jangan cetak judul nama file. |

**Argument:** satu atau beberapa file; tanpa argument membaca standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ head -n 3 data/pegawai.csv
id,nama,divisi,kota,gaji
101,Andi Pratama,Infrastruktur,Lampung,8500000
102,Bunga Lestari,Keamanan,Jakarta,9200000
```

Baris pertama adalah judul kolom.

### Penggunaan lanjutan yang aman

```console
$ head -n -7 data/pegawai.csv
id,nama,divisi,kota,gaji
101,Andi Pratama,Infrastruktur,Lampung,8500000
```

Angka negatif membuang bagian akhir.

```console
$ head -n 1 data/*.csv
==> data/jabatan.csv <==
101,Administrator Linux

==> data/pegawai.csv <==
id,nama,divisi,kota,gaji
```

Beberapa file: setiap bagian diberi judul `==> nama <==`.

## Membaca output

Baris apa adanya. Untuk beberapa file, `==> nama <==` memisahkan setiap bagian.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada file yang gagal dibaca.
- **Hak akses:** Pengguna biasa. Butuh `r` pada file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `sort | head` lalu mengira `sort` jadi lebih cepat | `sort` tetap harus membaca semua data sebelum mencetak. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `write error: Broken pipe` dari program hulu | Wajar karena `head` sudah keluar. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Melihat beberapa baris pertama lebih aman daripada menampilkan seluruh file yang mungkin memuat data pribadi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-Content -TotalCount`, `Select-Object -First` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan baris ke-3 sampai ke-5 dari `data/pegawai.csv` hanya dengan `head` dan `tail`.

<details><summary>Buka pembahasan latihan</summary>

`head -n 5 data/pegawai.csv | tail -n 3`. `head` mengambil 5 baris pertama, `tail` mengambil 3 terakhir darinya.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-head
type: single
level: fundamental
question: "`head -n -2 file` menampilkan apa?"
options:
  - text: "Dua baris terakhir"
    why: "Itu `tail -n 2`."
  - text: "Error karena angka negatif"
    why: "Angka negatif didukung GNU `head`."
  - text: "Semua baris kecuali dua baris terakhir"
    correct: true
    why: "Angka negatif berarti \"sisakan akhir sebanyak N\"."
  - text: "Dua baris pertama"
    why: "Itu `-n 2`."
ref: "Halaman head: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman head, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [head(1) — Linux manual page](https://man7.org/linux/man-pages/man1/head.1.html)
- [GNU Coreutils: head](https://www.gnu.org/software/coreutils/manual/html_node/head-invocation.html)
- Materi terkait: [modul](../../linux/text-processing/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
