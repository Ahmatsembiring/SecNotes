---
description: "Membuat dan memasang filesystem tanpa menyentuh disk asli"
labId: LAB-10
moduleRef: M10
labOs: "Linux"
labLevel: intermediate
minutes: 40
verified: tested
---

# LAB-10 — Storage dengan image disk dan pemulihan backup

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-10 |
| Sistem operasi | Linux |
| Tingkat | intermediate |
| Perkiraan waktu | 40 menit |
| Alat | e2fsprogs, util-linux, tar |
| Dataset | Image 64 MB buatan sendiri |
| Prasyarat | LAB-02, akses sudo |

## Tujuan

- Membuat dan memasang filesystem tanpa menyentuh disk asli.
- Mengalami dan mendiagnosis disk penuh.
- Membuktikan backup dapat dipulihkan.

## Langkah

### 1. Siapkan "disk"

```console
$ truncate -s 64M disk.img; mkfs.ext4 -q -L LAB10 disk.img; file disk.img | cut -c1-90
disk.img: Linux rev 1.0 ext4 filesystem data, UUID=269815cd-7c58-4e9f-8d75-e063261cb2bf, v
```

File biasa berisi filesystem lengkap.

### 2. Pasang dengan opsi aman

```console
$ sudo mkdir -p /mnt/lab10; sudo mount -o loop,nosuid,nodev disk.img /mnt/lab10; sudo chown siswa: /mnt/lab10; findmnt -no SOURCE,FSTYPE,OPTIONS /mnt/lab10
/dev/loop0 ext4   rw,nosuid,nodev,relatime
```

Pastikan `nosuid,nodev` benar-benar aktif.

### 3. Penuhi disk

```console
$ cp -r proyek /mnt/lab10/; dd if=/dev/zero of=/mnt/lab10/besar.log bs=1M 2>&1 | grep -o 'No space left on device'; df -h /mnt/lab10
No space left on device
Filesystem      Size  Used Avail Use% Mounted on
/dev/loop0       56M   52M  444K 100% /mnt/lab10
```

Hanya image latihan yang penuh, bukan disk Anda.

### 4. Diagnosis dan perbaiki

```console
$ du -ah /mnt/lab10 2>/dev/null | sort -rh | sed -n '2,3p'; rm /mnt/lab10/besar.log; df --output=pcent /mnt/lab10
51M	/mnt/lab10/besar.log
24K	/mnt/lab10/proyek
Use%
  1%
```

Temukan penyebab terbesar, baru bertindak.

### 5. Backup dan buktikan

```console
$ tar -czf cad.tar.gz -C /mnt/lab10 proyek; mkdir uji; tar -xzf cad.tar.gz -C uji; diff -r proyek uji/proyek && echo "pemulihan terbukti"
pemulihan terbukti
```

Perbandingan dilakukan terhadap sumber asli.

## Interpretasi

Perbedaan antara backup yang ada dan backup yang berguna adalah langkah terakhir. `tar` berhasil tidak membuktikan isinya dapat dipakai.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `failed to setup loop device` | Container tanpa hak; gunakan WSL atau VM. |
| `target is busy` saat melepas | Keluar dari direktori itu: `cd ~`. |

## Pembersihan

`sudo umount /mnt/lab10 && sudo rmdir /mnt/lab10 && rm -r disk.img cad.tar.gz uji`

## Pertanyaan evaluasi

1. Mengapa memakai image, bukan `/dev/sdb`?
2. `df` 100% tetapi `du` kecil. Apa kemungkinannya?

<details><summary>Pembahasan</summary>

1. `mkfs` menghapus isi target seketika; image membatasi akibat salah ketik pada satu file.
2. File terhapus yang masih dibuka proses, atau data tertutup oleh mount di atasnya.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Keselamatan | Semua operasi pada image | 4 |
| Diagnosis | Penyebab dicari sebelum menghapus | 3 |
| Pemulihan | `diff -r` tanpa perbedaan | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
