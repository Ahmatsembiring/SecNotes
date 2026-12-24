---
command: "whoami"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan nama pengguna efektif yang sedang dipakai shell."
synopsis: "whoami"
params: []
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "whoami"
  powershell: "whoami ; [Security.Principal.WindowsIdentity]::GetCurrent().Name"
spec:
  - { label: "whoami(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/whoami.1.html" }
  - { label: "GNU Coreutils: whoami", url: "https://www.gnu.org/software/coreutils/manual/html_node/whoami-invocation.html" }
---

# whoami — Menampilkan nama pengguna efektif yang sedang dipakai shell

Menampilkan nama pengguna efektif yang sedang dipakai shell.

| Identitas | Keterangan |
|---|---|
| Nama command | `whoami` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memastikan identitas sebelum menjalankan command yang bergantung pada hak akses.

## Cara kerja internal

Memanggil `geteuid` untuk memperoleh *effective UID*, lalu menerjemahkannya menjadi nama lewat basis data akun (`/etc/passwd` atau sumber lain pada NSS). Setara dengan `id -un`.

## Sintaks

```text
whoami
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** tidak menerima argument.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ whoami
siswa
```

Pengguna saat ini.

```console
$ sudo whoami
root
```

`sudo` menjalankan command sebagai root, sehingga identitas efektifnya berubah.

## Membaca output

Satu nama pengguna.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila UID tidak punya nama.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `whoami` untuk mengetahui siapa yang login pertama kali | Setelah `su`, hasilnya pengguna baru. Gunakan `logname` atau `who am i`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `cannot find name for user ID ...` | UID tidak ada di basis data akun; umum di container yang dijalankan dengan `--user`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Bila hasilnya `root` pada pekerjaan rutin, terlalu banyak hak sedang dipakai. Jalankan pekerjaan sehari-hari sebagai pengguna biasa.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `whoami` |
| Windows (PowerShell) | `whoami`, `[Security.Principal.WindowsIdentity]::GetCurrent().Name` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis pengaman skrip yang berhenti bila tidak dijalankan sebagai root.

<details><summary>Buka pembahasan latihan</summary>

`[[ $(id -u) -eq 0 ]] || { echo "Harus dijalankan sebagai root" >&2; exit 1; }`. Memeriksa UID 0 lebih andal daripada membandingkan nama `root`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-whoami
type: single
level: fundamental
question: "Apa hasil `sudo whoami` untuk pengguna yang berhak memakai sudo?"
options:
  - text: "Nama pengguna yang mengetik command"
    why: "Itu hasil tanpa `sudo`; nama asal ada di variabel `SUDO_USER`."
  - text: "`sudo`"
    why: "`sudo` adalah program, bukan akun."
  - text: "Kosong"
    why: "`whoami` selalu mencetak nama bila akun dikenal."
  - text: "`root`"
    correct: true
    why: "`sudo` bawaannya menjalankan command dengan UID efektif 0."
ref: "Halaman whoami: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman whoami, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [whoami(1) — Linux manual page](https://man7.org/linux/man-pages/man1/whoami.1.html)
- [GNU Coreutils: whoami](https://www.gnu.org/software/coreutils/manual/html_node/whoami-invocation.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
