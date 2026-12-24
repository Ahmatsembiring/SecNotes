---
command: "ssh-keygen"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Membuat, memeriksa, dan mengelola kunci SSH."
synopsis: "ssh-keygen [-t TIPE] [-f FILE] [-C KOMENTAR] | -l -f FILE | -R HOST"
params: ["-t ed25519", "-b 4096", "-f FILE", "-C TEKS", "-l -f FILE", "-p -f FILE", "-R HOST", "-y -f FILE"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "ssh-keygen"
  powershell: "ssh-keygen"
spec:
  - { label: "ssh-keygen(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/ssh-keygen.1.html" }
---

# ssh-keygen — Membuat, memeriksa, dan mengelola kunci SSH

Membuat, memeriksa, dan mengelola kunci SSH.

| Identitas | Keterangan |
|---|---|
| Nama command | `ssh-keygen` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membuat pasangan kunci untuk autentikasi tanpa password dan memeriksa fingerprint.

## Cara kerja internal

Menghasilkan kunci privat dan publik yang berpasangan. Passphrase mengenkripsi file kunci privat dengan fungsi turunan `bcrypt`, sehingga file yang tercuri tidak langsung dapat dipakai.

## Sintaks

```text
ssh-keygen [-t TIPE] [-f FILE] [-C KOMENTAR] | -l -f FILE | -R HOST
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-t ed25519` | Jenis kunci; Ed25519 dianjurkan dan menjadi bawaan sejak OpenSSH 9.5. |
| `-b 4096` | Ukuran, khusus RSA. |
| `-f FILE` | Lokasi file. |
| `-C TEKS` | Komentar pengenal. |
| `-l -f FILE` | Tampilkan fingerprint. |
| `-p -f FILE` | Ganti passphrase. |
| `-R HOST` | Hapus host dari `known_hosts`. |
| `-y -f FILE` | Turunkan kunci publik dari kunci privat. |

**Argument:** sesuai mode.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ssh-keygen -q -t ed25519 -N 'frasa-latihan' -C 'latihan@lab' -f ./kunci; ls -l kunci kunci.pub | cut -c1-32
-rw------- 1 siswa siswa 444 Dec
-rw-r--r-- 1 siswa siswa  93 Dec
```

Kunci privat otomatis bermode 600. `-N` dipakai agar contoh tidak interaktif; jangan menulis passphrase asli di command line.

### Penggunaan lanjutan yang aman

```console
$ ssh-keygen -q -t ed25519 -N '' -C 'contoh' -f ./k2; ssh-keygen -l -f k2.pub | awk '{print $1, $3, $4}'
256 contoh (ED25519)
```

Ukuran, komentar, dan jenis. Kolom kedua yang tidak ditampilkan adalah fingerprint SHA256.

## Membaca output

| Bagian output | Arti |
|---|---|
| `256 SHA256:... komentar (ED25519)` | Ukuran bit, fingerprint, komentar, jenis |
| Dua file | `kunci` (rahasia) dan `kunci.pub` (boleh dibagikan) |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membagikan file tanpa `.pub` | Itu kunci privat. Ganti segera bila terlanjur. |
| Menimpa kunci lama | Jawab `n` ketika ditanya *Overwrite*; pakai `-f` dengan nama lain. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `UNPROTECTED PRIVATE KEY FILE` | `chmod 600` pada kunci privat. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Menimpa kunci membuat akses ke server yang memakainya hilang.
- **Relevansi keamanan:** Selalu gunakan passphrase bersama `ssh-agent`. Satu kunci per orang per perangkat memudahkan pencabutan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `ssh-keygen` |
| Windows (PowerShell) | `ssh-keygen` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Periksa fingerprint host key server dari konsolnya untuk dicocokkan pengguna baru.

<details><summary>Buka pembahasan latihan</summary>

`ssh-keygen -l -f /etc/ssh/ssh_host_ed25519_key.pub`. File publik ini dapat dibaca semua pengguna.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ssh-keygen
type: single
level: fundamental
question: "File mana yang disalin ke `authorized_keys` di server?"
options:
  - text: "`known_hosts`"
    why: "Berisi host key server."
  - text: "Fingerprint"
    why: "Hanya ringkasan untuk pencocokan."
  - text: "Isi `kunci.pub`"
    correct: true
    why: "Kunci publik aman dibagikan."
  - text: "Isi `kunci`"
    why: "Kunci privat tidak boleh meninggalkan perangkat Anda."
ref: "Halaman ssh-keygen: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ssh-keygen, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ssh-keygen(1) — Linux manual page](https://man7.org/linux/man-pages/man1/ssh-keygen.1.html)
- Materi terkait: [modul](../../linux-server/ssh/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
