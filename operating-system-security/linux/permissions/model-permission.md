---
description: "Cara kernel memutuskan akses dan cara merancang folder bersama tanpa 777."
moduleId: M05
---

# Permission, ACL, dan bit khusus

## Algoritma keputusan

```mermaid
flowchart TD
  A["Proses meminta akses"] --> R{"UID 0?"}
  R -->|"ya"| Y["Diizinkan (kecuali dibatasi MAC, mount, atau capability)"]
  R -->|"tidak"| O{"Pemilik file?"}
  O -->|"ya"| O1["Pakai bit owner saja"]
  O -->|"tidak"| G{"Cocok ACL atau group?"}
  G -->|"ya"| G1["Pakai bit group atau ACL"]
  G -->|"tidak"| T["Pakai bit other"]
```

Hanya **satu** kelas yang dipakai. Pemilik file bermode `077` tidak dapat membacanya, walaupun orang lain bisa.

## Membaca dan menghitung mode

```text
-rwxr-x---   →  rwx = 4+2+1 = 7 | r-x = 4+1 = 5 | --- = 0  →  750
```

| Bit | Pada file | Pada direktori |
|---|---|---|
| `r` (4) | Membaca isi | Melihat daftar nama |
| `w` (2) | Mengubah isi | Membuat, menghapus, mengganti nama di dalamnya |
| `x` (1) | Menjalankan | Masuk dan mengakses isi |

Konsekuensi penting: hak **menghapus** file ditentukan oleh `w` pada direktori, bukan pada file. Dan membaca `/a/b/c.txt` memerlukan `x` di `/`, `/a`, dan `/a/b`. Periksa seluruh jalur dengan `namei -l /a/b/c.txt`.

Bentuk simbolik mengubah sebagian: `chmod g+w,o= file`. `umask 027` membuat file baru `640` dan direktori `750`.

| Mode | Cocok untuk |
|---|---|
| `600` | Kunci SSH, rahasia |
| `640` | Konfigurasi yang dibaca group layanan |
| `644` | Dokumen umum |
| `750` | Direktori aplikasi |
| `2770` | Folder kerja bersama satu group |

## Bit khusus

| Bit | Tanda | Arti |
|---|---|---|
| SUID (4000) | `rws` pada owner | Program berjalan dengan UID pemilik file. Contoh sah: `passwd` perlu menulis `/etc/shadow` |
| SGID (2000) | `rws` pada group | Program memakai group file. **Pada direktori**: file baru mewarisi group direktori |
| Sticky (1000) | `t` di akhir | Di direktori bersama, hanya pemilik yang boleh menghapus filenya (`/tmp`) |

Setiap program SUID root adalah permukaan serangan, sehingga jumlahnya dijaga minimal. Linux mengabaikan SUID pada skrip.

## Capabilities

Hak root dipecah menjadi puluhan bagian. `ping` tidak perlu menjadi root sepenuhnya; di laboratorium ia hanya memiliki satu capability:

```console
$ getcap -r /usr/bin 2>/dev/null
/usr/bin/ping cap_net_raw=ep
```

Layanan yang perlu membuka port di bawah 1024 cukup diberi `AmbientCapabilities=CAP_NET_BIND_SERVICE` pada unit systemd, bukan dijalankan sebagai root.

## Pola folder bersama yang benar

```bash
sudo groupadd proyek
sudo usermod -aG proyek siswa
sudo install -d -o root -g proyek -m 2770 /srv/proyek
sudo setfacl -d -m g:proyek:rwX /srv/proyek    # bawaan untuk file baru
```

SGID menjaga group tetap `proyek`; default ACL memastikan anggota lain dapat menulis walau `umask` pembuatnya `022`. Seorang auditor yang hanya perlu membaca cukup diberi `setfacl -m u:citra:rx`.

## Troubleshooting `Permission denied`

1. `id` — sebagai siapa Anda berjalan?
2. `namei -l PATH` — di tingkat mana `x` hilang?
3. `getfacl PATH` — adakah ACL dan `mask` yang membatasi?
4. `findmnt -T PATH` — apakah `ro` atau `noexec`?
5. `sudo ausearch -m avc -ts recent` atau `journalctl -k | grep -i apparmor` — apakah SELinux/AppArmor yang menolak?

`chmod 777` menghilangkan gejala dengan menghapus perlindungan. Temukan tingkat yang salah dan perbaiki tepat di situ.

## Relevansi keamanan

Prinsip *least privilege*: mulai dari tanpa akses, tambahkan yang terbukti diperlukan. Tinjau berkala file yang dapat ditulis semua orang: `find /srv -xdev -type f -perm -0002`.

## Referensi

- [credentials(7)](https://man7.org/linux/man-pages/man7/credentials.7.html), [acl(5)](https://man7.org/linux/man-pages/man5/acl.5.html), [capabilities(7)](https://man7.org/linux/man-pages/man7/capabilities.7.html)
