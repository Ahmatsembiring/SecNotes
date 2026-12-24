---
description: "Cara menyimpulkan bottleneck dari angka, bukan dari perasaan."
moduleId: M06
---

# Membaca CPU, memori, dan disk

## CPU: load dan pembagian waktu

Penjadwal kernel (EEVDF sejak 6.6) membagi waktu CPU secara adil menurut bobot *nice*. **Load average** menghitung proses yang berjalan, antre, dan yang menunggu I/O (`D`).

| Load ÷ jumlah inti | Arti |
|---|---|
| < 0,7 | Longgar |
| ≈ 1 | Penuh, belum tentu masalah |
| > 1 terus-menerus | Ada antrean |

Load tinggi belum tentu CPU. Lihat baris `%Cpu(s)` pada [`top`](../../command-reference/linux/top.md): `us`/`sy` tinggi berarti CPU sibuk, `wa` tinggi berarti menunggu disk.

## Memori: mengapa "free" selalu kecil

Setiap proses memiliki **memori virtual** sendiri, yang dipetakan kernel ke memori fisik per halaman (biasanya 4 KiB). Kernel memakai memori yang menganggur sebagai cache disk. Karena itu baca kolom **`available`**, bukan `free`.

**Swap** menampung halaman yang jarang dipakai. Terpakai itu wajar; yang berbahaya adalah lalu lintasnya: kolom `si`/`so` pada [`vmstat`](../../command-reference/linux/vmstat.md) yang terus tidak nol (*thrashing*).

Bila memori habis, **OOM killer** memilih dan mengakhiri proses:

```bash
journalctl -k -g 'out of memory|oom-kill'
```

## Disk

[`iostat`](../../command-reference/linux/iostat.md) `-xz 1` menampilkan `r_await`/`w_await`, yaitu waktu tunggu rata-rata per permintaan. Kapasitas (`df`) dan kecepatan (`iostat`) adalah dua masalah berbeda.

## Alur diagnosis 60 detik

| Langkah | Command | Pertanyaan |
|---|---|---|
| 1 | `uptime` | Beban naik atau turun? |
| 2 | `dmesg -T \| tail` | Ada kesalahan kernel atau OOM? |
| 3 | `vmstat 1 5` | Antre CPU (`r`), swap (`si/so`), atau I/O (`b`, `wa`)? |
| 4 | `free -h` | `available` cukup? |
| 5 | `iostat -xz 1 3` | Disk mana yang lambat? |
| 6 | `top` | Proses mana penyebabnya? |

Tulis hipotesis setelah langkah 3, lalu pakai sisanya untuk **membantah** hipotesis itu, bukan mencari pembenaran.

## Contoh interpretasi

> `load 9.1` pada 4 inti, `us 4`, `sy 3`, `wa 78`, `b = 7`.

CPU hampir tidak bekerja; tujuh proses menunggu disk. Menambah CPU tidak membantu. Lanjutkan dengan `iostat -xz` dan `pidstat -d 1` untuk mencari penulisnya.

## Membatasi, bukan hanya memantau

`MemoryMax=512M` dan `CPUQuota=50%` pada unit systemd membatasi satu layanan agar tidak menjatuhkan seluruh server. Ini adalah kontrol ketersediaan sekaligus keamanan.

## Referensi

- [Kernel: EEVDF Scheduler](https://docs.kernel.org/scheduler/sched-eevdf.html)
- [Kernel: Memory Management concepts](https://docs.kernel.org/admin-guide/mm/concepts.html)
- [systemd.resource-control(5)](https://man7.org/linux/man-pages/man5/systemd.resource-control.5.html)
