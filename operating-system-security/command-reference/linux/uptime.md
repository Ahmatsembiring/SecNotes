---
command: "uptime"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menampilkan lama sistem menyala dan load average."
synopsis: "uptime [OPSI]"
params: ["-p", "-s"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "net statistics workstation"
  powershell: "Get-Uptime ; (Get-CimInstance Win32_OperatingSystem).LastBootUpTime"
spec:
  - { label: "uptime(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/uptime.1.html" }
---

# uptime — Menampilkan lama sistem menyala dan load average

Menampilkan lama sistem menyala dan load average.

| Identitas | Keterangan |
|---|---|
| Nama command | `uptime` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pemeriksaan pertama saat server terasa lambat, sekaligus mengetahui apakah server baru saja reboot.

## Cara kerja internal

Membaca `/proc/uptime` dan `/proc/loadavg`. Load average adalah rata-rata eksponensial jumlah proses yang *running/runnable* ditambah yang menunggu I/O tak terputus (`D`), untuk 1, 5, dan 15 menit.

## Sintaks

```text
uptime [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-p` | Bentuk ringkas yang mudah dibaca. |
| `-s` | Waktu mulai sistem. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ uptime; uptime -p; nproc
 03:56:28 up 19 min,  2 users,  load average: 0.13, 0.10, 0.17
up 19 minutes
12
```

`nproc` memberi konteks: jumlah CPU yang tersedia.

## Membaca output

| Bagian output | Arti |
|---|---|
| `up ...` | Lama menyala |
| `N users` | Jumlah sesi login |
| Tiga angka terakhir | Load 1, 5, dan 15 menit |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menilai load tanpa jumlah CPU | Bagi load dengan `nproc`; di atas 1 berarti ada antrean. |
| Hanya membaca satu angka | Bandingkan ketiganya: 1 menit > 15 menit berarti beban naik. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Uptime lebih pendek dari dugaan | Server reboot; periksa `last reboot` dan `journalctl -b -1 -e`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Uptime sangat panjang sering berarti pembaruan kernel belum aktif. Reboot yang tidak terjadwal perlu dijelaskan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `net statistics workstation` |
| Windows (PowerShell) | `Get-Uptime`, (Get-CimInstance Win32_OperatingSystem).LastBootUpTime |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Load `12.4, 6.1, 2.0` pada server 4 inti. Apa kesimpulannya?

<details><summary>Buka pembahasan latihan</summary>

Beban sedang naik tajam: 1 menit terakhir sekitar tiga kali kapasitas CPU, sedangkan 15 menit lalu masih longgar. Lanjutkan dengan `top` untuk membedakan CPU dan I/O.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-uptime
type: single
level: fundamental
question: "Load average `8.0` pada mesin 16 inti berarti?"
options:
  - text: "Sekitar setengah kapasitas CPU terpakai"
    correct: true
    why: "8 dibagi 16 adalah 0,5 per inti."
  - text: "Sistem kelebihan beban delapan kali"
    why: "Hanya benar pada mesin satu inti."
  - text: "CPU terpakai 8%"
    why: "Load bukan persentase."
  - text: "Ada 8 pengguna login"
    why: "Jumlah pengguna ditampilkan terpisah."
ref: "Halaman uptime: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman uptime, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [uptime(1) — Linux manual page](https://man7.org/linux/man-pages/man1/uptime.1.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
