---
description: "Pengguna aplikasi kepegawaian melapor halaman yang biasanya terbuka dalam satu detik kini membutuhkan lebih dari sepuluh detik."
caseId: K-01
caseOs: "Linux Server"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 01 — Server terasa lambat sejak pagi

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux Server | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Pengguna aplikasi kepegawaian melapor halaman yang biasanya terbuka dalam satu detik kini membutuhkan lebih dari sepuluh detik.

## Informasi awal

- Server 4 inti, RAM 8 GB, menjalankan aplikasi dan database.
- Tidak ada rilis aplikasi minggu ini.
- Keluhan mulai sekitar pukul 08.00 dan dialami semua pengguna.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Tuliskan tiga hipotesis dan cara membantahnya.
2. Command apa yang dijalankan pertama, dan mengapa?
3. Angka mana yang membedakan masalah CPU dari masalah disk?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Proses memakai CPU berlebihan | `uptime`, `top` | `us` tinggi dan load melebihi 4 |
| Kekurangan memori | `free -h`, `vmstat 1 5` | `available` kecil, `si`/`so` terus bergerak |
| Penyimpanan jenuh | `iostat -xz 1 3` | `await` dan `%util` tinggi |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ uptime
 09:12:40 up 41 days,  2 users,  load average: 11.80, 10.95, 8.40
$ vmstat 1 3
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  9      0 512340  88120 5210480    0    0 48210   320 2100 3900  6  4 12 78  0
$ iostat -xz 1 1
Device     r/s   rkB/s  r_await  w/s  wkB/s w_await  %util
sda      912.0 48210.0    38.10  4.0  320.0    4.20  99.60
$ ps -eo pid,stat,user,etime,cmd | grep ' D'
 8841 D    root     01:12:30 tar -czf /cadangan/harian.tar.gz /srv
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Load 11,8 pada 4 inti terlihat seperti masalah CPU, tetapi `us` hanya 6% sementara `wa` 78% dan sembilan proses menunggu I/O (`b`). Disk sibuk 99,6% dengan pembacaan 48 MB/s. Proses `tar` yang berjalan sejak sekitar 08.00 cocok dengan waktu keluhan.

**Akar permasalahan.** Backup harian yang seharusnya selesai sebelum jam kerja mulai lebih lambat karena data bertambah dan jadwalnya digeser, lalu memperebutkan disk dengan database.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Turunkan prioritas proses yang sedang berjalan: `ionice -c3 -p 8841` dan `renice 19 -p 8841`. Pengaruh `ionice` bergantung penjadwal I/O.
2. Pindahkan jadwal ke luar jam kerja dan gunakan backup bertahap dengan `rsync`.
3. Tulis hasil backup ke disk lain.

**Validasi.** `await` kembali di bawah 5 ms, halaman diuji dari komputer pengguna, dan jadwal malam berikutnya dipastikan selesai sebelum pukul 06.00.

**Dokumentasi hasil.** Catat waktu, dampak, bukti `vmstat`/`iostat`, akar masalah, dan tindakan pencegahan: alert bila backup melewati batas waktu.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md)
- [Memantau server](../linux-server/monitoring/pemantauan.md)
