---
description: "Menyusun kartu inventaris satu halaman"
labId: LAB-12
moduleRef: M12
labOs: "Linux dengan systemd"
labLevel: fundamental
minutes: 25
verified: tested
---

# LAB-12 — Inventaris server

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-12 |
| Sistem operasi | Linux dengan systemd |
| Tingkat | fundamental |
| Perkiraan waktu | 25 menit |
| Alat | systemd, iproute2 |
| Dataset | Mesin latihan |
| Prasyarat | LAB-09 |

## Tujuan

- Menyusun kartu inventaris satu halaman.
- Menemukan layanan yang tidak perlu.
- Menentukan apa yang terbuka ke jaringan.

## Langkah

### 1. Identitas

```console
$ hostnamectl | grep -E 'hostname|Operating|Kernel|Virtual'; uptime -p; nproc; free -h | awk '/Mem/ {print "RAM", $2}'
 Static hostname: lab01
  Virtualization: wsl
Operating System: Ubuntu 24.04.5 LTS
          Kernel: Linux 6.18.33.2-microsoft-standard-WSL2
up 52 minutes
12
RAM 7.6Gi
```

Data dasar kartu inventaris.

### 2. Layanan yang berjalan

```console
$ systemctl list-units --type=service --state=running --no-pager --plain --no-legend | awk '{print $1}'
cron.service
dbus.service
getty@tty1.service
latihan-app.service
latihan-web.service
nginx.service
ssh.service
systemd-hostnamed.service
systemd-journald.service
systemd-logind.service
systemd-resolved.service
user@1001.service
user@1002.service
```

Untuk setiap baris, tuliskan mengapa layanan itu diperlukan.

### 3. Yang aktif saat boot tetapi tidak berjalan, dan sebaliknya

```console
$ systemctl is-enabled nginx cron ssh 2>&1 | paste -sd' '; systemctl is-active nginx cron ssh | paste -sd' '
disabled enabled disabled
active active active
```

Layanan aktif tetapi `disabled` akan hilang setelah reboot.

### 4. Permukaan jaringan

```console
$ ss -tlnH | awk '{print $4}' | grep -vE '^127\.|^\[::1\]' | sort -u
0.0.0.0:22
0.0.0.0:443
0.0.0.0:80
[::]:22
[::]:80
```

Hanya yang dapat dijangkau dari luar host.

### 5. Pembaruan tertunda

```console
$ apt list --upgradable 2>/dev/null | tail -n +2 | wc -l
5
```

Angka ini, bukan perasaan, menentukan jadwal pemeliharaan.

## Interpretasi

Kartu inventaris yang baik menjawab: server ini milik siapa, untuk apa, apa yang terbuka, dan kapan terakhir diperbarui. Layanan yang tidak dapat dijelaskan adalah kandidat untuk dihentikan.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Daftar port kosong | Tidak ada layanan yang terbuka ke jaringan; itu hasil yang sah. |

## Pembersihan

Tidak ada perubahan.

## Pertanyaan evaluasi

1. Layanan aktif tetapi `disabled`. Apa risikonya?
2. Mengapa port loopback disaring?

<details><summary>Pembahasan</summary>

1. Setelah reboot layanan tidak berjalan, sering baru diketahui saat gangguan.
2. Tidak dapat dijangkau dari luar, sehingga prioritas risikonya berbeda.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Kelengkapan | Identitas, layanan, port, pembaruan terisi | 5 |
| Analisis | Minimal satu temuan beserta alasan | 5 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
