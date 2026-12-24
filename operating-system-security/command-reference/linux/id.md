---
command: "id"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan UID, GID, dan seluruh keanggotaan group pengguna."
synopsis: "id [OPSI]... [PENGGUNA]..."
params: ["-u", "-g", "-G", "-n", "-r"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "whoami /all"
  powershell: "whoami /groups ; Get-LocalUser"
spec:
  - { label: "id(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/id.1.html" }
  - { label: "GNU Coreutils: id", url: "https://www.gnu.org/software/coreutils/manual/html_node/id-invocation.html" }
---

# id — Menampilkan UID, GID, dan seluruh keanggotaan group pengguna

Menampilkan UID, GID, dan seluruh keanggotaan group pengguna.

| Identitas | Keterangan |
|---|---|
| Nama command | `id` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjawab "dengan identitas dan group apa kernel menilai akses saya?".

## Cara kerja internal

Tanpa argument, `id` membaca kredensial proses yang sedang berjalan. Dengan nama pengguna, `id` membaca basis data akun. Keduanya bisa berbeda: group baru dari `usermod -aG` tercatat di basis data, tetapi belum dimiliki sesi yang sudah login.

## Sintaks

```text
id [OPSI]... [PENGGUNA]...
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-u` | Hanya UID. |
| `-g` | Hanya GID utama. |
| `-G` | Semua GID. |
| `-n` | Tampilkan nama, bukan angka (bersama `-u`, `-g`, `-G`). |
| `-r` | ID asli, bukan efektif. |

**Argument:** nama pengguna opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ id
uid=1001(siswa) gid=1001(siswa) groups=1001(siswa),27(sudo),2000(proyek)
```

UID, GID utama, lalu semua group.

```console
$ id -nG budi
budi proyek
```

Hanya nama group pengguna lain.

### Penggunaan lanjutan yang aman

```console
$ id root; id -u www-data
uid=0(root) gid=0(root) groups=0(root)
33
```

UID 0 adalah root. Akun layanan sistem memakai UID di bawah 1000.

## Membaca output

| Bagian output | Arti |
|---|---|
| `uid=1001(siswa)` | Nomor dan nama pengguna |
| `gid=1001(siswa)` | Group utama; menjadi group pemilik file baru |
| `groups=...` | Semua group, termasuk tambahan |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila pengguna tidak ada.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `usermod -aG` langsung berlaku | Login ulang, atau buka shell baru dengan `newgrp nama`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `no such user` | Periksa `getent passwd nama`; akun LDAP mungkin tidak terjangkau. |
| Nama group berupa angka | Group sudah dihapus atau berasal dari sistem lain (misalnya pada volume container). |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Keanggotaan `sudo`, `wheel`, `docker`, `lxd`, `disk`, dan `adm` memberi kuasa besar. Anggota group `docker` pada praktiknya setara root; tinjau secara berkala.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `whoami /all` |
| Windows (PowerShell) | `whoami /groups`, `Get-LocalUser` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Pastikan apakah `citra` berhak mengakses file milik group `proyek`.

<details><summary>Buka pembahasan latihan</summary>

`id -nG citra | grep -qw proyek && echo ya || echo tidak`. Hasilnya `tidak`, karena hanya `siswa` dan `budi` anggota `proyek`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-id
type: single
level: fundamental
question: "Admin baru menambahkan Anda ke group `proyek`, tetapi `id` belum menampilkannya sedangkan `id siswa` menampilkannya. Sebabnya?"
options:
  - text: "Group harus dibuat ulang"
    why: "Basis data sudah benar, terbukti dari `id siswa`."
  - text: "`id` memerlukan `sudo`"
    why: "Tidak perlu hak khusus."
  - text: "File `/etc/group` rusak"
    why: "`id siswa` membacanya dengan benar."
  - text: "Sesi Anda masih memakai kredensial saat login"
    correct: true
    why: "Keanggotaan group ditetapkan saat login; login ulang memperbaruinya."
ref: "Halaman id: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman id, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [id(1) — Linux manual page](https://man7.org/linux/man-pages/man1/id.1.html)
- [GNU Coreutils: id](https://www.gnu.org/software/coreutils/manual/html_node/id-invocation.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
