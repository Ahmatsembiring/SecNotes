---
description: "Fungsi, isi, permission, dan relevansi keamanan setiap direktori utama."
moduleId: M02
---

# Peta direktori Linux

Semua file Linux berada dalam **satu pohon** yang berakar di `/`, termasuk disk tambahan dan perangkat. Tidak ada drive `C:` atau `D:`. Susunannya mengikuti *Filesystem Hierarchy Standard* (FHS).

## Direktori sistem

| Direktori | Fungsi dan isi | Permission umum | Relevansi keamanan |
|---|---|---|---|
| `/` | Akar seluruh pohon | `755 root` | Penuh di sini berarti sistem terganggu |
| `/bin`, `/sbin` | Program dasar; kini tautan ke `/usr/bin` dan `/usr/sbin` | tautan | Program di sini harus milik paket |
| `/usr` | Program, pustaka, dan dokumentasi dari paket | `755 root` | Idealnya tidak pernah ditulis selain oleh package manager |
| `/etc` | Konfigurasi sistem berbentuk teks | `755`, beberapa file `640` | Target audit utama; simpan versinya |
| `/boot` | Kernel, initramfs, GRUB | `755` atau `700` | Perubahan di luar pembaruan harus dijelaskan |
| `/root` | Home milik root | `700` | Tidak boleh terbaca pengguna lain |
| `/home` | Home pengguna | `750` di Ubuntu | Berisi kunci SSH dan data pribadi |
| `/opt` | Aplikasi pihak ketiga | `755 root` | Sering luput dari pembaruan |

## Data yang berubah

| Direktori | Fungsi dan isi | Permission umum | Relevansi keamanan |
|---|---|---|---|
| `/var` | Data yang bertambah: cache, database, antrean | `755 root` | Pisahkan partisinya agar tidak memenuhi `/` |
| `/var/log` | Log sistem dan layanan | `775 root:syslog`, file `640` | Sumber bukti; batasi hak baca dan kirim salinannya |
| `/tmp` | File sementara semua pengguna | `1777` | Dapat ditulis semua orang; pasang `nosuid,nodev` |
| `/run` | Data runtime sejak boot: PID, soket | `755 root`, tmpfs | Hilang saat reboot |

## Direktori virtual dan titik pasang

| Direktori | Mekanisme | Contoh berguna | Relevansi keamanan |
|---|---|---|---|
| `/proc` | Dibuat kernel saat dibaca; tidak memakai disk | `/proc/loadavg`, `/proc/PID/exe` | Mengungkap command line proses |
| `/sys` | Antarmuka perangkat dan driver | `/sys/class/net` | Beberapa file mengubah perilaku kernel |
| `/dev` | Perangkat sebagai file | `/dev/sda`, `/dev/null` | Hak baca `/dev/sda` berarti membaca seluruh disk |
| `/mnt` | Pemasangan manual sementara | `/mnt/cadangan` | Periksa opsi mount |
| `/media` | Media lepas yang dipasang otomatis | `/media/siswa/USB` | Media asing: gunakan `noexec` |

Mengapa ukuran file di `/proc` selalu 0? Karena isinya dibuat saat Anda membacanya:

```console
$ cat /proc/loadavg
0.00 0.04 0.09 1/408 4617
```

## Path absolut dan relatif

Path **absolut** dimulai dari `/` dan selalu menunjuk tempat yang sama. Path **relatif** dihitung dari direktori kerja. `.` berarti di sini, `..` berarti induk, `~` berarti home.

Di dalam skrip dan cron gunakan path absolut, karena direktori kerjanya belum tentu seperti yang Anda bayangkan.

## File tersembunyi

Nama yang diawali titik tidak ditampilkan `ls` biasa. Ini hanya **kesepakatan tampilan**, bukan perlindungan. Gunakan `ls -A` untuk melihatnya; di sinilah `.ssh`, `.bashrc`, dan `.env` berada.

## Troubleshooting

| Gejala | Kemungkinan | Pemeriksaan |
|---|---|---|
| `No such file or directory` padahal file ada | Direktori kerja salah, atau nama berspasi/berbeda huruf besar | `pwd`, `ls -b` |
| `No space left on device` tetapi `df -h` longgar | Inode habis | `df -i` |
| File hilang setelah reboot | Disimpan di `/tmp` atau `/run` | Pindahkan ke `/var/lib` atau home |

## Referensi

- [hier(7)](https://man7.org/linux/man-pages/man7/hier.7.html)
- [Filesystem Hierarchy Standard 3.0](https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html)
- [proc(5)](https://man7.org/linux/man-pages/man5/proc.5.html)
