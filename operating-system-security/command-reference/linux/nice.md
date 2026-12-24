---
command: "nice"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menjalankan command dengan prioritas CPU yang disesuaikan."
synopsis: "nice [-n PENYESUAIAN] [COMMAND [ARG]...]"
params: ["-n N"]
privilege: "Pengguna biasa boleh menaikkan nilai (mengalah)"
verified: tested
equivalents:
  cmd: "start /low"
  powershell: "(Get-Process nama).PriorityClass = 'BelowNormal'"
spec:
  - { label: "nice(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/nice.1.html" }
  - { label: "GNU Coreutils: nice", url: "https://www.gnu.org/software/coreutils/manual/html_node/nice-invocation.html" }
---

# nice — Menjalankan command dengan prioritas CPU yang disesuaikan

Menjalankan command dengan prioritas CPU yang disesuaikan.

| Identitas | Keterangan |
|---|---|
| Nama command | `nice` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Membuat pekerjaan berat, seperti kompresi backup, mengalah kepada layanan utama.

## Cara kerja internal

Nilai *nice* −20 (paling diutamakan) sampai 19 (paling mengalah) memengaruhi bobot proses pada penjadwal CPU kernel (EEVDF sejak kernel 6.6, sebelumnya CFS). Efeknya hanya terasa saat CPU diperebutkan.

## Sintaks

```text
nice [-n PENYESUAIAN] [COMMAND [ARG]...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n N` | Tambahkan `N` ke nilai nice; bawaan 10. |

**Argument:** command dan argumentnya; tanpa command mencetak nilai saat ini.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ nice; nice -n 15 nice
0
15
```

Nilai awal 0, lalu nilai di dalam proses anak.

```console
$ nice -n -5 true
nice: cannot set niceness: Permission denied
```

Menaikkan prioritas ditolak untuk pengguna biasa.

### Penggunaan lanjutan yang aman

```console
$ nice -n 19 sleep 5 & ps -o pid,ni,cmd -C sleep | tail -2
   2923   0 sleep 90
   3044  19 sleep 5
```

Kolom `NI` menunjukkan nilai nice.

## Membaca output

Tanpa command: nilai nice saat ini. Dengan command: output command tersebut.

## Exit code dan hak akses

- **Exit code:** Exit status command; `125` bila `nice` sendiri gagal.
- **Hak akses:** Pengguna biasa boleh menaikkan nilai (mengalah). Menurunkan nilai memerlukan root atau `CAP_SYS_NICE`.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira angka besar berarti prioritas tinggi | Kebalikannya: semakin "nice", semakin mengalah. |
| Berharap `nice` mengatasi beban disk | Gunakan `ionice` atau `IOWeight=` di systemd. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `cannot set niceness: Permission denied` | Nilai negatif membutuhkan `sudo`. Command tetap berjalan dengan prioritas biasa. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Nilai −20 pada proses berat dapat membuat sistem tidak responsif.
- **Relevansi keamanan:** Menjaga ketersediaan layanan saat pemindaian atau backup berjalan di jam kerja.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `start /low` |
| Windows (PowerShell) | (Get-Process nama).PriorityClass = 'BelowNormal' |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Kompres `~/latihan` dengan prioritas CPU terendah.

<details><summary>Buka pembahasan latihan</summary>

`nice -n 19 tar -czf /tmp/latihan.tar.gz -C ~ latihan`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-nice
type: single
level: fundamental
question: "Dua proses dengan nice 0 dan 19 berjalan pada CPU yang menganggur. Apa yang terjadi?"
options:
  - text: "Kernel menghentikan salah satunya"
    why: "Tidak ada penghentian."
  - text: "Keduanya berjalan penuh karena tidak ada perebutan"
    correct: true
    why: "nice hanya menentukan pembagian saat CPU diperebutkan."
  - text: "Proses nice 19 tidak berjalan"
    why: "Tetap berjalan."
  - text: "Proses nice 19 lebih cepat"
    why: "Nilai tinggi berarti mengalah."
ref: "Halaman nice: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman nice, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [nice(1) — Linux manual page](https://man7.org/linux/man-pages/man1/nice.1.html)
- [GNU Coreutils: nice](https://www.gnu.org/software/coreutils/manual/html_node/nice-invocation.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
