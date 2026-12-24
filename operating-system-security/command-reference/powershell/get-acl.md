---
command: "Get-Acl"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "User & permission"
description: "Membaca security descriptor file, folder, atau registry."
synopsis: "Get-Acl [[-Path] <String[]>] [-Audit]"
params: ["-Path", "-Audit"]
privilege: "Hak *Read permissions* pada objek"
verified: tested
equivalents:
  linux: "getfacl ; ls -l"
  cmd: "icacls"
spec:
  - { label: "Microsoft Learn: Get-Acl", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/get-acl" }
---

# Get-Acl — Membaca security descriptor file, folder, atau registry

Membaca security descriptor file, folder, atau registry.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Acl` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa pemilik dan izin dalam bentuk object untuk audit banyak folder.

## Cara kerja internal

Mengembalikan object keamanan berisi `Owner`, `Access` (daftar ACE), dan `Sddl`. `-Audit` ikut mengambil SACL dan memerlukan Administrator.

## Sintaks

```text
Get-Acl [[-Path] <String[]>] [-Audit]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Path` | Lokasi, termasuk `HKLM:\...`. |
| `-Audit` | Sertakan aturan audit. |

**Argument:** path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> (Get-Acl catatan.txt).Access | Select-Object IdentityReference, FileSystemRights, IsInherited | Format-Table -AutoSize
IdentityReference                           FileSystemRights IsInherited
-----------------                           ---------------- -----------
BUILTIN\Administrators                           FullControl        True
NT AUTHORITY\SYSTEM                              FullControl        True
BUILTIN\Users                    ReadAndExecute, Synchronize        True
NT AUTHORITY\Authenticated Users         Modify, Synchronize        True
```

Setiap baris adalah satu ACE.

## Membaca output

| Bagian output | Arti |
|---|---|
| `IdentityReference` | Pengguna atau group |
| `FileSystemRights` | Hak |
| `AccessControlType` | `Allow` atau `Deny` |
| `IsInherited` | Diwarisi dari induk |

## Exit code dan hak akses

- **Exit code:** Kesalahan bila path tidak ada atau tidak terbaca.
- **Hak akses:** Hak *Read permissions* pada objek.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira tampilan bawaan lengkap | Kolom `Access` terpotong; ambil property `.Access`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Hak tampil sebagai angka seperti `268435456` | Hak generik (`GENERIC_ALL`) yang belum dipetakan; umum pada entri khusus pewarisan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Membaca aman; `Set-Acl` mengubah izin. Simpan `Sddl` lama sebelum mengubah.
- **Relevansi keamanan:** Audit izin tulis terlalu luas pada folder bersama dan program.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `getfacl`, `ls -l` |
| Windows (Command Prompt) | `icacls` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan folder di `C:\LatihanOS` yang memberi hak tulis kepada `Users`.

<details><summary>Buka pembahasan latihan</summary>

`Get-ChildItem C:\LatihanOS -Directory -Recurse | Where-Object { (Get-Acl $_.FullName).Access | Where-Object { $_.IdentityReference -like '*Users' -and $_.FileSystemRights -match 'Write|Modify|FullControl' } }`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-acl
type: single
level: fundamental
question: "Property mana yang menunjukkan apakah sebuah izin berasal dari folder induk?"
options:
  - text: "`Owner`"
    why: "Pemilik objek."
  - text: "`AccessControlType`"
    why: "Allow atau Deny."
  - text: "`Sddl`"
    why: "Bentuk teks seluruh descriptor."
  - text: "`IsInherited`"
    correct: true
    why: "`True` berarti diwarisi."
ref: "Halaman Get-Acl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Acl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Acl](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/get-acl)
- Materi terkait: [modul](../../windows/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
