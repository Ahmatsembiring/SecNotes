---
command: "ps"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menampilkan potret proses yang sedang berjalan."
synopsis: "ps [OPSI]"
params: ["aux", "-e", "-A", "-f", "-o", "-p", "-u", "-C", "--sort", "-L"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "tasklist"
  powershell: "Get-Process"
spec:
  - { label: "ps(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/ps.1.html" }
  - { label: "proc(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/proc.5.html" }
---

# ps — Menampilkan potret proses yang sedang berjalan

Menampilkan potret proses yang sedang berjalan.

| Identitas | Keterangan |
|---|---|
| Nama command | `ps` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui program apa yang berjalan, milik siapa, berapa resource-nya, dan siapa induknya.

## Cara kerja internal

`ps` membaca `/proc/[PID]/stat`, `status`, dan `cmdline` untuk setiap proses, sekali saja. Karena berupa potret, angka `%CPU` adalah rata-rata sejak proses dimulai, bukan pemakaian saat ini. Ada dua gaya opsi: BSD tanpa tanda hubung (`ps aux`) dan UNIX dengan tanda hubung (`ps -ef`).

## Sintaks

```text
ps [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `aux` | Semua proses semua pengguna, format berorientasi pengguna. |
| `-e`, `-A` | Semua proses. |
| `-f` | Format penuh, termasuk PPID. |
| `-o` | Pilih kolom: `-o pid,ppid,user,stat,etime,cmd`. |
| `-p` | PID tertentu. |
| `-u` | Proses milik pengguna. |
| `-C` | Berdasarkan nama program. |
| `--sort` | Urutkan, mis. `--sort=-%mem`. |
| `-L` | Tampilkan thread. |

**Argument:** tidak ada; seleksi memakai opsi.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ps -p $$ -o pid,ppid,stat,cmd
    PID    PPID STAT CMD
   3641       0 Ss   bash
```

`$$` adalah PID shell ini. `ps` tanpa opsi menampilkan proses pada terminal yang sama.

```console
$ ps -C latihan-web.sh -o pid,ppid,user,stat,etime,cmd
    PID    PPID USER     STAT     ELAPSED CMD
   3109       1 siswa    Ss         05:05 /bin/bash /usr/local/bin/latihan-web.sh
```

Kolom pilihan untuk layanan latihan. PPID `1` berarti induknya systemd.

### Penggunaan lanjutan yang aman

```console
$ ps aux --sort=-%mem | head -4
USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root          24  0.0  0.2  66828 18496 ?        S<s  03:42   0:00 /usr/lib/systemd/systemd-journald
root           1  0.0  0.1  21428 11464 ?        Ss   03:42   0:00 /sbin/init
budi        2613  0.0  0.1  19828 10992 ?        Ss   03:56   0:00 /usr/lib/systemd/systemd --user
```

Tiga pemakai memori terbesar (`RSS` dalam KiB).

```console
$ ps -eo stat= | cut -c1 | sort | uniq -c
      1 R
     39 S
      1 T
```

Ringkasan jumlah proses per keadaan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `PID` / `PPID` | Nomor proses / nomor proses induk |
| `%CPU` | Waktu CPU dibagi umur proses |
| `VSZ` / `RSS` | Memori virtual / memori fisik yang ditempati (KiB) |
| `TTY` | Terminal; `?` untuk daemon |
| `STAT` | `R` berjalan, `S` tidur, `D` menunggu I/O, `T` berhenti, `Z` zombie; `s` pemimpin sesi, `+` latar depan, `l` multi-thread |
| `TIME` | Akumulasi waktu CPU |

## Exit code dan hak akses

- **Exit code:** `0` ada proses yang cocok; `1` tidak ada.
- **Hak akses:** Pengguna biasa. Rincian tertentu milik pengguna lain memerlukan root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `ps aux | grep nginx` ikut menampilkan `grep` | Gunakan `pgrep -a nginx` atau `ps -C nginx`. |
| Memakai `%CPU` pada `ps` untuk pemakaian saat ini | Gunakan `top`. |
| Menjumlahkan `RSS` semua proses | Halaman bersama terhitung berkali-kali. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Proses `D` tidak bisa dihentikan | Menunggu I/O kernel; periksa disk atau mount jaringan, bukan prosesnya. |
| Command terpotong | Tambahkan `ww`: `ps auxww`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Periksa proses tak dikenal: siapa pemiliknya, induknya, dan lokasi programnya (`readlink /proc/PID/exe`). Argument terlihat semua pengguna, jadi jangan menaruh password di command line.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `tasklist` |
| Windows (PowerShell) | `Get-Process` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan PID, umur, dan command semua proses milik `siswa`, diurutkan dari yang paling lama berjalan.

<details><summary>Buka pembahasan latihan</summary>

`ps -u siswa -o pid,etime,cmd --sort=start_time`. `start_time` menaik berarti yang paling lama lebih dulu.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ps
type: single
level: fundamental
question: "Sebuah proses menampilkan `STAT` `Z`. Tindakan yang tepat?"
options:
  - text: "Restart server segera"
    why: "Tidak diperlukan sebelum memeriksa induknya."
  - text: "Periksa proses induknya, karena induk belum mengambil exit status"
    correct: true
    why: "Zombie sudah selesai; hanya entri tabel proses yang tersisa sampai induk memanggil `wait`."
  - text: "`kill -9` pada PID zombie"
    why: "Tidak berpengaruh; proses itu sudah mati."
  - text: "Tambah RAM"
    why: "Zombie tidak memakai memori selain satu entri tabel."
ref: "Halaman ps: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ps, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ps(1) — Linux manual page](https://man7.org/linux/man-pages/man1/ps.1.html)
- [proc(5) — Linux manual page](https://man7.org/linux/man-pages/man5/proc.5.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
