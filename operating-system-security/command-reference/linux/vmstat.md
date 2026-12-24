---
command: "vmstat"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menampilkan statistik memori, swap, I/O, dan CPU per interval."
synopsis: "vmstat [OPSI] [JEDA [JUMLAH]]"
params: ["-w", "-S M", "-t", "-d", "-s"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "typeperf"
  powershell: "Get-Counter"
spec:
  - { label: "vmstat(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/vmstat.8.html" }
---

# vmstat — Menampilkan statistik memori, swap, I/O, dan CPU per interval

Menampilkan statistik memori, swap, I/O, dan CPU per interval.

| Identitas | Keterangan |
|---|---|
| Nama command | `vmstat` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membedakan bottleneck CPU, memori, dan disk dalam satu tabel ringkas.

## Cara kerja internal

Membaca `/proc/vmstat`, `/proc/stat`, dan `/proc/meminfo`. Baris pertama adalah rata-rata sejak boot; baris berikutnya menghitung selisih setiap interval.

## Sintaks

```text
vmstat [OPSI] [JEDA [JUMLAH]]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-w` | Kolom lebar. |
| `-S M` | Satuan MiB. |
| `-t` | Tambahkan waktu. |
| `-d` | Statistik per disk. |
| `-s` | Ringkasan penghitung. |

**Argument:** `JEDA` detik dan `JUMLAH` sampel.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ vmstat -w 1 3
--procs-- -----------------------memory---------------------- ---swap-- -----io---- -system-- ----------cpu----------
   r    b         swpd         free         buff        cache   si   so    bi    bo   in   cs  us  sy  id  wa  st  gu
   1    0            0      6270480         4312       891140    0    0  2553  5031 4725    6   1   2  97   0   0   0
   0    0            0      6270772         4312       891148    0    0     0     0  552  669   0   0 100   0   0   0
   0    0            0      6270772         4312       891148    0    0     0     0  258  360   0   0 100   0   0   0
```

Abaikan baris pertama saat mencari kondisi sekarang.

## Membaca output

| Bagian output | Arti |
|---|---|
| `r` / `b` | Proses antre CPU / menunggu I/O |
| `si` / `so` | Data dari swap / ke swap per detik |
| `bi` / `bo` | Blok dibaca / ditulis per detik |
| `in` / `cs` | Interupsi / *context switch* per detik |
| `us sy id wa st` | Pembagian waktu CPU |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membaca baris pertama sebagai kondisi saat ini | Itu rata-rata sejak boot. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `si`/`so` terus di atas nol | Memori kurang; sistem *thrashing*. |
| `r` jauh di atas jumlah inti | CPU jenuh. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Rekaman berkala memberi *baseline* yang dibutuhkan untuk mengenali penyimpangan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `typeperf` |
| Windows (PowerShell) | `Get-Counter` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Rekam 5 sampel berjarak 2 detik dengan cap waktu ke `vm.log`.

<details><summary>Buka pembahasan latihan</summary>

`vmstat -t 2 5 | tee vm.log`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-vmstat
type: single
level: fundamental
question: "Kolom mana yang paling langsung menunjukkan kekurangan memori?"
options:
  - text: "`bi` sesekali naik"
    why: "Pembacaan disk biasa."
  - text: "`si` dan `so` yang terus bernilai"
    correct: true
    why: "Data terus dipindah antara RAM dan swap."
  - text: "`cs` tinggi"
    why: "Menunjukkan banyak pergantian proses."
  - text: "`id` tinggi"
    why: "CPU menganggur."
ref: "Halaman vmstat: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman vmstat, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [vmstat(8) — Linux manual page](https://man7.org/linux/man-pages/man8/vmstat.8.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
