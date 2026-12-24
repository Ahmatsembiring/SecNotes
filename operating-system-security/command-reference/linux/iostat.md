---
command: "iostat"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Proses & resource"
description: "Menampilkan statistik CPU dan I/O setiap perangkat blok."
synopsis: "iostat [OPSI] [PERANGKAT] [JEDA [JUMLAH]]"
params: ["-x", "-z", "-h", "-d", "-m", "-y"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  cmd: "typeperf \"\\PhysicalDisk(*)\\Avg. Disk sec/Read\""
  powershell: "Get-Counter '\\PhysicalDisk(*)\\*'"
spec:
  - { label: "iostat(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/iostat.1.html" }
---

# iostat — Menampilkan statistik CPU dan I/O setiap perangkat blok

Menampilkan statistik CPU dan I/O setiap perangkat blok.

| Identitas | Keterangan |
|---|---|
| Nama command | `iostat` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Proses & resource |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memastikan apakah disk menjadi penyebab kelambatan dan disk yang mana.

## Cara kerja internal

Menghitung selisih `/proc/diskstats`. Laporan pertama adalah rata-rata sejak boot. Berasal dari paket `sysstat`.

## Sintaks

```text
iostat [OPSI] [PERANGKAT] [JEDA [JUMLAH]]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-x` | Statistik rinci. |
| `-z` | Sembunyikan perangkat tanpa aktivitas. |
| `-h` | Mudah dibaca. |
| `-d` | Hanya disk. |
| `-m` | Satuan MB. |
| `-y` | Lewati laporan pertama. |

**Argument:** nama perangkat, jeda, dan jumlah.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ iostat -dxz 1 1
Linux 6.18.33.2-microsoft-standard-WSL2 (lab01) 	12/24/26 	_x86_64_	(12 CPU)

Device            r/s     rkB/s   rrqm/s  %rrqm r_await rareq-sz     w/s     wkB/s   wrqm/s  %wrqm w_await wareq-sz     d/s     dkB/s   drqm/s  %drqm d_await dareq-sz     f/s f_await  aqu-sz  %util
loop0            0.04      0.56     0.00   0.00    0.13    14.21    0.00      0.00     0.00   0.00    0.00     0.00    0.00      0.00     0.00   0.00    0.00     0.00    0.00    0.00    0.00   0.00
loop1            1.04    339.12     0.00   0.00    2.73   327.44    0.00      0.00     0.00   0.00    0.00     0.00    0.00      0.00     0.00   0.00    0.00     0.00    0.00    0.00    0.00   0.11
sda              0.60    132.95     0.37  38.05    0.63   222.71    0.00      0.00     0.00   0.00    0.00     0.00    0.00      0.00     0.00   0.00    0.00     0.00    0.00    0.00    0.00   0.03
sdb              0.12      7.10     0.06  32.39    0.68    58.90    0.00      0.00     0.00   0.00    0.00     0.00    0.00      0.00     0.00   0.00    0.00     0.00    0.00    0.00    0.00   0.01
sdc              0.08      1.65     0.00   0.00    0.12    20.94    0.00      0.00     0.00   0.00    3.00     2.00    0.00      0.00     0.00   0.00    0.00     0.00    0.00    4.00    0.00   0.00
… (dipotong)
```

Satu laporan rinci. Nama perangkat mengikuti mesin laboratorium.

## Membaca output

| Bagian output | Arti |
|---|---|
| `r/s`, `w/s` | Operasi baca/tulis per detik |
| `rkB/s`, `wkB/s` | Data dibaca/ditulis per detik |
| `r_await`, `w_await` | Rata-rata waktu tunggu permintaan (ms); indikator terpenting |
| `aqu-sz` | Panjang antrean rata-rata |
| `%util` | Persentase waktu perangkat sibuk |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `%util` 100% selalu jenuh | SSD/NVMe melayani banyak permintaan paralel; lihat juga `await` dan antrean. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `command not found` | Pasang paket `sysstat`. |
| `await` tinggi | Cari pelakunya dengan `sudo iotop` atau `pidstat -d 1`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Aktivitas tulis besar yang tidak terjadwal dapat berarti enkripsi massal oleh ransomware atau penyalinan data.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `typeperf "\PhysicalDisk(*)\Avg. Disk sec/Read"` |
| Windows (PowerShell) | `Get-Counter '\PhysicalDisk(*)\*'` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bagaimana mendapatkan kondisi terkini, bukan rata-rata sejak boot?

<details><summary>Buka pembahasan latihan</summary>

`iostat -dxy 5 1` — `-y` melewati laporan pertama sehingga hasilnya hanya interval 5 detik terakhir.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-iostat
type: single
level: fundamental
question: "Aplikasi lambat; `iostat -x` menunjukkan `w_await` 250 ms pada `sdb`. Artinya?"
options:
  - text: "Setiap permintaan tulis menunggu rata-rata 250 ms, sangat lambat"
    correct: true
    why: "SSD normal berada di sekitar atau di bawah beberapa milidetik."
  - text: "Disk menulis 250 MB/s"
    why: "Itu kolom `wkB/s`."
  - text: "Ada 250 proses antre"
    why: "Antrean ada di `aqu-sz`."
  - text: "Disk terpakai 250 GB"
    why: "Kapasitas dilihat dengan `df`."
ref: "Halaman iostat: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman iostat, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [iostat(1) — Linux manual page](https://man7.org/linux/man-pages/man1/iostat.1.html)
- Materi terkait: [modul](../../linux/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
