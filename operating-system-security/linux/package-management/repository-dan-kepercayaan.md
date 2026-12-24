---
description: "Bagaimana sistem memastikan paket asli, utuh, dan lengkap dependency-nya."
moduleId: M07
---

# Dari repository sampai terpasang

## Dua lapis alat

| Lapis | Debian/Ubuntu | Fedora/RHEL | Arch | Tugas |
|---|---|---|---|---|
| Atas | `apt` | `dnf` | `pacman` | Repository, dependency, unduhan |
| Bawah | `dpkg` | `rpm` | `pacman` | Membongkar dan mencatat paket lokal |

## Rantai kepercayaan

```mermaid
flowchart LR
  K["Kunci publik di /usr/share/keyrings"] -->|"memeriksa tanda tangan"| R["InRelease"]
  R -->|"berisi SHA-256"| P["Packages (indeks)"]
  P -->|"berisi SHA-256"| D["file .deb"]
```

APT menandatangani **indeks repository**; setiap paket diperiksa melalui checksum di indeks itu. RPM menandatangani **setiap paket**. Karena itu unduhan lewat HTTP pun tetap terdeteksi bila diubah, selama kunci publiknya benar.

Titik lemahnya adalah **penambahan repository dan kunci**. Pemilik repository dapat menjalankan kode sebagai root di sistem Anda melalui skrip pemasangan. Batasi kunci hanya untuk satu repository:

```text
Types: deb
URIs: https://repo.contoh.example/ubuntu
Suites: noble
Components: main
Signed-By: /usr/share/keyrings/contoh.gpg
```

## Padanan antar-distribusi

| Tugas | apt | dnf | pacman |
|---|---|---|---|
| Segarkan indeks | `apt update` | otomatis / `--refresh` | `-Sy` (bersama `u`) |
| Perbarui semua | `apt upgrade` | `dnf upgrade` | `-Syu` |
| Pasang | `apt install X` | `dnf install X` | `-S X` |
| Versi tersedia | `apt-cache policy X` | `dnf info X` | `-Si X` |
| Pemilik file | `dpkg -S PATH` | `rpm -qf PATH` | `-Qo PATH` |
| Verifikasi | `dpkg -V X` | `rpm -V X` | `-Qkk X` |
| Hapus + konfigurasi | `apt purge X` | `dnf remove X` | `-Rns X` |
| Bersihkan sisa | `apt autoremove` | `dnf autoremove` | `-Qdtq \| pacman -Rns -` |

Snap dan Flatpak membawa pustaka sendiri dan berjalan dalam sandbox. Keduanya cocok untuk aplikasi desktop, tetapi pembaruannya terpisah dari `apt`/`dnf`, sehingga harus ikut diinventaris.

## Alur latihan yang aman

```bash
sudo apt update
apt-cache policy tree          # periksa versi dan asal
sudo apt install -s tree       # simulasi
sudo apt install tree
dpkg -L tree | head            # apa yang terpasang
sudo apt purge tree && sudo apt autoremove -s
```

## Pembaruan keamanan

Distribusi stabil melakukan **backport**: perbaikan ditambahkan ke versi lama. `nginx 1.24.0-2ubuntu7.23` dapat sudah aman walau nomor hulunya terlihat tua. Jangan menilai kerentanan dari nomor versi saja; cocokkan dengan buletin distribusi (USN, DSA, RHSA).

Urutan pembaruan server penting:

1. Baca apa yang berubah: `apt list --upgradable`.
2. Terapkan di staging dan jalankan uji fungsi.
3. Pastikan backup atau snapshot dapat dipulihkan.
4. Terapkan pada jendela pemeliharaan.
5. Mulai ulang layanan yang masih memakai pustaka lama (`needrestart`), reboot bila ada `/var/run/reboot-required`.
6. Verifikasi layanan dan catat.

## Troubleshooting

| Pesan | Penyebab | Langkah |
|---|---|---|
| `Could not get lock` | Proses lain berjalan | Tunggu `unattended-upgrades`; jangan hapus file kunci |
| `Unmet dependencies` | Paket campuran atau pemasangan terputus | `sudo apt --fix-broken install` dan baca rencananya |
| `NO_PUBKEY` | Kunci repository belum ada | Ambil dari dokumentasi penyedia, cocokkan fingerprint |
| `Release file is not valid yet` | Jam sistem salah | `timedatectl` |

## Referensi

- [Debian: SecureApt](https://wiki.debian.org/SecureApt)
- [Ubuntu Security Notices](https://ubuntu.com/security/notices)
- [ArchWiki: Pacman/Rosetta](https://wiki.archlinux.org/title/Pacman/Rosetta)
