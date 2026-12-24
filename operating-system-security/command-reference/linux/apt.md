---
command: "apt"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Manajemen paket"
description: "Mengelola paket pada Debian, Ubuntu, dan Kali: memasang, memperbarui, mencari, dan menghapus."
synopsis: "apt [OPSI] {update|install|upgrade|remove|purge|autoremove|search|show|list} [PAKET...]"
params: ["update", "upgrade", "full-upgrade", "install PAKET[=VERSI]", "remove", "purge", "autoremove", "list --upgradable", "-s", "--simulate", "-y", "--no-install-recommends"]
privilege: "Root (`sudo`) untuk mengubah sistem; pencarian dan informasi cukup pengguna biasa"
verified: tested
equivalents:
  cmd: "winget"
  powershell: "winget ; Get-Package"
spec:
  - { label: "Ubuntu Server: Package management", url: "https://documentation.ubuntu.com/server/how-to/software/package-management/" }
  - { label: "Debian: apt(8)", url: "https://manpages.debian.org/stable/apt/apt.8.en.html" }
---

# apt — Mengelola paket pada Debian, Ubuntu, dan Kali

Mengelola paket pada Debian, Ubuntu, dan Kali: memasang, memperbarui, mencari, dan menghapus.

| Identitas | Keterangan |
|---|---|
| Nama command | `apt` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Manajemen paket |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Antarmuka utama untuk pengguna interaktif. `apt` menyelesaikan dependency dan mengunduh dari repository.

## Cara kerja internal

`apt update` mengunduh *indeks* paket dan memverifikasi tanda tangan file `InRelease` dengan kunci di `/usr/share/keyrings` atau yang disebut `Signed-By`. Indeks memuat checksum SHA-256 setiap paket; paket yang diunduh dicocokkan dengannya. `apt` menghitung rencana dependency lalu menyerahkan pemasangan kepada `dpkg`. Untuk skrip gunakan `apt-get`, karena antarmuka `apt` dapat berubah antarversi.

## Sintaks

```text
apt [OPSI] {update|install|upgrade|remove|purge|autoremove|search|show|list} [PAKET...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `update` | Perbarui indeks paket, bukan paketnya. |
| `upgrade` | Pasang versi baru tanpa menghapus paket. |
| `full-upgrade` | Boleh menghapus paket demi menyelesaikan dependency. |
| `install PAKET[=VERSI]` | Pasang paket, bila perlu versi tertentu. |
| `remove`, `purge` | Hapus paket; `purge` juga menghapus konfigurasi sistem. |
| `autoremove` | Hapus dependency yang tidak lagi dibutuhkan. |
| `list --upgradable` | Daftar pembaruan yang tersedia. |
| `-s`, `--simulate` | Simulasi tanpa mengubah apa pun. |
| `-y` | Jawab "ya" otomatis. |
| `--no-install-recommends` | Lewati paket yang hanya direkomendasikan. |

**Argument:** nama paket.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ apt show tree 2>/dev/null | head -7
Package: tree
Version: 2.1.1-2ubuntu3.24.04.2
Priority: optional
Section: universe/utils
Origin: Ubuntu
Maintainer: Ubuntu Developers <ubuntu-devel-discuss@lists.ubuntu.com>
Original-Maintainer: Florian Ernst <florian@debian.org>
```

Metadata paket sebelum memasang: versi, pengelola, dan ukuran.

```console
$ sudo apt-get install -s sl | tail -4
Inst sl (5.02-1 Ubuntu:24.04/noble [amd64])
Conf libgpm2 (1.20.7-11 Ubuntu:24.04/noble [amd64])
Conf libncurses6 (6.4+20240113-1ubuntu2.2 Ubuntu:24.04/noble-updates, Ubuntu:24.04/noble-security [amd64])
Conf sl (5.02-1 Ubuntu:24.04/noble [amd64])
```

`-s` hanya menunjukkan rencana. `Inst` = akan dipasang, `Conf` = akan dikonfigurasi.

### Penggunaan lanjutan yang aman

```console
$ sudo apt-get install -y -qq sl >/dev/null 2>&1; dpkg -s sl | sed -n '1,2p'; sudo apt-get purge -y sl 2>/dev/null | tail -2
Package: sl
Status: install ok installed
Removing sl (5.02-1) ...
Processing triggers for man-db (2.12.0-4build2) ...
```

Siklus lengkap di laboratorium: pasang, verifikasi, hapus bersih.

```console
$ apt-get indextargets --format '$(SITE) $(RELEASE)' 2>/dev/null | sort -u | head -4
http://archive.ubuntu.com/ubuntu noble
http://archive.ubuntu.com/ubuntu noble-backports
http://archive.ubuntu.com/ubuntu noble-updates
http://security.ubuntu.com/ubuntu noble-security
```

Repository yang aktif, termasuk jalur `-security`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Hit` / `Get` / `Ign` / `Err` | Indeks tidak berubah / diunduh / diabaikan / gagal |
| `N upgraded, N newly installed, N to remove` | Ringkasan rencana; selalu baca bagian "to remove" |
| `After this operation, ...` | Perubahan ruang disk |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `100` terjadi error.
- **Hak akses:** Root (`sudo`) untuk mengubah sistem; pencarian dan informasi cukup pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Langsung `upgrade` tanpa `update` | Memakai indeks lama; pembaruan keamanan terlewat. |
| Memakai `-y` tanpa membaca rencana | Paket penting dapat ikut terhapus. Jalankan `-s` dulu. |
| Menambahkan repository acak dari internet | Pemilik repository dapat memasang kode sebagai root di sistem Anda. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Could not get lock /var/lib/dpkg/lock-frontend` | Proses apt lain berjalan, sering `unattended-upgrades`. Tunggu; jangan menghapus file kunci. |
| `NO_PUBKEY` / `not signed` | Kunci repository belum dipasang atau kedaluwarsa. Ambil dari dokumentasi resmi penyedia; jangan memakai `--allow-unauthenticated`. |
| `404 Not Found` | Indeks usang (`apt update`) atau rilis sudah tidak didukung. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Pembaruan dapat memulai ulang layanan. Uji di staging dan siapkan cadangan untuk server penting.
- **Relevansi keamanan:** Pembaruan keamanan adalah kontrol paling efektif terhadap kerentanan yang sudah diketahui. Aktifkan `unattended-upgrades` untuk jalur keamanan dan periksa `/var/run/reboot-required`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `winget` |
| Windows (PowerShell) | `winget`, `Get-Package` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan rencana pembaruan sistem tanpa menjalankannya, lalu hitung berapa yang berasal dari jalur keamanan.

<details><summary>Buka pembahasan latihan</summary>

`sudo apt update && apt-get upgrade -s | grep '^Inst' | grep -c security`. Baris `Inst` memuat asal repository di dalam kurung.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-apt
type: single
level: fundamental
question: "Apa yang dilakukan `apt update`?"
options:
  - text: "Memasang semua versi terbaru"
    why: "Itu `apt upgrade`."
  - text: "Memperbarui kernel saja"
    why: "Tidak ada paket yang dipasang."
  - text: "Menghapus cache paket"
    why: "Itu `apt clean`."
  - text: "Memperbarui daftar paket yang tersedia dan memverifikasi tanda tangannya"
    correct: true
    why: "Paket terpasang tidak berubah sampai `upgrade` dijalankan."
ref: "Halaman apt: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman apt, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Ubuntu Server: Package management](https://documentation.ubuntu.com/server/how-to/software/package-management/)
- [Debian: apt(8)](https://manpages.debian.org/stable/apt/apt.8.en.html)
- Materi terkait: [modul](../../linux/package-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
