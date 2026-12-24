---
command: "tracepath"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menelusuri jalur dan menemukan MTU tanpa hak khusus."
synopsis: "tracepath [-4|-6] [-n] [-b] [-l PANJANG] [-m LOMPATAN] TUJUAN"
params: ["-n", "-b", "-m N", "-l N"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Test-NetConnection -TraceRoute"
spec:
  - { label: "tracepath(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/tracepath.8.html" }
---

# tracepath — Menelusuri jalur dan menemukan MTU tanpa hak khusus

Menelusuri jalur dan menemukan MTU tanpa hak khusus.

| Identitas | Keterangan |
|---|---|
| Nama command | `tracepath` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mendeteksi masalah MTU, misalnya pada VPN: koneksi terbentuk tetapi transfer besar macet.

## Cara kerja internal

Mengirim UDP dengan bit *Don't Fragment*. Router yang tidak sanggup meneruskan membalas ICMP *Fragmentation Needed* berisi MTU yang didukung, dan `tracepath` menyesuaikan ukurannya.

## Sintaks

```text
tracepath [-4|-6] [-n] [-b] [-l PANJANG] [-m LOMPATAN] TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n` | Alamat numerik. |
| `-b` | Nama dan alamat. |
| `-m N` | Lompatan maksimum. |
| `-l N` | Ukuran paket awal. |

**Argument:** tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ tracepath -n 172.30.0.1
 1?: [LOCALHOST]                      pmtu 1500
 1:  172.30.0.1                                            0.183ms reached
     Resume: pmtu 1500 hops 1 back 1
```

MTU 1500 adalah nilai umum Ethernet.

## Membaca output

| Bagian output | Arti |
|---|---|
| `pmtu 1500` | MTU jalur saat itu |
| `reached` | Tujuan tercapai |
| `Resume: pmtu N hops N back N` | Ringkasan |
| `no reply` | Tidak ada jawaban |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengharapkan pilihan protokol TCP/ICMP | Tidak ada; gunakan `traceroute`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `pmtu` turun di tengah jalur | Ada tunnel/VPN. Samakan MTU antarmuka atau aktifkan penyesuaian MSS. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Memblokir ICMP *Fragmentation Needed* di firewall adalah penyebab umum koneksi macet sebagian.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Test-NetConnection -TraceRoute` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

SSH dapat login tetapi `ls` di direktori besar membuat sesi macet. Apa yang diperiksa?

<details><summary>Buka pembahasan latihan</summary>

MTU jalur. Paket kecil lolos, paket besar dibuang diam-diam. Jalankan `tracepath -n SERVER` dan perhatikan perubahan `pmtu`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-tracepath
type: single
level: fundamental
question: "Informasi apa yang diberikan `tracepath` tetapi tidak ditampilkan `traceroute` secara bawaan?"
options:
  - text: "MTU sepanjang jalur"
    correct: true
    why: "Ditampilkan sebagai `pmtu`."
  - text: "Alamat router"
    why: "Keduanya menampilkan."
  - text: "Port yang terbuka"
    why: "Tidak satu pun memindai port."
  - text: "Lokasi geografis"
    why: "Tidak tersedia pada keduanya."
ref: "Halaman tracepath: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tracepath, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [tracepath(8) — Linux manual page](https://man7.org/linux/man-pages/man8/tracepath.8.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
