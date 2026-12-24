---
description: "Menjalankan tugas berkala yang dapat dipantau dan tidak bertumpuk."
moduleId: M08
---

# Penjadwalan: cron dan systemd timer

## Perbandingan

| | cron | systemd timer |
|---|---|---|
| Penulisan | Satu baris | Dua unit |
| Log | Harus dialihkan sendiri | Otomatis di journal |
| Jadwal terlewat saat mati | Hilang | `Persistent=true` mengejarnya |
| Tumpang tindih | Mungkin; perlu `flock` | Tidak, satu unit satu instance |
| Batas resource | Tidak ada | Semua opsi systemd |

Cron cocok untuk tugas pribadi sederhana. Timer cocok untuk tugas server yang harus dapat diaudit.

## Contoh timer

```ini
# /etc/systemd/system/laporan.service
[Unit]
Description=Laporan kesehatan harian

[Service]
Type=oneshot
User=siswa
ExecStart=/home/siswa/skrip/laporan-kesehatan.sh
```

```ini
# /etc/systemd/system/laporan.timer
[Unit]
Description=Jalankan laporan setiap hari kerja pukul 06.30

[Timer]
OnCalendar=Mon..Fri 06:30
Persistent=true
RandomizedDelaySec=2m

[Install]
WantedBy=timers.target
```

```bash
systemd-analyze calendar 'Mon..Fri 06:30'     # validasi jadwal
sudo systemctl daemon-reload
sudo systemctl enable --now laporan.timer     # yang diaktifkan timer-nya
systemctl list-timers laporan.timer
sudo systemctl start laporan.service          # uji sekarang juga
```

## Menulis cron yang tahan uji

```text
PATH=/usr/local/bin:/usr/bin:/bin
MAILTO=""
30 2 * * * flock -n /run/lock/cadangan.lock /home/siswa/skrip/cadangan.sh >> /home/siswa/log/cadangan.log 2>&1
```

`flock -n` membatalkan bila tugas sebelumnya masih berjalan.

## Troubleshooting tugas yang tidak berjalan

1. Apakah penjadwalnya hidup? `systemctl status cron` atau `systemctl list-timers`.
2. Apakah tugas dipicu? `journalctl -u cron --since today`.
3. Apakah lingkungannya sama? Uji dengan `env -i HOME=$HOME PATH=/usr/bin:/bin /bin/sh -c '...'`.
4. Apakah zona waktunya benar? `timedatectl`.

## Relevansi keamanan

Tugas terjadwal berjalan tanpa pengawasan, sering sebagai root. Skrip dan direktorinya tidak boleh dapat ditulis pengguna lain. Masukkan `/etc/cron.*`, `/var/spool/cron`, dan unit timer ke pemeriksaan integritas, dan pastikan setiap entri memiliki pemilik yang jelas.

## Referensi

- [systemd.timer(5)](https://man7.org/linux/man-pages/man5/systemd.timer.5.html), [systemd.time(7)](https://man7.org/linux/man-pages/man7/systemd.time.7.html), [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5.html)
