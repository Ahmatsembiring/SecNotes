---
command: "hostname"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menampilkan atau mengubah sementara nama host."
synopsis: "hostname [OPSI] [NAMA]"
params: ["-f", "-I", "-s", "-d"]
privilege: "Pengguna biasa untuk melihat; root untuk mengubah"
verified: tested
equivalents:
  cmd: "hostname"
  powershell: "$env:COMPUTERNAME ; hostname"
spec:
  - { label: "hostname(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/hostname.1.html" }
---

# hostname — Menampilkan atau mengubah sementara nama host

Menampilkan atau mengubah sementara nama host.

| Identitas | Keterangan |
|---|---|
| Nama command | `hostname` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memastikan Anda berada di server yang benar sebelum menjalankan command berisiko.

## Cara kerja internal

Membaca nama dari kernel (`uname -n`). Opsi `-f` dan `-I` bergantung pada resolusi nama dan daftar antarmuka. Mengubah nama dengan command ini tidak permanen; gunakan `hostnamectl`.

## Sintaks

```text
hostname [OPSI] [NAMA]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-f` | Nama lengkap (FQDN). |
| `-I` | Semua alamat IP host kecuali loopback. |
| `-s` | Nama pendek. |
| `-d` | Nama domain DNS. |

**Argument:** nama baru (root, sementara).

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ hostname; hostname -I
lab01
172.30.0.10
```

Nama host dan alamatnya.

## Membaca output

Satu baris nama, atau daftar alamat dipisah spasi.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal, misalnya FQDN tidak dapat ditentukan.
- **Hak akses:** Pengguna biasa untuk melihat; root untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengubah nama dengan `hostname NAMA` | Hilang setelah reboot; gunakan `sudo hostnamectl set-hostname`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `sudo: unable to resolve host` | Nama host tidak ada di `/etc/hosts`; tambahkan baris `127.0.1.1 nama`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Nama yang berubah dapat membingungkan pemantauan dan sertifikat.
- **Relevansi keamanan:** Nama host yang konsisten memudahkan korelasi log. Hindari nama yang membocorkan fungsi sensitif ke pihak luar.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `hostname` |
| Windows (PowerShell) | `$env:COMPUTERNAME`, `hostname` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan `pengguna@host` untuk catatan audit.

<details><summary>Buka pembahasan latihan</summary>

`echo "$(id -un)@$(hostname)"`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-hostname
type: single
level: fundamental
question: "Mengapa memeriksa `hostname` sebelum `rm` atau `systemctl stop` adalah kebiasaan baik?"
options:
  - text: "Agar log tercatat"
    why: "Log tetap tercatat."
  - text: "Mencegah tindakan dijalankan di server yang salah"
    correct: true
    why: "Kesalahan umum saat membuka banyak sesi SSH."
  - text: "Agar command berjalan lebih cepat"
    why: "Tidak berpengaruh."
  - text: "Karena `rm` membutuhkan nama host"
    why: "Tidak."
ref: "Halaman hostname: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman hostname, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [hostname(1) — Linux manual page](https://man7.org/linux/man-pages/man1/hostname.1.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
