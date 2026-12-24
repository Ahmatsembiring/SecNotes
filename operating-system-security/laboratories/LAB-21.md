---
description: "Membaca ACL dan pewarisan"
labId: LAB-21
moduleRef: M21
labOs: "PowerShell (Windows)"
labLevel: intermediate
minutes: 35
verified: tested
---

# LAB-21 — Permission NTFS pada folder latihan

**Diuji** pada 2026-12-24 di Windows 11. Output di bawah adalah rekaman; nama komputer dan akun disamarkan.

## Informasi lab

| | |
|---|---|
| ID | LAB-21 |
| Sistem operasi | PowerShell (Windows) |
| Tingkat | intermediate |
| Perkiraan waktu | 35 menit |
| Alat | icacls, Get-Acl |
| Dataset | `C:\LatihanOS\rahasia` (dibuat pada lab) |
| Prasyarat | LAB-18, LAB-05. Tidak memerlukan Administrator |

## Tujuan

- Membaca ACL dan pewarisan.
- Memutus pewarisan dengan aman.
- Membuktikan hasil dan mengembalikan ACL.

## Langkah

### 1. Lihat keadaan awal

```powershell
PS C:\LatihanOS> New-Item -ItemType Directory rahasia -Force | Out-Null; Set-Content rahasia\catatan.txt 'data latihan'; (Get-Acl rahasia).Access | Select-Object IdentityReference, FileSystemRights, IsInherited | Format-Table -AutoSize
IdentityReference                           FileSystemRights IsInherited
-----------------                           ---------------- -----------
BUILTIN\Administrators                           FullControl        True
NT AUTHORITY\SYSTEM                              FullControl        True
BUILTIN\Users                    ReadAndExecute, Synchronize        True
NT AUTHORITY\Authenticated Users         Modify, Synchronize        True
NT AUTHORITY\Authenticated Users                  -536805376        True
```

Semua entri diwarisi dari folder induk. Perhatikan siapa saja yang mendapat akses.

### 2. Simpan ACL sebelum mengubah

```powershell
PS C:\LatihanOS> icacls rahasia /save acl-awal.txt /t
processed file: rahasia
processed file: rahasia\catatan.txt
Successfully processed 2 files; Failed processing 0 files
```

Catatan keadaan awal disiapkan sebelum ada perubahan.

### 3. Batasi hanya untuk Anda dan Administrator

```powershell
PS C:\LatihanOS> icacls rahasia /grant:r "${env:USERNAME}:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" | Out-Null; icacls rahasia /inheritance:r | Out-Null; icacls rahasia
rahasia NT AUTHORITY\SYSTEM:(OI)(CI)(F)
        BUILTIN\Administrators:(OI)(CI)(F)
        PC-LATIHAN\siswa:(OI)(CI)(F)

Successfully processed 1 files; Failed processing 0 files
```

Izin eksplisit ditambahkan **sebelum** pewarisan diputus, sehingga Anda tidak kehilangan akses. SID dipakai agar berlaku di semua bahasa Windows.

### 4. Periksa anaknya

```powershell
PS C:\LatihanOS> (Get-Acl rahasia\catatan.txt).Access | Select-Object IdentityReference, IsInherited | Format-Table -AutoSize
IdentityReference      IsInherited
-----------------      -----------
NT AUTHORITY\SYSTEM           True
BUILTIN\Administrators        True
PC-LATIHAN\siswa             True
```

File di dalamnya mewarisi aturan baru.

### 5. Kembalikan

```powershell
PS C:\LatihanOS> icacls rahasia /reset /t; (Get-Acl rahasia).Access.IsInherited | Sort-Object -Unique
processed file: rahasia
processed file: rahasia\catatan.txt
Successfully processed 2 files; Failed processing 0 files
True
```

`True` saja berarti semua entri kembali berasal dari warisan. `/reset` cocok karena keadaan awal memang seluruhnya warisan. Untuk ACL yang lebih rumit pakai `icacls . /restore acl-awal.txt` di terminal elevated; saat diuji tanpa Administrator, command itu ditolak dengan *Not all privileges or groups referenced are assigned to the caller*.

## Interpretasi

Yang dicabut adalah akses *Users* dan *Authenticated Users*, tanpa satu pun *deny*. Tidak memberi izin lebih mudah dipelihara daripada melarang.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Anda kehilangan akses | Pemilik tetap dapat mengubah DACL: `icacls rahasia /reset /t`. |
| `No mapping between account names` | Nama group berbeda menurut bahasa; gunakan SID. |

## Pembersihan

`Remove-Item rahasia, acl-awal.txt -Recurse`

## Pertanyaan evaluasi

1. Mengapa urutan `grant` lalu `inheritance:r` penting?
2. Apa arti `(OI)(CI)`?

<details><summary>Pembahasan</summary>

1. Bila pewarisan diputus lebih dulu, DACL menjadi kosong dan semua akses hilang.
2. Object inherit dan container inherit: izin diwariskan ke file dan subfolder.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Rollback | ACL disimpan sebelum diubah | 4 |
| Penerapan | Hanya tiga identitas tersisa | 3 |
| Penjelasan | Pewarisan dijelaskan | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
