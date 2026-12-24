---
description: "Pemantauan memberi tahu `/` terpakai 96% dan naik 2% per hari."
caseId: K-05
caseOs: "Linux Server"
caseRole: "System administrator"
caseLevel: intermediate
---

# Kasus 05 — Disk server hampir penuh

| Sistem | Peran Anda | Tingkat |
|---|---|---|
| Linux Server | System administrator | Intermediate |

> [!NOTE]
> Kasus fiktif. Output disusun mengikuti format alat yang sebenarnya (**simulasi**) dan bukan rekaman sistem nyata.

## Permasalahan

Pemantauan memberi tahu `/` terpakai 96% dan naik 2% per hari.

## Informasi awal

- Tidak ada gangguan yang dirasakan pengguna.
- Server menjalankan container dan mencatat log debug.
- Tersisa sekitar dua hari sebelum penuh.

## Tugas Anda

Tulis jawaban di **Catatan pribadi** pada halaman ini sebelum membuka bagian berikutnya.

1. Berapa waktu yang Anda miliki, dan bagaimana menghitungnya?
2. Urutkan sasaran pembersihan dari yang paling aman.
3. Mengapa menghapus file log yang sedang dipakai bisa sia-sia?

## Penyelidikan

<details><summary>Langkah 1: hipotesis dan data yang diperlukan</summary>

| Hipotesis | Pemeriksaan | Tanda yang mendukung |
|---|---|---|
| Log tumbuh tanpa rotasi | `du -xh --max-depth=1 /var` | `/var/log` besar |
| Image dan layer container | `docker system df` | Banyak *reclaimable* |
| File terhapus masih terbuka | `sudo lsof +L1` | Baris berukuran besar |

</details>

<details><summary>Langkah 2: hasil pemeriksaan (simulasi)</summary>

```console
$ sudo du -xh --max-depth=1 /var 2>/dev/null | sort -rh | head -4
38G	/var
21G	/var/lib
16G	/var/log
$ sudo lsof +L1
COMMAND  PID USER  FD  TYPE DEVICE   SIZE/OFF NLINK NODE NAME
java    2210  app  5w   REG    8,1 9663676416     0 8812 /var/log/app/debug.log (deleted)
$ docker system df
TYPE            TOTAL  ACTIVE  SIZE     RECLAIMABLE
Images          34     6       14.2GB   11.9GB (83%)
```

Berhenti sejenak: apa kesimpulan Anda, dan hipotesis mana yang gugur?

</details>

## Pembahasan

<details><summary>Langkah 3: interpretasi dan akar permasalahan</summary>

**Interpretasi.** Ada tiga sumber: log 16 GB, file terhapus 9 GB yang masih dipegang `java`, dan image tidak terpakai 11,9 GB. File terhapus tidak terlihat oleh `du`.

**Akar permasalahan.** Log debug aktif di produksi, dan seseorang menghapus file log tanpa meminta aplikasi membuka ulang.

</details>

<details><summary>Langkah 4: solusi, validasi, dan dokumentasi</summary>

**Solusi**

1. Mulai ulang aplikasi pada waktu yang disepakati untuk melepas 9 GB.
2. Hapus image tidak terpakai dengan `docker image prune` setelah membaca daftarnya. Jangan memakai `--volumes` tanpa memeriksa isinya.
3. Kembalikan tingkat log ke `INFO` dan pasang `logrotate`.

**Validasi.** `df -h` turun sesuai perkiraan dan laju kenaikan harian diamati selama tiga hari.

**Dokumentasi hasil.** Catat laju pertumbuhan, bukan hanya angka terakhir. Alert berdasarkan perkiraan hari tersisa lebih berguna.

</details>

## Nilai diri Anda

- [ ] Saya menulis hipotesis sebelum melihat data.
- [ ] Setiap hipotesis punya cara untuk dibantah.
- [ ] Saya membedakan gejala, pemicu, dan akar permasalahan.
- [ ] Validasi saya dilakukan dari sisi pengguna.

## Materi terkait

- [Kapasitas disk dan backup](../linux/storage/kapasitas-dan-backup.md)
- [Memantau server](../linux-server/monitoring/pemantauan.md)
