---
command: "getfacl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan Access Control List sebuah file atau direktori."
synopsis: "getfacl [OPSI]... FILE..."
params: ["-R", "-d", "-p", "-c", "-n"]
privilege: "Pengguna biasa; cukup dapat menjangkau file"
verified: tested
equivalents:
  cmd: "icacls"
  powershell: "Get-Acl"
spec:
  - { label: "getfacl(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/getfacl.1.html" }
  - { label: "acl(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/acl.5.html" }
---

# getfacl — Menampilkan Access Control List sebuah file atau direktori

Menampilkan Access Control List sebuah file atau direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `getfacl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memperlihatkan izin tambahan per pengguna atau group yang tidak terlihat pada `rwx` biasa.

## Cara kerja internal

POSIX ACL disimpan sebagai *extended attribute* `system.posix_acl_access` (dan `..._default` pada direktori). Bila ada, kernel memakainya bersama bit mode, dan `ls -l` menandainya dengan `+`.

## Sintaks

```text
getfacl [OPSI]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-R` | Rekursif. |
| `-d` | Tampilkan ACL default saja. |
| `-p` | Pertahankan `/` di awal path. |
| `-c` | Tanpa komentar judul. |
| `-n` | ID numerik. |

**Argument:** satu atau beberapa file.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ getfacl catatan.txt
# file: catatan.txt
# owner: siswa
# group: siswa
user::rw-
group::r--
other::r--
```

Tanpa ACL tambahan: hanya tiga entri dasar yang setara dengan `rw-r--r--`.

```console
$ setfacl -m u:citra:rw catatan.txt; ls -l catatan.txt; getfacl -c catatan.txt
-rw-rw-r--+ 1 siswa siswa 260 Dec 20 08:00 catatan.txt
user::rw-
user:citra:rw-
group::r--
mask::rw-
other::r--
```

Tanda `+` muncul di `ls -l`, dan entri `user:citra` terlihat.

### Penggunaan lanjutan yang aman

```console
$ getfacl -R proyek > izin.acl; head -8 izin.acl
# file: proyek
# owner: siswa
# group: siswa
user::rwx
group::r-x
other::r-x

# file: proyek/.env.contoh
```

Cadangan permission sebelum perubahan besar; pulihkan dengan `setfacl --restore=izin.acl`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `user::rw-` | Izin pemilik |
| `user:citra:rw-` | Izin khusus untuk pengguna `citra` |
| `group::r--` | Izin group pemilik |
| `mask::rw-` | Batas atas untuk semua entri bernama dan group |
| `other::r--` | Pengguna lain |
| `#effective:` | Izin nyata setelah dibatasi mask |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa; cukup dapat menjangkau file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Hanya melihat `ls -l` saat audit | Tanda `+` berarti ada aturan tambahan; baca dengan `getfacl`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `command not found` | Pasang paket `acl`. |
| Izin tertulis `rw-` tetapi ditolak | Lihat `#effective`; mask membatasinya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** ACL adalah tempat umum terjadinya akses berlebih yang terlupakan. Cari file ber-ACL: `getfacl -R -s -p /srv`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `icacls` |
| Windows (PowerShell) | `Get-Acl` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bagaimana mengetahui file mana di `/srv` yang memiliki ACL tambahan?

<details><summary>Buka pembahasan latihan</summary>

`getfacl -R -s -p /srv 2>/dev/null | grep '^# file'`. `-s` melewati file yang hanya memiliki entri dasar.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-getfacl
type: single
level: fundamental
question: "`ls -l` menampilkan `-rw-rw-r--+`. Apa arti `+`?"
options:
  - text: "File dapat ditambah tetapi tidak ditimpa"
    why: "Itu atribut append-only (`lsattr`)."
  - text: "File adalah symbolic link"
    why: "Symbolic link diawali `l`."
  - text: "File memiliki ACL tambahan"
    correct: true
    why: "Rinciannya dibaca dengan `getfacl`."
  - text: "File sedang dibuka proses lain"
    why: "Itu diperiksa dengan `lsof`."
ref: "Halaman getfacl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman getfacl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [getfacl(1) — Linux manual page](https://man7.org/linux/man-pages/man1/getfacl.1.html)
- [acl(5) — Linux manual page](https://man7.org/linux/man-pages/man5/acl.5.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
