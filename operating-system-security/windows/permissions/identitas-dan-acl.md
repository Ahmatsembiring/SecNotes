---
description: "Bagaimana Windows memutuskan boleh atau tidaknya sebuah akses."
moduleId: M21
---

# Identitas, token, dan ACL

```mermaid
flowchart LR
  L["Login"] --> T["Access token<br/>SID pengguna, SID group, privilege, integrity"]
  T --> P["Proses mewarisi token"]
  P --> R["Meminta akses ke objek"]
  O["Objek: security descriptor<br/>Owner, DACL, SACL"] --> R
  R --> H{"Security Reference Monitor"}
  H --> Y["Diizinkan"]
  H --> N["Ditolak"]
```

## SID dan token

**SID** adalah identitas sebenarnya, misalnya `S-1-5-21-…-1001`. Akun yang dihapus lalu dibuat ulang dengan nama sama memperoleh SID baru, sehingga tidak mendapat hak lama. SID yang dikenal luas: `S-1-5-18` (SYSTEM), `S-1-5-32-544` (Administrators), `S-1-1-0` (Everyone).

**Access token** dibuat saat login. Karena itu perubahan keanggotaan group baru berlaku setelah login ulang, sama seperti Linux.

## Akun lokal

| Jenis | Kegunaan |
|---|---|
| Standard user | Pekerjaan harian |
| Administrator | Hanya untuk perubahan sistem |
| `Administrator` bawaan | Nonaktif secara bawaan di Windows klien |
| Akun layanan (`LocalService`, `NetworkService`, virtual, gMSA) | Menjalankan layanan dengan hak minimum |

Latihan di terminal elevated, dengan akun yang Anda buat sendiri:

```powershell
$sandi = Read-Host 'Password latihan' -AsSecureString
New-LocalUser -Name latihan -Password $sandi -Description 'Akun latihan'
New-LocalGroup -Name ProyekLatihan
Add-LocalGroupMember -Group ProyekLatihan -Member latihan
Get-LocalGroupMember Administrators
# Pembersihan
Remove-LocalUser latihan; Remove-LocalGroup ProyekLatihan
```

## DACL dan SACL

**DACL** menentukan siapa boleh apa. **SACL** menentukan akses mana yang **dicatat**. Urutan evaluasi ACE:

1. Deny eksplisit
2. Allow eksplisit
3. Deny yang diwarisi
4. Allow yang diwarisi

Hak dari semua group digabungkan. *Allow* eksplisit mengalahkan *deny* warisan. Objek tanpa DACL sama sekali memberi akses penuh kepada semua orang; DACL kosong menolak semua orang.

| Hak dasar | Isi |
|---|---|
| Read | Membaca isi dan atribut |
| Read & execute | Read + menjalankan, menelusuri folder |
| Modify | Read & execute + menulis + menghapus |
| Full control | Modify + mengubah permission + mengambil kepemilikan |

Pengguna hampir selalu cukup diberi **Modify**, bukan Full control.

## NTFS dan share

Akses lewat jaringan melewati dua pemeriksaan, dan yang **paling ketat** berlaku.

| Share | NTFS | Hasil lewat jaringan | Hasil lokal |
|---|---|---|---|
| Read | Modify | Read | Modify |
| Full | Read | Read | Read |

Praktik umum: beri share `Authenticated Users: Change` atau `Full`, lalu atur ketat di NTFS, sehingga hanya ada satu tempat untuk diperiksa.

## Troubleshooting *Access is denied*

1. `whoami /groups` — apakah group yang dimaksud ada di token?
2. `icacls PATH` — adakah izin untuk group itu? Adakah deny?
3. Tab **Effective Access** di Advanced Security menghitung hasil akhirnya.
4. Lewat jaringan: `Get-SmbShareAccess -Name NAMA`.
5. File sedang dikunci? Pesannya berbeda: *being used by another process*.

## Referensi

- [How DACLs control access](https://learn.microsoft.com/en-us/windows/win32/secauthz/how-dacls-control-access-to-an-object)
- [Security identifiers](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/understand-security-identifiers)
- [Access tokens](https://learn.microsoft.com/en-us/windows/win32/secauthz/access-tokens)
