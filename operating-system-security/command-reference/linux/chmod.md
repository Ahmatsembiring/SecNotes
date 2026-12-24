---
command: "chmod"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Mengubah permission file atau direktori."
synopsis: "chmod [OPSI]... MODE[,MODE]... FILE..."
params: ["-R", "-v", "-c", "--reference=FILE"]
privilege: "Hanya pemilik file atau root"
verified: tested
equivalents:
  cmd: "icacls ; attrib"
  powershell: "Set-Acl"
spec:
  - { label: "chmod(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/chmod.1.html" }
  - { label: "GNU Coreutils: chmod", url: "https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html" }
  - { label: "path_resolution(7) — Linux manual page", url: "https://man7.org/linux/man-pages/man7/path_resolution.7.html" }
---

# chmod — Mengubah permission file atau direktori

Mengubah permission file atau direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `chmod` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menentukan apa yang boleh dilakukan pemilik, group, dan pengguna lain.

## Cara kerja internal

System call `fchmodat` menulis 12 bit mode ke inode: tiga bit khusus (SUID 4, SGID 2, sticky 1) dan sembilan bit `rwx`. Kernel memeriksa akses berurutan: bila Anda pemilik, hanya bit pemilik yang berlaku; bila anggota group, hanya bit group; selain itu bit lain. Root melewati pemeriksaan `r` dan `w`.

## Sintaks

```text
chmod [OPSI]... MODE[,MODE]... FILE...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-R` | Rekursif. |
| `-v` | Laporkan semua file. |
| `-c` | Laporkan hanya yang berubah. |
| `--reference=FILE` | Tiru mode file lain. |

**Argument:** `MODE` oktal (`640`) atau simbolik (`u+x`, `go-w`, `a=r`); lalu file. `X` besar hanya menambah `x` pada direktori atau file yang sudah punya `x`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ chmod -v 640 catatan.txt
mode of 'catatan.txt' changed from 0644 (rw-r--r--) to 0640 (rw-r-----)
```

6 = rw- untuk pemilik, 4 = r-- untuk group, 0 = --- untuk lainnya.

```console
$ chmod -v u+x proyek/src/sapa.sh; ./proyek/src/sapa.sh Siswa
mode of 'proyek/src/sapa.sh' changed from 0644 (rw-r--r--) to 0744 (rwxr--r--)
Halo, Siswa
```

Simbolik: menambah `x` untuk pemilik tanpa menyentuh bit lain.

### Penggunaan lanjutan yang aman

```console
$ chmod -R u=rwX,g=rX,o= proyek; stat -c '%a %n' proyek proyek/src proyek/src/*
750 proyek
750 proyek/src
640 proyek/src/config.ini
750 proyek/src/sapa.sh
```

`X` memberi `x` pada direktori saja (dan file yang sudah dapat dieksekusi), sehingga file data tidak ikut menjadi program.

```console
$ mkdir bersama; chgrp proyek bersama; chmod 2770 bersama; touch bersama/a; ls -ld bersama bersama/a
drwxrws--- 2 siswa proyek 4096 Dec 24 03:53 bersama
-rw-r--r-- 1 siswa proyek    0 Dec 24 03:53 bersama/a
```

SGID (`2`) pada direktori membuat file baru mewarisi group `proyek`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `mode of 'x' changed from 0644 (rw-r--r--) to 0640 (rw-r-----)` | Mode lama dan baru dalam oktal dan simbolik |
| `retained as` | Tidak ada perubahan |
| `s` / `t` pada `ls -l` | SUID/SGID aktif / sticky bit aktif |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila ada yang gagal.
- **Hak akses:** Hanya pemilik file atau root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `chmod -R 777` untuk "memperbaiki" aplikasi | Semua akun dapat mengubah kode dan data. Cari tahu proses berjalan sebagai siapa, lalu atur pemilik dan group. |
| `chmod -R 644` pada pohon direktori | Direktori kehilangan `x` sehingga tidak dapat dimasuki. Gunakan `u=rwX,go=rX`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Operation not permitted` | Anda bukan pemilik; periksa `ls -l` dan `whoami`. |
| Mode benar tetapi akses tetap ditolak | Periksa `x` di semua direktori induk (`namei -l path`), ACL (`getfacl`), lalu SELinux/AppArmor. |
| Mode tidak berubah pada `/mnt/c` di WSL | Drive Windows memerlukan opsi mount `metadata`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `-R` pada path yang salah (misalnya `/etc`) dapat merusak sistem dan sulit dikembalikan. Simpan keadaan awal: `getfacl -R dir > izin.acl`.
- **Relevansi keamanan:** Terapkan hak sekecil mungkin: kunci privat `600`, konfigurasi berisi rahasia `640` dengan group layanan, direktori web `755` milik akun deploy. Tinjau program SUID secara berkala: `find / -xdev -perm -4000 -type f`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `icacls`, `attrib` |
| Windows (PowerShell) | `Set-Acl` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Atur `proyek/.env.contoh` agar pemilik membaca-menulis, group `proyek` hanya membaca, dan lainnya tidak punya akses.

<details><summary>Buka pembahasan latihan</summary>

`chgrp proyek proyek/.env.contoh && chmod 640 proyek/.env.contoh`. Verifikasi: `stat -c '%a %U:%G' proyek/.env.contoh` → `640 siswa:proyek`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-chmod
type: single
level: fundamental
question: "File bermode `-r--rw----` dimiliki `ana` (anggota group pemilik file). Dapatkah `ana` menulis ke file itu?"
options:
  - text: "Tidak, karena tidak ada `x`"
    why: "`x` tidak terkait dengan menulis file."
  - text: "Tidak, karena hanya bit pemilik yang diperiksa untuk pemilik"
    correct: true
    why: "Kernel berhenti pada kategori pertama yang cocok: pemilik `r--`."
  - text: "Ya, karena group memiliki `w`"
    why: "Bit group tidak diperiksa bagi pemilik."
  - text: "Ya, pemilik selalu dapat menulis"
    why: "Hanya root yang melewati pemeriksaan; pemilik harus menjalankan `chmod` dulu."
ref: "Halaman chmod: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman chmod, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [chmod(1) — Linux manual page](https://man7.org/linux/man-pages/man1/chmod.1.html)
- [GNU Coreutils: chmod](https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html)
- [path_resolution(7) — Linux manual page](https://man7.org/linux/man-pages/man7/path_resolution.7.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
