---
description: "Membandingkan konfigurasi dengan baseline"
labId: LAB-25
moduleRef: OS25
labOs: "Linux dengan systemd"
labLevel: advanced
minutes: 50
verified: tested
---

# LAB-25 — Pemeriksaan baseline dan analisis artefak

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-25 |
| Sistem operasi | Linux dengan systemd |
| Tingkat | advanced |
| Perkiraan waktu | 50 menit |
| Alat | OpenSSH, systemd, coreutils |
| Dataset | Dataset latihan dan mesin latihan sendiri |
| Prasyarat | LAB-05, LAB-11, LAB-13 |

## Tujuan

- Membandingkan konfigurasi dengan baseline.
- Menilai pengerasan unit layanan.
- Menganalisis artefak tanpa menjalankannya.

## Langkah

Lab ini hanya membaca konfigurasi. Tidak ada perubahan pada sistem.

### 1. Periksa perlindungan kernel

```console
$ sysctl kernel.randomize_va_space kernel.dmesg_restrict fs.protected_hardlinks fs.protected_symlinks
kernel.randomize_va_space = 2
kernel.dmesg_restrict = 0
fs.protected_hardlinks = 1
fs.protected_symlinks = 1
```

`randomize_va_space = 2` berarti ASLR penuh.

### 2. Bandingkan SSH dengan baseline

```console
$ printf 'maxauthtries 4\npasswordauthentication no\npermitrootlogin no\nx11forwarding no\n' > baseline.txt; sudo sshd -T | grep -E "^($(cut -d' ' -f1 baseline.txt | paste -sd'|')) " | sort | diff baseline.txt -
1,4c1,4
< maxauthtries 4
< passwordauthentication no
< permitrootlogin no
< x11forwarding no
---
> maxauthtries 6
> passwordauthentication yes
> permitrootlogin without-password
> x11forwarding yes
```

Setiap baris `>` adalah penyimpangan yang perlu diperbaiki atau dijelaskan.

### 3. Program SUID dan file yang dapat ditulis siapa saja

```console
$ find /usr/bin /usr/sbin -perm -4000 -type f | sort; find /etc -xdev -type f -perm -0002 2>/dev/null | wc -l
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
0
```

Bandingkan daftar SUID dengan daftar bawaan distribusi. Angka kedua seharusnya 0.

### 4. Nilai pengerasan unit

```console
$ systemd-analyze security --no-pager latihan-app.service | tail -1; systemd-analyze security --no-pager latihan-app.service | grep '✗' | head -4 | cut -c1-105
→ Overall exposure level for latihan-app.service: 8.1 EXPOSED :-(
✗ RootDirectory=/RootImage=                                   Service runs within the host's root direc
✗ CapabilityBoundingSet=~CAP_SYS_TIME                         Service processes may change the system c
✗ PrivateDevices=                                             Service potentially has access to hardwar
✗ ProtectClock=                                               Service may write to the hardware clock o
```

Angka ini menunjukkan ruang perbaikan, bukan adanya kerentanan.

### 5. Artefak statis

```console
$ file proyek/src/sapa.sh proyek/.env.contoh; sha256sum proyek/src/sapa.sh; grep -nE '(PASSWORD|SECRET|TOKEN|KEY)=' -r proyek; stat -c '%a %n' proyek/.env.contoh
proyek/src/sapa.sh: Bourne-Again shell script, ASCII text executable
proyek/.env.contoh: ASCII text
926f9595b0de07a190ab5afe7d329fa022576e4398ac971eba51cb8ecdf272fb  proyek/src/sapa.sh
proyek/.env.contoh:2:APP_KEY=contoh-bukan-rahasia
644 proyek/.env.contoh
```

Tentukan tipe, catat hash, dan cari rahasia **sebelum** ada yang dijalankan.

## Interpretasi

Temuan yang baik memuat empat hal: nilai yang diharapkan, nilai yang ditemukan, risikonya, dan perbaikannya. Tidak semua penyimpangan harus diperbaiki, tetapi semuanya harus punya pemilik.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `sshd -T` meminta hak | Jalankan dengan `sudo`; perlu membaca kunci host. |

## Pembersihan

`rm baseline.txt`

## Pertanyaan evaluasi

1. Skor `systemd-analyze security` 8.1. Apakah layanan itu rentan?
2. Mengapa hash dicatat sebelum analisis?

<details><summary>Pembahasan</summary>

1. Tidak otomatis. Skor menilai pembatasan yang dipasang, bukan celah. Prioritaskan layanan yang terjangkau dari jaringan.
2. Untuk membuktikan artefak tidak berubah selama pemeriksaan dan untuk mencarinya di sumber intelijen.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Baseline | Semua penyimpangan disebut | 3 |
| Penilaian | Risiko dibedakan dari skor | 4 |
| Artefak | Diperiksa tanpa dijalankan | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
