---
command: "htop"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Pemantau proses interaktif dengan tampilan berwarna, pohon proses, dan pencarian."
synopsis: "htop [OPSI]"
params: ["-u PENGGUNA", "-p PID", "-t", "-d N", "--readonly"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "—"
spec:
  - { label: "htop(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/htop.1.html" }
  - { label: "htop", url: "https://htop.dev/" }
---

# htop — Pemantau proses interaktif dengan tampilan berwarna, pohon proses, dan pencarian

Pemantau proses interaktif dengan tampilan berwarna, pohon proses, dan pencarian.

| Identitas | Keterangan |
|---|---|
| Nama command | `htop` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Alternatif `top` yang lebih mudah dinavigasi, terutama untuk pencarian dan penyaringan.

## Cara kerja internal

Sumber datanya sama, yaitu `/proc`. Bedanya pada antarmuka: setiap inti CPU punya batang, daftar dapat digulir, dan sinyal dikirim lewat menu.

## Sintaks

```text
htop [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-u PENGGUNA` | Proses milik pengguna tertentu. |
| `-p PID` | PID tertentu. |
| `-t` | Tampilan pohon. |
| `-d N` | Jeda dalam persepuluh detik. |
| `--readonly` | Matikan fungsi yang mengubah sistem. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ htop --version
htop 3.3.0
```

`htop` bersifat interaktif sehingga layarnya tidak direkam di sini.

```console
$ htop --readonly
(tombol utama di dalam htop, dari halaman manual)
F3 atau /   cari nama          F4 atau \   saring daftar
F5 atau t   tampilan pohon     F6 atau >   pilih kolom urutan
F9 atau k   kirim sinyal       H           sembunyikan thread pengguna
u           pilih pengguna     q           keluar
```

`--readonly` cocok saat hanya ingin mengamati server produksi.

## Membaca output

| Bagian output | Arti |
|---|---|
| Batang CPU hijau / merah / biru | Proses pengguna / kernel / prioritas rendah |
| Batang `Mem` | Hijau dipakai program; sisanya buffer dan cache |
| `VIRT`, `RES`, `SHR` | Memori virtual, fisik, dan yang dapat dibagi |

## Exit code dan hak akses

- **Exit code:** `0` saat keluar normal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira satu aplikasi berjalan puluhan kali | Baris tambahan adalah thread; tekan `H`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `command not found` | Pasang paket `htop`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** F9 mengirim sinyal ke proses terpilih. Gunakan `--readonly` bila ragu.
- **Relevansi keamanan:** Tampilan pohon memudahkan menemukan induk yang janggal, misalnya shell yang dijalankan oleh proses web server.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | — |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Dalam `htop`, tampilkan hanya proses layanan latihan beserta anaknya.

<details><summary>Buka pembahasan latihan</summary>

Tekan `F5` untuk pohon, lalu `F4` dan ketik `latihan-web`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-htop
type: single
level: fundamental
question: "Opsi apa yang aman dipakai saat mengamati server produksi?"
options:
  - text: "`-u root`"
    why: "Hanya menyaring; F9 tetap berfungsi."
  - text: "`--readonly`"
    correct: true
    why: "Menonaktifkan pengiriman sinyal dan perubahan prioritas."
  - text: "`-t`"
    why: "Hanya mengubah tampilan menjadi pohon."
  - text: "`-d 1`"
    why: "Mempercepat pembaruan dan menambah beban."
ref: "Halaman htop: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman htop, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [htop(1) — Linux manual page](https://man7.org/linux/man-pages/man1/htop.1.html)
- [htop](https://htop.dev/)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
