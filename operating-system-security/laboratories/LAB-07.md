---
description: "Memeriksa asal dan versi sebelum memasang"
labId: LAB-07
moduleRef: M07
labOs: "Linux (Ubuntu/Debian)"
labLevel: beginner
minutes: 20
verified: tested
---

# LAB-07 — Siklus hidup paket

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-07 |
| Sistem operasi | Linux (Ubuntu/Debian) |
| Tingkat | beginner |
| Perkiraan waktu | 20 menit |
| Alat | apt, dpkg |
| Dataset | Paket `sl` (kecil, tidak penting) |
| Prasyarat | LAB-01, akses internet dan sudo |

## Tujuan

- Memeriksa asal dan versi sebelum memasang.
- Memverifikasi file paket.
- Menghapus sampai bersih.

## Langkah

### 1. Periksa dulu

```console
$ apt-cache policy sl; apt-get install -s sl | grep '^Inst'
sl:
  Installed: (none)
  Candidate: 5.02-1
  Version table:
     5.02-1 500
        500 http://archive.ubuntu.com/ubuntu noble/universe amd64 Packages
Inst sl (5.02-1 Ubuntu:24.04/noble [amd64])
```

`-s` menunjukkan paket apa saja yang ikut terpasang.

### 2. Pasang dan lihat isinya

```console
$ sudo apt-get install -y -qq sl >/dev/null 2>&1; dpkg -L sl | grep bin; dpkg -S /usr/games/sl
sl: /usr/games/sl
```

Dari paket ke file dan sebaliknya.

### 3. Verifikasi integritas

```console
$ dpkg -V sl | grep -v /usr/share/doc/; echo x | sudo tee -a /usr/games/sl >/dev/null; dpkg -V sl | grep -v /usr/share/doc/
??5??????   /usr/games/sl
```

Sebelum diubah tidak ada output. Sesudahnya `5` menandakan checksum berbeda. Dokumentasi disaring karena image container memang tidak memasangnya.

### 4. Pulihkan lalu hapus

```console
$ sudo apt-get install -y -qq --reinstall sl >/dev/null 2>&1; dpkg -V sl | grep -v /usr/share/doc/ || echo utuh; sudo apt-get purge -y -qq sl >/dev/null 2>&1; dpkg -s sl 2>&1 | head -1
utuh
dpkg-query: package 'sl' is not installed and no information is available
```

Pasang ulang mengembalikan file asli.

## Interpretasi

Paket mencatat checksum setiap file. Verifikasi menemukan perubahan, dan sumber tepercaya (repository bertanda tangan) mengembalikannya.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Unable to locate package` | `sudo apt update`, pastikan komponen `universe` aktif. |
| `Could not get lock` | Tunggu proses apt lain selesai. |

## Pembersihan

`sudo apt autoremove` (baca daftarnya sebelum menyetujui).

## Pertanyaan evaluasi

1. Apa yang tidak dapat dideteksi `dpkg -V` bila penyerang memiliki root?
2. Apa beda `remove` dan `purge`?

<details><summary>Pembahasan</summary>

1. Basis data checksum di `/var/lib/dpkg/info` juga dapat diubah, sehingga perlu baseline di luar host.
2. `purge` juga menghapus file konfigurasi sistem milik paket.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Simulasi | `-s` dijalankan sebelum memasang | 3 |
| Verifikasi | Penanda `5` dijelaskan | 4 |
| Bersih | Paket tidak lagi terpasang | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
