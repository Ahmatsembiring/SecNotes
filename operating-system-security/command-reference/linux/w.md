---
command: "w"
os: linux
shells: ["bash", "zsh", "sh"]
category: "User & permission"
description: "Menampilkan pengguna yang login beserta apa yang sedang mereka jalankan."
synopsis: "w [OPSI] [PENGGUNA]"
params: ["-h", "-s", "-i"]
privilege: "Pengguna biasa"
verified: docs
equivalents:
  cmd: "query user"
  powershell: "quser"
spec:
  - { label: "w(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/w.1.html" }
---

# w — Menampilkan pengguna yang login beserta apa yang sedang mereka jalankan

Menampilkan pengguna yang login beserta apa yang sedang mereka jalankan.

| Identitas | Keterangan |
|---|---|
| Nama command | `w` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | User & permission |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Gabungan `uptime` dan `who`, ditambah proses aktif setiap sesi.

## Cara kerja internal

Membaca `utmp` untuk sesi dan `/proc` untuk proses pada setiap terminal, lalu menghitung waktu CPU per terminal.

## Sintaks

```text
w [OPSI] [PENGGUNA]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-h` | Tanpa judul. |
| `-s` | Bentuk pendek. |
| `-i` | Alamat IP, bukan nama host. |

**Argument:** nama pengguna opsional.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ w
 03:58:10 up 21 min,  2 users,  load average: 0.13, 0.10, 0.17
USER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT
budi     pts/0    172.30.0.10      03:56    2.00s  0.03s  0.02s top -d 5
siswa    pts/1    172.30.0.10      03:56    2:04   0.01s  0.00s sleep 20000
```

Baris pertama sama dengan `uptime`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `TTY` / `FROM` | Terminal dan alamat asal |
| `LOGIN@` / `IDLE` | Waktu login dan lama tanpa ketikan |
| `JCPU` | Waktu CPU semua proses di terminal itu |
| `PCPU` | Waktu CPU proses pada kolom `WHAT` |
| `WHAT` | Proses yang sedang berjalan |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira `IDLE` besar berarti sesi aman ditutup | Bisa jadi ada pekerjaan panjang; hubungi pemiliknya. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `FROM` berisi `-` | Login lokal atau asal tidak tercatat. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Argument command terlihat pengguna lain. Jangan menulis password di command line.
- **Relevansi keamanan:** Memperlihatkan aktivitas yang tidak wajar, misalnya akun layanan yang tiba-tiba memiliki shell interaktif.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `query user` |
| Windows (PowerShell) | `quser` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Cari sesi yang menganggur paling lama.

<details><summary>Buka pembahasan latihan</summary>

`w -h`, lalu bandingkan kolom `IDLE`. Formatnya campuran (`5.00s`, `2:10`, `3days`), jadi baca langsung, bukan dengan `sort -n`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-w
type: single
level: fundamental
question: "Kolom mana pada `w` yang tidak ada pada `who`?"
options:
  - text: "Waktu login"
    why: "Ada di keduanya."
  - text: "`WHAT`"
    correct: true
    why: "`w` menambahkan proses yang sedang dijalankan."
  - text: "Nama pengguna"
    why: "Ada di keduanya."
  - text: "Terminal"
    why: "Ada di keduanya."
ref: "Halaman w: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman w, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [w(1) — Linux manual page](https://man7.org/linux/man-pages/man1/w.1.html)
- Materi terkait: [modul](../../linux/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
