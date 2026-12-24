---
command: "top"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Memantau proses dan pemakaian resource secara langsung."
synopsis: "top [OPSI]"
params: ["-b", "-n N", "-d DETIK", "-u PENGGUNA", "-p PID", "-H", "-o KOLOM"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-Process | Sort-Object CPU -Descending"
spec:
  - { label: "top(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/top.1.html" }
---

# top — Memantau proses dan pemakaian resource secara langsung

Memantau proses dan pemakaian resource secara langsung.

| Identitas | Keterangan |
|---|---|
| Nama command | `top` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat dalam sekali pandang apakah masalahnya CPU, memori, atau I/O, dan proses mana penyebabnya.

## Cara kerja internal

`top` membaca `/proc` berulang dan menghitung selisih antarpembacaan, sehingga `%CPU` mencerminkan interval terakhir. 100% berarti satu inti penuh; proses multi-thread dapat melebihi 100%.

## Sintaks

```text
top [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-b` | Mode batch untuk skrip. |
| `-n N` | Jumlah pembaruan. |
| `-d DETIK` | Jeda pembaruan. |
| `-u PENGGUNA` | Proses milik pengguna tertentu. |
| `-p PID` | PID tertentu. |
| `-H` | Tampilkan thread. |
| `-o KOLOM` | Urutkan, mis. `-o %MEM`. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ top -b -n 1 | head -12
top - 03:56:20 up 19 min,  2 users,  load average: 0.15, 0.11, 0.17
Tasks:  25 total,   1 running,  24 sleeping,   0 stopped,   0 zombie
%Cpu(s):  0.0 us,  0.0 sy,  0.0 ni,100.0 id,  0.0 wa,  0.0 hi,  0.0 si,  0.0 st 
MiB Mem :   7792.6 total,   6120.0 free,   1016.4 used,    874.0 buff/cache     
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   6776.2 avail Mem 

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
      1 root      20   0   21428  11440   8280 S   0.0   0.1   0:00.43 systemd
     24 root      19  -1   58500  18384  17352 S   0.0   0.2   0:00.19 systemd-journal
     75 systemd+  20   0   21344   9548   7472 S   0.0   0.1   0:00.08 systemd-resolve
     84 root      20   0    4244   2304   2052 S   0.0   0.0   0:00.01 cron
     85 message+  20   0    8160   3956   3384 S   0.0   0.0   0:00.06 dbus-daemon
```

Lima baris ringkasan sistem, lalu tabel proses.

### Penggunaan lanjutan yang aman

```console
$ top -b -n 1 -u siswa -o %MEM | sed -n '7,10p'
    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   2634 siswa     20   0   19828  10960   9360 S   0.0   0.1   0:00.01 systemd
   2592 siswa     20   0   11640   8276   6968 S   0.0   0.1   0:00.07 ssh
   2603 siswa     20   0   11640   8232   6920 S   0.0   0.1   0:00.07 ssh
```

Proses milik satu pengguna, urut memori.

## Membaca output

| Bagian output | Arti |
|---|---|
| `load average` | Rata-rata proses yang berjalan/menunggu dalam 1, 5, 15 menit; bandingkan dengan jumlah inti (`nproc`) |
| `us` / `sy` | Waktu CPU untuk program pengguna / kernel |
| `id` / `wa` | Menganggur / menunggu I/O disk |
| `st` | Waktu yang diambil hypervisor untuk VM lain |
| `buff/cache` | Cache disk; dapat dilepas saat dibutuhkan |
| `avail Mem` | Perkiraan memori yang masih dapat dipakai |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa. Mengubah prioritas atau menghentikan proses orang lain memerlukan root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Panik karena `free` kecil | Linux memakai memori kosong sebagai cache. Lihat `avail Mem`. |
| Menilai load tanpa jumlah CPU | Load 4 pada 8 inti longgar, pada 1 inti berat. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Load tinggi tetapi CPU menganggur | Banyak proses `D`; periksa `wa` dan `iostat -x`. |
| `TERM environment variable not set` | Jalankan dari terminal, atau pakai `-b`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tombol `k` di dalam `top` mengirim sinyal ke proses; perhatikan PID sebelum menekan Enter.
- **Relevansi keamanan:** Pemakaian CPU penuh oleh proses tak dikenal adalah gejala umum penambangan kripto ilegal di server.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-Process \| Sort-Object CPU -Descending` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Sebutkan tombol untuk mengurutkan menurut memori, menampilkan tiap inti CPU, dan keluar.

<details><summary>Buka pembahasan latihan</summary>

`M` (memori), `1` (per inti), `q` (keluar). `P` mengurutkan menurut CPU dan `c` menampilkan command lengkap.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-top
type: single
level: fundamental
question: "`%Cpu(s): 3.0 us, 2.0 sy, 10.0 id, 85.0 wa`. Diagnosis awal?"
options:
  - text: "Terlalu banyak pengguna login"
    why: "Tidak ditunjukkan oleh data ini."
  - text: "Bottleneck di disk/I/O"
    correct: true
    why: "`wa` tinggi berarti CPU menganggur sambil menunggu I/O."
  - text: "CPU kurang kuat"
    why: "Kerja nyata hanya 5%."
  - text: "Memori bocor"
    why: "Belum terlihat dari baris ini; periksa `free`."
ref: "Halaman top: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman top, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [top(1) — Linux manual page](https://man7.org/linux/man-pages/man1/top.1.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
