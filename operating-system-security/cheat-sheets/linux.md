---
description: "Command harian Linux dalam satu halaman."
---

# Cheat Sheet Linux

Ringkasan untuk mengingat, bukan pengganti dokumentasi. Klik nama command untuk parameter, risiko, dan contoh.

## Navigasi dan file

| Command | Kegunaan |
|---|---|
| [`ls -lah`](../command-reference/linux/ls.md) | Isi direktori lengkap, ukuran terbaca |
| [`find . -type f -mtime -1`](../command-reference/linux/find.md) | File yang berubah 24 jam terakhir |
| [`cp -a src dst`](../command-reference/linux/cp.md) | Salin folder beserta atribut |
| [`rm -ri folder`](../command-reference/linux/rm.md) | Hapus dengan konfirmasi |
| [`ln -s target nama`](../command-reference/linux/ln.md) | Buat symbolic link |
| [`stat file`](../command-reference/linux/stat.md) | Metadata lengkap |

## Teks

| Command | Kegunaan |
|---|---|
| [`grep -rn pola folder`](../command-reference/linux/grep.md) | Cari teks beserta nomor baris |
| [`tail -F app.log`](../command-reference/linux/tail.md) | Ikuti log walaupun dirotasi |
| [`awk '{print $9}' log \| sort \| uniq -c \| sort -rn`](../command-reference/linux/awk.md) | Hitung nilai kolom ke-9 |
| [`sed 's/lama/baru/g' file`](../command-reference/linux/sed.md) | Ganti teks, tampilkan saja |
| [`jq '.server[].nama' file.json`](../command-reference/linux/jq.md) | Ambil nilai JSON |

## Pengguna dan permission

| Command | Kegunaan |
|---|---|
| [`id`](../command-reference/linux/id.md) | Identitas dan group |
| [`chmod 640 file`](../command-reference/linux/chmod.md) | Pemilik baca-tulis, group baca |
| [`chown user:group file`](../command-reference/linux/chown.md) | Ganti pemilik |
| [`getfacl file`](../command-reference/linux/getfacl.md) | Lihat ACL |
| [`sudo -l`](../command-reference/linux/sudo.md) | Hak sudo Anda |

## Proses dan layanan

| Command | Kegunaan |
|---|---|
| [`ps -eo pid,ppid,stat,pcpu,pmem,cmd --sort=-pcpu \| head`](../command-reference/linux/ps.md) | Proses pemakai CPU terbesar |
| [`kill PID`](../command-reference/linux/kill.md) | Minta berhenti dengan sopan |
| [`systemctl status nama`](../command-reference/linux/systemctl.md) | Keadaan layanan |
| [`journalctl -u nama -n 50 --no-pager`](../command-reference/linux/journalctl.md) | 50 log terakhir layanan |
| [`systemctl list-timers`](../command-reference/linux/systemctl.md) | Jadwal systemd |

## Jaringan

| Command | Kegunaan |
|---|---|
| [`ip -br addr`](../command-reference/linux/ip.md) | Alamat IP ringkas |
| [`ss -tlnp`](../command-reference/linux/ss.md) | Port yang mendengarkan |
| [`dig +short nama`](../command-reference/linux/dig.md) | Jawaban DNS |
| [`curl -I https://host`](../command-reference/linux/curl.md) | Header jawaban HTTP |

## Storage dan sistem

| Command | Kegunaan |
|---|---|
| [`df -h`](../command-reference/linux/df.md) | Ruang filesystem |
| [`du -xh --max-depth=1 /var \| sort -rh`](../command-reference/linux/du.md) | Folder terbesar |
| [`free -h`](../command-reference/linux/free.md) | Memori; baca kolom available |
| [`uptime`](../command-reference/linux/uptime.md) | Load average |
