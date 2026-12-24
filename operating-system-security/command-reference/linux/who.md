---
command: "who"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan sesi login yang sedang aktif."
synopsis: "who [OPSI]... [FILE | ARG1 ARG2]"
params: ["-H", "-b", "-q", "-u"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "query user"
  powershell: "quser ; Get-CimInstance Win32_LogonSession"
spec:
  - { label: "who(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/who.1.html" }
  - { label: "GNU Coreutils: who", url: "https://www.gnu.org/software/coreutils/manual/html_node/who-invocation.html" }
---

# who — Menampilkan sesi login yang sedang aktif

Menampilkan sesi login yang sedang aktif.

| Identitas | Keterangan |
|---|---|
| Nama command | `who` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui siapa yang login, dari mana, dan sejak kapan.

## Cara kerja internal

Membaca catatan sesi di `/run/utmp` yang diisi oleh `login`, `sshd`, dan sejenisnya. Proses tanpa terminal login, seperti `docker exec` atau cron, tidak tercatat. Beberapa distribusi baru meninggalkan `utmp`; di sana gunakan `loginctl list-sessions`.

## Sintaks

```text
who [OPSI]... [FILE | ARG1 ARG2]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-H` | Tampilkan judul kolom. |
| `-b` | Waktu boot terakhir. |
| `-q` | Ringkas: nama dan jumlah. |
| `-u` | Tambahkan waktu menganggur dan PID. |

**Argument:** file catatan opsional, mis. `/var/log/wtmp`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ who -H
NAME     LINE         TIME             COMMENT
budi     pts/0        2026-12-24 03:56 (172.30.0.10)
siswa    pts/1        2026-12-24 03:56 (172.30.0.10)
```

Dua sesi SSH di laboratorium.

### Penggunaan lanjutan yang aman

```console
$ who -uH
NAME     LINE         TIME             IDLE          PID COMMENT
budi     pts/0        2026-12-24 03:56 00:02        2601 (172.30.0.10)
siswa    pts/1        2026-12-24 03:56 00:02        2610 (172.30.0.10)
```

`IDLE` berisi `.` bila ada aktivitas pada menit terakhir.

## Membaca output

| Bagian output | Arti |
|---|---|
| `NAME` | Akun yang login |
| `LINE` | Terminal: `pts/N` jaringan atau emulator, `ttyN` konsol |
| `TIME` | Waktu login |
| `COMMENT` | Alamat asal koneksi |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `who` mencakup semua aktivitas | Proses layanan dan sesi tanpa TTY tidak muncul. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Output kosong padahal ada pengguna | `utmp` tidak dipakai atau kosong (umum di container dan WSL). Gunakan `loginctl` atau `ss -tnp | grep sshd`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Pemeriksaan pertama saat curiga ada akses tak dikenal; cocokkan alamat asal dengan daftar yang diharapkan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `query user` |
| Windows (PowerShell) | `quser`, `Get-CimInstance Win32_LogonSession` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan hanya nama pengguna unik yang sedang login.

<details><summary>Buka pembahasan latihan</summary>

`who | awk '{print $1}' | sort -u`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-who
type: single
level: fundamental
question: "Mengapa pekerjaan cron tidak terlihat pada `who`?"
options:
  - text: "`who` hanya menampilkan SSH"
    why: "Login konsol juga tampil."
  - text: "Perlu `sudo who`"
    why: "Tidak ada hubungannya dengan hak akses."
  - text: "Cron tidak membuat sesi login di `utmp`"
    correct: true
    why: "`who` hanya membaca catatan login."
  - text: "Cron selalu berjalan sebagai root"
    why: "Cron dapat berjalan sebagai pengguna mana pun; bukan itu sebabnya."
ref: "Halaman who: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman who, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [who(1) — Linux manual page](https://man7.org/linux/man-pages/man1/who.1.html)
- [GNU Coreutils: who](https://www.gnu.org/software/coreutils/manual/html_node/who-invocation.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
