---
command: "pstree"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menampilkan hubungan induk dan anak proses sebagai pohon."
synopsis: "pstree [OPSI] [PID | PENGGUNA]"
params: ["-p", "-a", "-u", "-s", "-T"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "—"
  powershell: "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name"
spec:
  - { label: "pstree(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/pstree.1.html" }
---

# pstree — Menampilkan hubungan induk dan anak proses sebagai pohon

Menampilkan hubungan induk dan anak proses sebagai pohon.

| Identitas | Keterangan |
|---|---|
| Nama command | `pstree` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjawab "siapa yang menjalankan proses ini?".

## Cara kerja internal

Menyusun PPID setiap proses menjadi pohon yang berakar di PID 1. Anak yang identik digabung, misalnya `2*[sleep]`; thread ditulis dalam kurung kurawal.

## Sintaks

```text
pstree [OPSI] [PID | PENGGUNA]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-p` | Tampilkan PID. |
| `-a` | Tampilkan argument. |
| `-u` | Tampilkan perpindahan pengguna. |
| `-s` | Tampilkan leluhur dari PID yang dipilih. |
| `-T` | Sembunyikan thread. |

**Argument:** PID atau nama pengguna.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ pstree -T | head -12
systemd-+-agetty
        |-bash---sleep
        |-cron
        |-dbus-daemon
        |-sshd-+-sshd---sshd---top
        |      `-sshd---sshd---sleep
        |-2*[systemd---(sd-pam)]
        |-systemd-journal
        |-systemd-logind
        `-systemd-resolve
```

Semua berakar pada `systemd` (PID 1).

### Penggunaan lanjutan yang aman

```console
$ pstree -aps $(pgrep -f latihan-web.sh | head -1)
systemd,1
  `-bash,2709 /usr/local/bin/latihan-web.sh
      `-sleep,2712 30
```

Jalur dari PID 1 sampai layanan latihan dan anaknya.

## Membaca output

| Bagian output | Arti |
|---|---|
| `─┬─`, `├─`, `└─` | Percabangan induk ke anak |
| `N*[nama]` | N anak yang sama |
| `{nama}` | Thread |
| `(1234)` | PID (dengan `-p`) |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila PID tidak ditemukan.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap proses di bawah `systemd` selalu layanan resmi | Proses yatim juga diadopsi PID 1 atau *subreaper*. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `command not found` | Pasang paket `psmisc`, atau gunakan `ps -ef --forest`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Rantai seperti `nginx → sh → curl` tidak wajar dan patut diselidiki.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | — |
| Windows (PowerShell) | `Get-CimInstance Win32_Process \| Select-Object ProcessId,ParentProcessId,Name` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan leluhur shell Anda sendiri.

<details><summary>Buka pembahasan latihan</summary>

`pstree -ps $$`. `$$` adalah PID shell saat ini.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-pstree
type: single
level: fundamental
question: "Apa arti `3*[php-fpm]` pada `pstree`?"
options:
  - text: "Proses sudah dijalankan ulang tiga kali"
    why: "`pstree` tidak menyimpan riwayat."
  - text: "Tiga proses anak `php-fpm` yang identik digabung"
    correct: true
    why: "`pstree` merapatkan cabang yang sama."
  - text: "Satu proses dengan tiga thread"
    why: "Thread ditulis `3*[{php-fpm}]`."
  - text: "PID proses adalah 3"
    why: "PID ditampilkan dalam kurung dengan `-p`."
ref: "Halaman pstree: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman pstree, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [pstree(1) — Linux manual page](https://man7.org/linux/man-pages/man1/pstree.1.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
