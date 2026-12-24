---
description: "Mengumpulkan bukti sebelum memperbaiki"
labId: LAB-17
moduleRef: M17
labOs: "Linux dengan systemd"
labLevel: advanced
minutes: 45
verified: tested
---

# LAB-17 — Insiden kecil: layanan gagal karena disk penuh

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-17 |
| Sistem operasi | Linux dengan systemd |
| Tingkat | advanced |
| Perkiraan waktu | 45 menit |
| Alat | systemd, coreutils |
| Dataset | Volume latihan 16 MB |
| Prasyarat | LAB-08, LAB-10 |

## Tujuan

- Mengumpulkan bukti sebelum memperbaiki.
- Menelusuri dari gejala ke akar masalah.
- Memvalidasi dan mencatat.

## Langkah

Skenario: layanan `catat` menulis ke `/mnt/lab17`. Sejak pagi tidak ada catatan baru. Isi volume sudah dipenuhi file `debug.log`.

### 1. Rumuskan gejala

```console
$ sudo systemctl start catat; systemctl show catat -p Result,ExecMainStatus
Job for catat.service failed because the control process exited with error code.
See "systemctl status catat.service" and "journalctl -xeu catat.service" for details.
Result=exit-code
ExecMainStatus=1
```

Gagal, tetapi **mengapa** belum diketahui.

### 2. Kumpulkan bukti

```console
$ sudo journalctl -q -u catat -n 3 -o cat --no-pager | head -2
catat.service: Main process exited, code=exited, status=1/FAILURE
catat.service: Failed with result 'exit-code'.
```

Pesan dari skrip itu sendiri sudah menyebut penyebabnya.

### 3. Uji hipotesis

```console
$ df -h /mnt/lab17 | tail -1; df -i /mnt/lab17 | awk 'NR==2 {print "inode", $5}'; ls -lhS /mnt/lab17 | sed -n '2,3p'
/dev/loop2       11M   11M     0 100% /mnt/lab17
inode 1%
-rw-r--r-- 1 siswa siswa  10M Dec 24 04:29 debug.log
-rw-r--r-- 1 siswa siswa 656K Dec 24 04:29 debug2.log
```

Ruang habis, inode tidak. Satu file mendominasi.

### 4. Perbaiki akar masalah

```console
$ fuser /mnt/lab17/debug.log; rm /mnt/lab17/debug.log /mnt/lab17/debug2.log; sudo systemctl start catat; systemctl show catat -p Result; tail -1 /mnt/lab17/catat.log | wc -l
Result=success
1
```

`fuser` tanpa output: tidak ada proses yang memakai file itu. Layanan diuji ulang dengan cara yang sama.

## Interpretasi

Akar masalahnya bukan "disk penuh", melainkan log debug yang tumbuh tanpa rotasi dan tanpa pemantauan. Menghapus file memulihkan layanan; `logrotate` dan peringatan kapasitas mencegahnya terulang.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Setelah file dihapus `df` tetap penuh | Masih dibuka proses; `sudo lsof +L1`. |

## Pembersihan

`sudo umount /mnt/lab17; sudo rmdir /mnt/lab17; rm /tmp/l17.img; sudo rm /etc/systemd/system/catat.service /usr/local/bin/catat.sh; sudo systemctl daemon-reload`

## Pertanyaan evaluasi

1. Mengapa bukti dikumpulkan sebelum memulai ulang?
2. Tulis tindakan pencegahan yang konkret.

<details><summary>Pembahasan</summary>

1. Mulai ulang dapat memulihkan gejala sekaligus menghapus petunjuk penyebabnya.
2. Rotasi log dengan batas ukuran, matikan mode debug, dan peringatan berdasarkan laju pertumbuhan disk.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Bukti | Pesan log dan `df` dikutip | 4 |
| Akar masalah | Dibedakan dari gejala | 3 |
| Pencegahan | Dapat dilaksanakan dan diukur | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
