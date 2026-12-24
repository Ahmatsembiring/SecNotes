---
description: "NTFS, FAT32, exFAT, serta padanan konsep yang membantu dan yang menyesatkan."
moduleId: M18
---

# Filesystem Windows dan perbandingan dengan Linux

## NTFS, FAT32, dan exFAT

| | NTFS | FAT32 | exFAT |
|---|---|---|---|
| Permission (ACL) | Ya | Tidak | Tidak |
| Journaling | Ya | Tidak | Tidak |
| Ukuran file maksimum | Sangat besar | 4 GB − 1 byte | Sangat besar |
| Cocok untuk | Disk Windows | Partisi EFI, perangkat lama | USB dan kartu memori lintas sistem |

NTFS menyimpan metadata di **MFT** (*Master File Table*), mirip tabel inode. Fitur lain: kompresi, EFS, hard link, junction, *Volume Shadow Copy*, dan **alternate data stream** (`file:stream`), yang antara lain menyimpan penanda asal internet `Zone.Identifier`.

Menyalin file ke USB FAT32 atau exFAT menghilangkan ACL-nya.

## Padanan konsep

| Linux | Windows | Perbedaan yang perlu diingat |
|---|---|---|
| `/` satu pohon | `C:`, `D:` per volume | Windows juga dapat memasang volume ke folder |
| `/etc` file teks | Registry + file | Registry tidak dapat di-`diff` semudah teks; ekspor dulu |
| root (UID 0) | Administrator, `SYSTEM` | Administrator masih dibatasi UAC; `SYSTEM` adalah akun OS |
| UID/GID | SID | SID unik dan tidak dipakai ulang |
| `rwx` + ACL opsional | ACL selalu ada | Windows mengenal *deny* eksplisit dan pewarisan dinamis |
| `sudo` | UAC, *Run as administrator* | UAC memakai token kedua milik akun yang sama |
| systemd | Service Control Manager | Penjadwalan ditangani Task Scheduler |
| journald / syslog | Event Log | Event Log terstruktur dengan Event ID |
| Sinyal | Tidak ada padanan langsung | `taskkill` tanpa `/f` hanya meminta jendela menutup |
| Program SUID | Tidak ada | Tugas berhak tinggi dikerjakan layanan |
| Bash: teks | PowerShell: object | Lihat [Windows PowerShell](../../windows/powershell/INDEX.md) |
| Huruf besar/kecil dibedakan | Tidak dibedakan (dipertahankan) | `Data.txt` dan `data.txt` adalah file yang sama |
| File terbuka dapat dihapus | Umumnya terkunci | Karena itu pembaruan Windows lebih sering butuh restart |

## Akhir baris

Windows memakai CRLF, Linux LF. Skrip Bash yang disimpan dengan CRLF gagal dengan `bad interpreter: /bin/bash^M`. Perbaiki dengan `sed -i 's/\r$//' skrip.sh` dan setel editor ke LF.

## Memulihkan file sistem

Urutannya: periksa disk ([`chkdsk`](../../command-reference/cmd/chkdsk.md) `/scan`), perbaiki component store ([`dism`](../../command-reference/cmd/dism.md) `/RestoreHealth`), lalu file sistem ([`sfc`](../../command-reference/cmd/sfc.md) `/scannow`). `sfc` mengambil salinan dari component store, sehingga menjalankannya lebih dulu saat store rusak tidak membantu.

## Coba jelaskan kembali

Seorang rekan Linux berkata "Administrator di Windows sama saja dengan root". Jelaskan dua hal yang membuat pernyataan itu tidak tepat.

## Referensi

- [NTFS overview](https://learn.microsoft.com/en-us/windows-server/storage/file-server/ntfs-overview)
- [File system functionality comparison](https://learn.microsoft.com/en-us/windows/win32/fileio/filesystem-functionality-comparison)
