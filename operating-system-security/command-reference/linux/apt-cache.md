---
command: "apt-cache"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Menanyakan metadata paket dari indeks APT lokal."
synopsis: "apt-cache [OPSI] {policy|search|show|depends|rdepends|madison} [PAKET...]"
params: ["policy", "search", "depends", "rdepends", "madison"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "winget show"
  powershell: "Find-Package"
spec:
  - { label: "Debian: apt-cache(8)", url: "https://manpages.debian.org/stable/apt/apt-cache.8.en.html" }
---

# apt-cache — Menanyakan metadata paket dari indeks APT lokal

Menanyakan metadata paket dari indeks APT lokal.

| Identitas | Keterangan |
|---|---|
| Nama command | `apt-cache` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui versi yang tersedia, asalnya, dan dependency tanpa mengubah sistem.

## Cara kerja internal

Membaca cache biner di `/var/cache/apt` yang disusun dari indeks unduhan `apt update`. Tidak ada akses jaringan.

## Sintaks

```text
apt-cache [OPSI] {policy|search|show|depends|rdepends|madison} [PAKET...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `policy` | Versi terpasang, kandidat, dan prioritas repository. |
| `search` | Cari nama dan deskripsi. |
| `depends` | Dependency sebuah paket. |
| `rdepends` | Paket yang bergantung padanya. |
| `madison` | Tabel ringkas versi yang tersedia. |

**Argument:** nama paket atau kata kunci.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ apt-cache policy nginx
nginx:
  Installed: 1.24.0-2ubuntu7.23
  Candidate: 1.24.0-2ubuntu7.23
  Version table:
 *** 1.24.0-2ubuntu7.23 500
        500 http://archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages
        500 http://security.ubuntu.com/ubuntu noble-security/main amd64 Packages
        100 /var/lib/dpkg/status
     1.24.0-2ubuntu7 500
        500 http://archive.ubuntu.com/ubuntu noble/main amd64 Packages
```

Memastikan versi mana yang akan dipasang dan dari mana.

### Penggunaan lanjutan yang aman

```console
$ apt-cache rdepends --installed libssl3t64 | head -6
libssl3t64
Reverse Depends:
  systemd-resolved
  systemd
  libsystemd-shared
  wget
```

Siapa yang terdampak bila pustaka ini diperbarui.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Installed` / `Candidate` | Versi terpasang / versi yang akan dipilih |
| `***` | Menandai versi terpasang |
| `500`, `100` | Prioritas: 500 repository biasa, 100 sudah terpasang |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `100` error.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira hasilnya selalu terkini | Bergantung pada `apt update` terakhir. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Unable to locate package` | Jalankan `sudo apt update`; periksa ejaan dan komponen `universe`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** `policy` membuktikan apakah sebuah paket berasal dari repository resmi atau pihak ketiga.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `winget show` |
| Windows (PowerShell) | `Find-Package` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tentukan apakah pembaruan `openssl` tersedia tanpa memasangnya.

<details><summary>Buka pembahasan latihan</summary>

`apt-cache policy openssl`, lalu bandingkan `Installed` dan `Candidate`. Berbeda berarti ada pembaruan.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-apt-cache
type: single
level: fundamental
question: "Pada `apt-cache policy`, `Installed: (none)` dan ada `Candidate` berarti?"
options:
  - text: "Repository tidak dipercaya"
    why: "Kepercayaan diperiksa saat `apt update`."
  - text: "Paket sudah dihapus permanen"
    why: "Tidak ada informasi seperti itu di sini."
  - text: "Paket belum terpasang tetapi tersedia di repository"
    correct: true
    why: "Kandidat adalah versi yang akan dipasang."
  - text: "Paket rusak"
    why: "Status rusak dilihat dengan `dpkg -C`."
ref: "Halaman apt-cache: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman apt-cache, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Debian: apt-cache(8)](https://manpages.debian.org/stable/apt/apt-cache.8.en.html)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
