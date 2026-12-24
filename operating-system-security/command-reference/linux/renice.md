---
command: "renice"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Mengubah prioritas proses yang sudah berjalan."
synopsis: "renice [-n] PRIORITAS {-p PID... | -g PGID... | -u PENGGUNA...}"
params: ["-n", "-p", "-u", "-g"]
privilege: "Pemilik proses untuk menaikkan nilai; root untuk menurunkan"
verified: tested
equivalents:
  cmd: "wmic (usang)"
  powershell: "(Get-Process -Id 1234).PriorityClass = 'Idle'"
spec:
  - { label: "renice(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/renice.1.html" }
---

# renice — Mengubah prioritas proses yang sudah berjalan

Mengubah prioritas proses yang sudah berjalan.

| Identitas | Keterangan |
|---|---|
| Nama command | `renice` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menurunkan prioritas proses yang terlanjur membebani tanpa menghentikannya.

## Cara kerja internal

Memanggil `setpriority`. Berbeda dari `nice -n` yang menambah, nilai pada `renice` bersifat absolut.

## Sintaks

```text
renice [-n] PRIORITAS {-p PID... | -g PGID... | -u PENGGUNA...}
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n` | Nilai baru. |
| `-p` | Berdasarkan PID (bawaan). |
| `-u` | Semua proses milik pengguna. |
| `-g` | Satu process group. |

**Argument:** nilai lalu target.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sleep 30 & renice -n 10 -p $!; renice -n 5 -p $!
3062 (process ID) old priority 0, new priority 10
renice: failed to set priority for 3062 (process ID): Permission denied
```

Menaikkan nilai boleh; menurunkannya kembali ditolak untuk pengguna biasa. (Exit status: `1`.)

## Membaca output

`PID (process ID) old priority A, new priority B`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pemilik proses untuk menaikkan nilai; root untuk menurunkan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Tidak bisa mengembalikan ke 0 | Pengguna biasa tidak boleh menurunkan nilai; gunakan `sudo renice`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `No such process` | Proses sudah selesai. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Sama seperti `nice`; hindari nilai negatif ekstrem.
- **Relevansi keamanan:** Tindakan sementara yang lebih aman daripada menghentikan proses penting yang belum dipahami.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `wmic (usang)` |
| Windows (PowerShell) | (Get-Process -Id 1234).PriorityClass = 'Idle' |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat semua proses `budi` mengalah tanpa menghentikannya.

<details><summary>Buka pembahasan latihan</summary>

`sudo renice -n 15 -u budi`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-renice
type: single
level: fundamental
question: "Apa beda `nice -n 5` dan `renice -n 5`?"
options:
  - text: "`renice` memulai ulang proses"
    why: "Proses tetap berjalan."
  - text: "`nice` hanya untuk root"
    why: "Pengguna biasa boleh menaikkan nilai."
  - text: "`nice` menambah nilai untuk proses baru, `renice` menetapkan nilai proses berjalan"
    correct: true
    why: "Yang pertama relatif, yang kedua absolut."
  - text: "Tidak ada bedanya"
    why: "Target dan perhitungannya berbeda."
ref: "Halaman renice: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman renice, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [renice(1) — Linux manual page](https://man7.org/linux/man-pages/man1/renice.1.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
