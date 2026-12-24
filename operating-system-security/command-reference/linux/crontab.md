---
command: "crontab"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Layanan & log"
description: "Mengelola jadwal tugas berkala milik pengguna."
synopsis: "crontab [-u PENGGUNA] {-e | -l | -r | FILE}"
params: ["-e", "-l", "-r", "-u"]
privilege: "Pengguna biasa untuk jadwalnya sendiri, kecuali dibatasi `/etc/cron.allow` atau `/etc/cron.deny`"
verified: tested
equivalents:
  cmd: "schtasks"
  powershell: "Register-ScheduledTask"
spec:
  - { label: "crontab(5) — Linux manual page", url: "https://man7.org/linux/man-pages/man5/crontab.5.html" }
  - { label: "crontab(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/crontab.1.html" }
---

# crontab — Mengelola jadwal tugas berkala milik pengguna

Mengelola jadwal tugas berkala milik pengguna.

| Identitas | Keterangan |
|---|---|
| Nama command | `crontab` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Layanan & log |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjalankan backup, pembersihan, dan laporan secara otomatis.

## Cara kerja internal

Daemon `cron` memeriksa jadwal setiap menit dan menjalankan baris yang cocok melalui `/bin/sh` dengan lingkungan sangat minim (`PATH=/usr/bin:/bin`). Bila kolom tanggal **dan** hari dalam minggu sama-sama diisi, tugas berjalan ketika salah satunya cocok. Tugas yang terlewat saat komputer mati tidak dikejar; systemd timer dengan `Persistent=true` dapat melakukannya.

## Sintaks

```text
crontab [-u PENGGUNA] {-e | -l | -r | FILE}
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-e` | Sunting jadwal. |
| `-l` | Tampilkan jadwal. |
| `-r` | Hapus seluruh jadwal tanpa konfirmasi. |
| `-u` | Jadwal pengguna lain (root). |

**Argument:** file berisi jadwal, atau `-` dari standard input.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ echo '*/5 * * * * /usr/bin/df -h / >> /home/siswa/disk.log 2>&1' | crontab -; crontab -l
*/5 * * * * /usr/bin/df -h / >> /home/siswa/disk.log 2>&1
```

Setiap 5 menit, output dan error dicatat ke file.

### Penggunaan lanjutan yang aman

```console
$ (crontab -l; echo '30 2 * * 1-5 /home/siswa/cadangan.sh') | crontab -; crontab -l | wc -l
2
```

Menambah baris tanpa menghilangkan yang lama: pukul 02.30, Senin–Jumat.

```console
$ crontab -l > jadwal.bak; crontab -r; crontab -l
no crontab for siswa
```

Simpan cadangan sebelum `-r`. (Exit status: `1`.)

## Membaca output

| Bagian output | Arti |
|---|---|
| Kolom 1 | Menit (0–59) |
| Kolom 2 | Jam (0–23) |
| Kolom 3 | Tanggal (1–31) |
| Kolom 4 | Bulan (1–12) |
| Kolom 5 | Hari (0–7; 0 dan 7 = Minggu) |
| Sisa baris | Command |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` misalnya bila belum ada jadwal.
- **Hak akses:** Pengguna biasa untuk jadwalnya sendiri, kecuali dibatasi `/etc/cron.allow` atau `/etc/cron.deny`.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Skrip berhasil di terminal tetapi gagal di cron | Lingkungan berbeda. Pakai path absolut dan setel `PATH`. |
| Lupa meloloskan `%` | Di crontab `%` berarti baris baru; tulis `\%`, misalnya `date +\%F`. |
| Tertukar `-r` dan `-e` | `-r` menghapus semuanya seketika. Cadangkan dengan `crontab -l > file`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Tugas tidak berjalan | `journalctl -u cron`, periksa izin skrip, dan pastikan file diakhiri baris baru. |
| Tidak ada output | Alihkan ke log: `>> file 2>&1`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tugas berjalan tanpa pengawasan. Uji skrip secara manual dan gunakan `flock` agar tidak tumpang tindih.
- **Relevansi keamanan:** Tinjau jadwal semua pengguna dan `/etc/cron.d` secara berkala: tugas tak dikenal harus dapat dijelaskan. Skrip yang dijalankan root tidak boleh dapat ditulis pengguna lain.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `schtasks` |
| Windows (PowerShell) | `Register-ScheduledTask` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tulis jadwal untuk pukul 23.15 pada tanggal 1 setiap bulan.

<details><summary>Buka pembahasan latihan</summary>

`15 23 1 * * /path/skrip.sh`. Urutannya menit, jam, tanggal, bulan, hari.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-crontab
type: single
level: fundamental
question: "Kapan `0 3 * * 0` berjalan?"
options:
  - text: "Setiap hari pukul 03.00"
    why: "Kolom kelima akan `*`."
  - text: "Setiap 3 jam"
    why: "Itu `0 */3 * * *`."
  - text: "Tanggal 3 setiap bulan"
    why: "Tanggal ada di kolom ketiga."
  - text: "Setiap Minggu pukul 03.00"
    correct: true
    why: "Menit 0, jam 3, hari 0 = Minggu."
ref: "Halaman crontab: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman crontab, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [crontab(5) — Linux manual page](https://man7.org/linux/man-pages/man5/crontab.5.html)
- [crontab(1) — Linux manual page](https://man7.org/linux/man-pages/man1/crontab.1.html)
- Materi terkait: [modul](../../linux/service-management/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
