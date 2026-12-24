---
command: "uname"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Dasar & file"
description: "Menampilkan informasi kernel dan arsitektur."
synopsis: "uname [OPSI]"
params: ["-r", "-m", "-n", "-s", "-a"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "ver"
  powershell: "$PSVersionTable ; Get-ComputerInfo"
spec:
  - { label: "uname(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/uname.1.html" }
  - { label: "GNU Coreutils: uname", url: "https://www.gnu.org/software/coreutils/manual/html_node/uname-invocation.html" }
---

# uname — Menampilkan informasi kernel dan arsitektur

Menampilkan informasi kernel dan arsitektur.

| Identitas | Keterangan |
|---|---|
| Nama command | `uname` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Dasar & file |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui versi kernel yang sedang berjalan, misalnya untuk memeriksa apakah pembaruan sudah aktif.

## Cara kerja internal

Memanggil system call `uname`. Nilai yang tampil milik kernel yang berjalan, bukan yang terpasang di disk. Di dalam container, kernel adalah milik host.

## Sintaks

```text
uname [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-r` | Rilis kernel. |
| `-m` | Arsitektur mesin. |
| `-n` | Nama host. |
| `-s` | Nama kernel. |
| `-a` | Semua informasi. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ uname -srm; . /etc/os-release; echo "$PRETTY_NAME"
Linux 6.18.33.2-microsoft-standard-WSL2 x86_64
Ubuntu 24.04.5 LTS
```

Kernel WSL2 dengan userland Ubuntu: bukti bahwa container berbagi kernel host.

## Membaca output

`Linux`, versi kernel, lalu arsitektur (`x86_64`, `aarch64`).

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `uname` untuk mengetahui distribusi | Gunakan `cat /etc/os-release`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Versi kernel tetap lama setelah pembaruan | Reboot diperlukan; bandingkan dengan `ls /boot/vmlinuz-*`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Dasar inventaris kerentanan kernel. Ingat distribusi melakukan *backport*, sehingga nomor versi saja tidak menentukan rentan atau tidak.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `ver` |
| Windows (PowerShell) | `$PSVersionTable`, `Get-ComputerInfo` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bagaimana memastikan server sudah memakai kernel terbaru yang terpasang?

<details><summary>Buka pembahasan latihan</summary>

Bandingkan `uname -r` dengan versi tertinggi di `/boot/vmlinuz-*`, atau periksa `/var/run/reboot-required` di Ubuntu.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-uname
type: single
level: fundamental
question: "`uname -r` di container menampilkan versi kernel berbeda dari distribusinya. Mengapa?"
options:
  - text: "`uname` membaca `/etc/os-release`"
    why: "`uname` bertanya ke kernel."
  - text: "Kernel container belum diperbarui"
    why: "Container tidak memiliki kernel sendiri."
  - text: "Container memakai kernel host"
    correct: true
    why: "Hanya userland yang berasal dari image."
  - text: "Container rusak"
    why: "Perilaku ini normal."
ref: "Halaman uname: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman uname, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [uname(1) — Linux manual page](https://man7.org/linux/man-pages/man1/uname.1.html)
- [GNU Coreutils: uname](https://www.gnu.org/software/coreutils/manual/html_node/uname-invocation.html)
- Materi terkait: [modul](../../linux/fundamentals/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
