---
description: "Dari disk fisik, partisi, RAID, LVM, sampai filesystem dan mount point."
moduleId: M10
---

# Lapisan storage

```mermaid
flowchart LR
  D["Disk: sda, nvme0n1"] --> P["Partisi: sda3"] --> R["RAID / LUKS (opsional)"] --> L["LVM: PV → VG → LV"] --> F["Filesystem: ext4, XFS"] --> M["Mount point: /var"]
```

| Lapis | Tugas | Risiko bila salah |
|---|---|---|
| Partisi | Membagi disk (GPT) | Seluruh data di partisi tidak terbaca |
| RAID | Menahan kegagalan disk | Bukan backup |
| LUKS | Enkripsi | Kehilangan kunci berarti kehilangan data |
| LVM | Ukuran fleksibel, snapshot | Salah target menghapus volume |
| Filesystem | Menyimpan file | `mkfs` menghapus isi lama |

## RAID ringkas

| Level | Minimal disk | Menahan kegagalan | Kapasitas |
|---|---|---|---|
| 0 | 2 | Tidak ada | 100% |
| 1 | 2 | 1 disk (dua disk) | 50% |
| 5 | 3 | 1 disk | (n−1)/n |
| 6 | 4 | 2 disk | (n−2)/n |
| 10 | 4 | 1 per pasangan | 50% |

RAID melindungi dari **disk rusak**, bukan dari penghapusan, ransomware, atau kesalahan aplikasi: semua itu langsung ditulis ke semua disk.

## Memperluas LVM

Bila volume group masih memiliki ruang kosong:

```bash
sudo vgs                                  # VFree
sudo lvextend -r -L +10G /dev/ubuntu-vg/ubuntu-lv
df -h /
```

`-r` ikut memperbesar filesystem. Memperbesar umumnya aman dilakukan saat berjalan; mengecilkan berisiko dan tidak didukung XFS. Cadangkan lebih dulu untuk keduanya.

## Swap

Swap memberi ruang bernapas dan diperlukan untuk hibernasi. Bukan pengganti RAM. `swapon --show` menampilkan yang aktif.

## Latihan aman dengan image

Tidak perlu disk tambahan. File biasa dapat berperan sebagai disk:

```bash
truncate -s 256M disk.img                 # 1. "disk" kosong
mkfs.ext4 -L LATIHAN disk.img             # 2. filesystem
sudo mkdir -p /mnt/latihan
sudo mount -o loop,nosuid,nodev disk.img /mnt/latihan   # 3. pasang
findmnt /mnt/latihan                      # 4. verifikasi
sudo umount /mnt/latihan                  # 5. lepas
```

> [!CAUTION]
> `mkfs`, `fdisk`, `parted`, `dd`, dan `wipefs` menghapus data seketika. Sebelum menjalankannya pada perangkat sungguhan, cocokkan `lsblk -o NAME,SIZE,MODEL,SERIAL,MOUNTPOINTS`, baca ulang nama targetnya, dan pastikan backup dapat dipulihkan.

## Referensi

- [lvm(8)](https://man7.org/linux/man-pages/man8/lvm.8.html), [mke2fs(8)](https://man7.org/linux/man-pages/man8/mke2fs.8.html)
- [Kernel: md (RAID)](https://docs.kernel.org/admin-guide/md.html)
