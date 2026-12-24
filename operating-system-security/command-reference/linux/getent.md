---
command: "getent"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Mengambil entri dari basis data sistem seperti akun, group, dan host."
synopsis: "getent [OPSI]... BASISDATA [KUNCI...]"
params: []
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "net user"
  powershell: "Get-LocalUser ; Resolve-DnsName"
spec:
  - { label: "getent(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/getent.1.html" }
  - { label: "nsswitch.conf(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/nsswitch.conf.5.html" }
---

# getent — Mengambil entri dari basis data sistem seperti akun, group, dan host

Mengambil entri dari basis data sistem seperti akun, group, dan host.

| Identitas | Keterangan |
|---|---|
| Nama command | `getent` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Cara yang benar untuk mencari akun atau nama host, karena melihat semua sumber yang dikonfigurasi, bukan hanya file lokal.

## Cara kerja internal

`getent` memakai *Name Service Switch* (NSS). Urutan sumber setiap basis data ada di `/etc/nsswitch.conf`: file lokal, LDAP/SSSD, DNS, dan lainnya. Aplikasi biasa memakai mekanisme yang sama.

## Sintaks

```text
getent [OPSI]... BASISDATA [KUNCI...]
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** `BASISDATA`: `passwd`, `group`, `shadow`, `hosts`, `ahosts`, `services`; lalu kunci opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ getent passwd siswa
siswa:x:1001:1001::/home/siswa:/bin/bash
```

Tujuh kolom dipisah titik dua.

```console
$ getent group proyek
proyek:x:2000:siswa,budi
```

Nama, password (`x`), GID, anggota.

### Penggunaan lanjutan yang aman

```console
$ getent hosts localhost; getent services ssh https
::1             localhost ip6-localhost ip6-loopback
ssh                   22/tcp
https                 443/tcp
```

Resolusi nama seperti yang dilihat aplikasi, dan pemetaan nama layanan ke port.

```console
$ getent passwd | awk -F: '$3>=1000 && $3<65534 {print $1}'
ubuntu
siswa
budi
citra
```

Daftar akun manusia berdasarkan rentang UID.

## Membaca output

| Bagian output | Arti |
|---|---|
| `siswa:x:1001:1001::/home/siswa:/bin/bash` | nama : penanda password : UID : GID : keterangan : home : shell |
| `x` di kolom kedua | Hash password disimpan di `/etc/shadow` |

## Exit code dan hak akses

- **Exit code:** `0` ditemukan; `1` basis data tidak dikenal; `2` kunci tidak ditemukan; `3` basis data tidak mendukung penelusuran seluruh isi.
- **Hak akses:** Pengguna biasa. `getent shadow` hanya untuk root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `grep nama /etc/passwd` untuk memeriksa akun | Akun domain terlewat dan `grep` dapat cocok sebagian. Gunakan `getent passwd nama`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Nama host berbeda dari hasil `dig` | `dig` langsung ke DNS, `getent hosts` mengikuti `/etc/hosts` dan NSS seperti aplikasi. |
| Akun LDAP tidak muncul saat daftar penuh | Enumerasi memang sering dimatikan; cari dengan nama. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Audit akun harus memakai `getent` agar akun dari direktori pusat ikut terperiksa. Cari lebih dari satu akun ber-UID 0: `getent passwd | awk -F: '$3==0'`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `net user` |
| Windows (PowerShell) | `Get-LocalUser`, `Resolve-DnsName` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan akun yang memiliki shell login sungguhan (bukan `nologin` atau `false`).

<details><summary>Buka pembahasan latihan</summary>

`getent passwd | awk -F: '$7 !~ /(nologin|false)$/ {print $1, $7}'`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-getent
type: single
level: fundamental
question: "Aplikasi gagal menghubungi `db-01`, padahal `dig db-01` benar. Mengapa `getent hosts db-01` lebih relevan?"
options:
  - text: "Karena `dig` hanya untuk domain publik"
    why: "`dig` bekerja untuk zona apa pun yang dilayani server DNS."
  - text: "Karena mengikuti urutan NSS yang juga dipakai aplikasi, termasuk `/etc/hosts`"
    correct: true
    why: "Entri lama di `/etc/hosts` dapat mengalahkan DNS."
  - text: "Karena `getent` lebih cepat"
    why: "Kecepatan tidak menentukan ketepatan."
  - text: "Karena `getent` menghapus cache DNS"
    why: "Tidak menghapus apa pun."
ref: "Halaman getent: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman getent, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [getent(1) — Linux manual page](https://man7.org/linux/man-pages/man1/getent.1.html)
- [nsswitch.conf(5) — Linux manual page](https://man7.org/linux/man-pages/man5/nsswitch.conf.5.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
