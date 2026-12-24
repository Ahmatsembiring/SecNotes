---
description: "Kartu diagnosis cepat untuk masalah server yang paling umum."
moduleId: M17B
---

# Delapan gejala dan alur pemeriksaannya

Pakai sebagai titik awal, bukan pengganti metode. Studi kasus lengkap dengan data ada di [Pusat Studi Kasus](../../case-studies/INDEX.md).

## Server tidak merespons

| Periksa | Command | Bila gagal |
|---|---|---|
| Dari luar: jaringan | `ping`, `tracepath` | Jaringan atau host mati |
| Port SSH | `ssh -v`, `nc -zv HOST 22` | Refused: sshd; timeout: firewall/host |
| Konsol VM | Panel penyedia | Kernel panic, disk penuh, OOM |
| Setelah masuk | `uptime`, `journalctl -b -1 -e` | Penyebab sebelum mati |

**Validasi:** layanan menjawab dari luar, dan penyebab pada boot sebelumnya sudah diketahui.

## Disk penuh

`df -hT` → `df -i` → `sudo du -xh --max-depth=1 /var | sort -h` → `sudo lsof +L1`. Kosongkan ruang dari yang aman (cache paket: `sudo apt clean`; journal: `--vacuum-size`), lalu perbaiki sumber pertumbuhannya. **Validasi:** layanan yang gagal menulis kini berhasil, dan pertumbuhan terpantau.

## Service gagal berjalan

`systemctl status` → kode keluar → `journalctl -u NAMA -b -e` → `systemctl cat` → uji manual sebagai pengguna layanan. Penyebab umum: path salah (203), akun tidak ada (217), port sudah dipakai, konfigurasi tidak valid. **Validasi:** `is-active`, tidak ada restart berulang (`NRestarts`), dan fungsi berjalan.

## DNS tidak berfungsi

```bash
getent hosts www.contoh.example      # sudut pandang aplikasi
resolvectl status                    # server mana yang dipakai
dig @192.0.2.53 www.contoh.example   # tanya server itu langsung
dig @1.1.1.1 www.contoh.example      # bandingkan resolver lain
```

Resolver lain berhasil: masalah di resolver Anda. Semua `SERVFAIL`: masalah zona atau DNSSEC. `dig` benar tetapi `getent` salah: `/etc/hosts` atau `nsswitch.conf`.

## HTTP 503

Tentukan **siapa** yang menghasilkan 503: proxy atau aplikasi. Header `Server`, error log proxy, dan log aplikasi pada detik yang sama akan menjawab. Lanjutkan ke backend: hidup, jenuh, atau gagal ke database? **Validasi:** rasio 5xx kembali normal, bukan hanya satu permintaan berhasil.

## Database tidak dapat terhubung

| Pesan | Arah |
|---|---|
| Refused | Layanan mati atau `bind-address` lokal |
| Timeout | Firewall atau rute |
| Access denied / no pg_hba entry | Akun atau asal koneksi |
| Too many connections | Kebocoran koneksi aplikasi |

Uji dari server aplikasi memakai akun aplikasi, bukan dari server database memakai root.

## Penggunaan RAM meningkat

Bandingkan `available` beberapa waktu. Turun terus dan satu proses dengan RSS naik tanpa pernah turun menandakan kebocoran. Catat RSS berkala: `ps -o rss= -p PID`. Mulai ulang terjadwal dan `MemoryMax=` adalah penahan sementara; perbaikannya di aplikasi. Cache yang besar bukan kebocoran.

## Permission aplikasi salah

`systemctl show NAMA -p User` → `sudo -u AKUN test -w /path && echo bisa` → `namei -l /path` → `getfacl` → SELinux/AppArmor. Perbaiki di tingkat yang tepat. **Validasi:** fungsi berjalan dan tidak ada file yang dapat ditulis semua orang: `find /srv/app -perm -0002`.
