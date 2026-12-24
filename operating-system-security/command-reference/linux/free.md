---
command: "free"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menampilkan pemakaian memori fisik dan swap."
synopsis: "free [OPSI]"
params: ["-h", "-m", "-g", "-s DETIK", "-w", "-t"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "systeminfo"
  powershell: "Get-CimInstance Win32_OperatingSystem"
spec:
  - { label: "free(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/free.1.html" }
---

# free — Menampilkan pemakaian memori fisik dan swap

Menampilkan pemakaian memori fisik dan swap.

| Identitas | Keterangan |
|---|---|
| Nama command | `free` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menentukan apakah server benar-benar kekurangan memori.

## Cara kerja internal

Membaca `/proc/meminfo`. Kernel memakai memori yang menganggur sebagai cache disk, sehingga `free` kecil adalah normal. Kolom `available` memperkirakan memori yang dapat diberikan ke program baru tanpa swapping, termasuk cache yang bisa dilepas.

## Sintaks

```text
free [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-h` | Satuan mudah dibaca. |
| `-m`, `-g` | MiB, GiB. |
| `-s DETIK` | Ulangi berkala. |
| `-w` | Pisahkan `buffers` dan `cache`. |
| `-t` | Baris total. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           7.6Gi       1.0Gi       6.0Gi        26Mi       874Mi       6.6Gi
Swap:          2.0Gi          0B       2.0Gi
```

Container menampilkan memori host/VM, bukan batas container.

### Penggunaan lanjutan yang aman

```console
$ free -m | awk '/^Mem/ {printf "tersedia: %.0f%%\n", $7/$2*100}'
tersedia: 87%
```

Metrik yang tepat untuk peringatan adalah persentase `available`.

## Membaca output

| Bagian output | Arti |
|---|---|
| `total` / `used` | Kapasitas / terpakai |
| `free` | Benar-benar menganggur |
| `shared` | Umumnya tmpfs |
| `buff/cache` | Cache kernel, sebagian besar dapat dilepas |
| `available` | Yang masih dapat dipakai aplikasi; angka terpenting |
| `Swap` | Pemakaian swap |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengosongkan cache agar `free` membesar | Memperlambat sistem tanpa manfaat. |
| Menganggap swap terpakai selalu buruk | Yang penting adalah aktivitas swap (`si`/`so` di `vmstat`), bukan jumlahnya. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `available` terus menurun | Cari proses dengan `ps aux --sort=-rss`; pantau apakah RSS bertambah terus. |
| Aplikasi mati mendadak | Cari OOM killer: `journalctl -k | grep -i 'out of memory'`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Habisnya memori adalah bentuk gangguan ketersediaan. Batasi layanan dengan `MemoryMax=` di systemd.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `systeminfo` |
| Windows (PowerShell) | `Get-CimInstance Win32_OperatingSystem` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Pada output `total 7.6Gi, used 2.1Gi, free 0.3Gi, buff/cache 5.2Gi, available 5.1Gi`, apakah server kekurangan memori?

<details><summary>Buka pembahasan latihan</summary>

Tidak. 5,1 GiB (sekitar 67%) masih tersedia; `free` kecil karena dipakai cache yang dapat dilepas.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-free
type: single
level: fundamental
question: "Kolom mana yang paling tepat untuk ambang peringatan memori?"
options:
  - text: "`shared`"
    why: "Hanya memori bersama/tmpfs."
  - text: "`buff/cache`"
    why: "Besar justru wajar."
  - text: "`available`"
    correct: true
    why: "Memperhitungkan cache yang dapat dilepas."
  - text: "`free`"
    why: "Terlalu pesimis karena mengabaikan cache."
ref: "Halaman free: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman free, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [free(1) — Linux manual page](https://man7.org/linux/man-pages/man1/free.1.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
