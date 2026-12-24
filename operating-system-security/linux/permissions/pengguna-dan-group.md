---
description: "UID, GID, format /etc/passwd, /etc/shadow, /etc/group, dan sudoers dengan data sintetis."
moduleId: M05
---

# Pengguna, group, dan file identitas

## Kernel mengenal angka, bukan nama

Setiap proses membawa UID, GID, dan daftar group tambahan. Nama hanya terjemahan dari `/etc/passwd` atau direktori seperti LDAP. File yang pemiliknya sudah dihapus tampil sebagai angka, misalnya `1005`. Bila UID itu diberikan lagi kepada orang baru, ia mewarisi file lama. Karena itu jangan memakai ulang UID.

| Rentang UID (umum) | Dipakai untuk |
|---|---|
| 0 | root |
| 1–999 | Akun sistem dan layanan |
| 1000+ | Pengguna biasa |

## Format file identitas

Semua contoh berikut **data sintetis**.

**`/etc/passwd`** dapat dibaca semua orang dan tidak berisi password:

```text
siswa:x:1001:1001:Siswa Latihan:/home/siswa:/bin/bash
└nama └1 └UID └GID └keterangan  └home       └shell login
```

Kolom kedua `x` berarti hash disimpan di `/etc/shadow`. Akun layanan memakai `/usr/sbin/nologin` agar tidak dapat login interaktif.

**`/etc/shadow`** hanya untuk root (`640 root:shadow`):

```text
siswa:$y$j9T$GARAMCONTOH$HASHCONTOHBUKANASLI:20446:0:90:14:::
└nama └hash (y = yescrypt)                   └terakhir diganti (hari sejak 1970)
                                                   └min └maks └peringatan
```

`!` atau `*` pada kolom hash berarti password tidak dapat dipakai. Akun itu mungkin masih dapat login dengan kunci SSH.

**`/etc/group`**:

```text
proyek:x:1010:siswa,budi
└nama    └GID └anggota tambahan
```

**`/etc/sudoers`** mengatur siapa boleh menjalankan apa. Selalu sunting dengan `visudo`, yang menolak sintaks salah:

```text
%operator  ALL=(root)  /usr/bin/systemctl restart nginx, /usr/bin/systemctl status nginx
└group     └host └sebagai └command yang diizinkan, path absolut
```

Izinkan command spesifik. Mengizinkan editor, shell, atau interpreter melalui sudo sama dengan memberi akses root penuh.

## Siklus hidup akun

| Tahap | Command | Catatan |
|---|---|---|
| Buat | `sudo adduser citra` | Debian/Ubuntu; di Fedora `useradd -m` lalu `passwd` |
| Tambah ke group | `sudo usermod -aG proyek citra` | **Tanpa `-a` group lain terhapus** |
| Tinjau | `id citra`, `getent group proyek` | Berlaku setelah login ulang |
| Nonaktifkan | `sudo usermod -L -e 1 citra` | Kunci password dan kedaluwarsakan akun; cabut juga kunci SSH |
| Hapus | `sudo deluser citra` | Setelah file dialihkan |

## Troubleshooting

- **Baru ditambahkan ke group tetapi tetap ditolak.** Keanggotaan dibaca saat login. Logout lalu login, atau `newgrp proyek`.
- **`is not in the sudoers file`.** Minta administrator menambahkan Anda ke group `sudo` (Debian) atau `wheel` (Red Hat). Kejadian ini tercatat di log.

## Relevansi keamanan

Audit rutin yang layak dilakukan pemilik sistem:

```bash
awk -F: '$3==0 {print $1}' /etc/passwd          # seharusnya hanya root
getent group sudo wheel                          # siapa administrator
sudo awk -F: '$2=="" {print $1}' /etc/shadow     # akun tanpa password
```

## Referensi

- [passwd(5)](https://man7.org/linux/man-pages/man5/passwd.5.html), [shadow(5)](https://man7.org/linux/man-pages/man5/shadow.5.html), [group(5)](https://man7.org/linux/man-pages/man5/group.5.html)
- [sudoers(5)](https://www.sudo.ws/docs/man/sudoers.man/)
