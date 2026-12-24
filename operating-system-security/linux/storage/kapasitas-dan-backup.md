---
description: "Mencari penyebab disk penuh dan membuat cadangan yang terbukti dapat dipulihkan."
moduleId: M10
---

# Kapasitas disk dan backup

## Disk penuh: tiga pemeriksaan

```bash
df -hT            # 1. filesystem mana yang penuh?
df -i             # 2. atau inode yang habis?
sudo du -xh --max-depth=1 /var | sort -h | tail   # 3. direktori mana?
```

`-x` menahan `du` di satu filesystem. Ulangi ke dalam direktori terbesar sampai ketemu.

| Temuan | Penyebab umum | Tindakan |
|---|---|---|
| `/var/log` besar | Log tidak dirotasi atau aplikasi melaporkan error berulang | Perbaiki penyebabnya, atur `logrotate` |
| Journal besar | Tanpa batas | `SystemMaxUse=` |
| `df` penuh, `du` kecil | File terhapus masih dibuka | `sudo lsof +L1`, mulai ulang layanan |
| Inode 100% | Jutaan file kecil (sesi, cache) | `find DIR -xdev -type f \| wc -l` |

Jangan langsung menghapus log: log itu mungkin satu-satunya bukti penyebabnya. Pindahkan atau kompres dulu.

## Backup: aturan 3-2-1

**Tiga** salinan, **dua** jenis media, **satu** di lokasi lain, ditambah satu yang tidak dapat diubah dari server (offline atau *immutable*).

| Istilah | Pertanyaan |
|---|---|
| RPO | Berapa banyak data yang boleh hilang? |
| RTO | Berapa lama boleh tidak tersedia? |

RPO 24 jam cukup dengan backup harian. RPO 5 menit membutuhkan replikasi atau arsip log transaksi.

## Backup kecil yang diverifikasi

```bash
tar -czf ~/cadangan/proyek-$(date +%F).tar.gz -C ~/latihan proyek
sha256sum ~/cadangan/*.tar.gz > ~/cadangan/SHA256SUMS
mkdir /tmp/uji && tar -xzf ~/cadangan/proyek-$(date +%F).tar.gz -C /tmp/uji
diff -r ~/latihan/proyek /tmp/uji/proyek && echo "pemulihan terbukti"
```

**Backup yang belum pernah dipulihkan hanyalah harapan.** Jadwalkan uji pemulihan, bukan hanya uji pembuatan.

## Relevansi keamanan

- Backup memuat semua rahasia sistem asalnya. Enkripsi dan batasi aksesnya.
- Penyerang ransomware mencari backup lebih dulu. Akun server tidak boleh dapat menghapus cadangannya sendiri.

## Referensi

- [df(1)](https://man7.org/linux/man-pages/man1/df.1.html), [du(1)](https://man7.org/linux/man-pages/man1/du.1.html), [tar(1)](https://man7.org/linux/man-pages/man1/tar.1.html)
- [CISA: Data Backup Options](https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf)
