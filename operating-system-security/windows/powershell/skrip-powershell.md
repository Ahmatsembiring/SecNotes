---
description: "Fungsi, try/catch, modul, kebijakan eksekusi, dan remoting secara konseptual."
moduleId: M20
---

# Skrip, kesalahan, dan execution policy

## Fungsi

```powershell
function Get-DiskRingkas {
    [CmdletBinding()]
    param(
        [ValidateRange(1, 100)]
        [int]$BatasPersen = 80
    )
    Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {
        $pakai = [math]::Round(100 * ($_.Size - $_.FreeSpace) / $_.Size, 1)
        [pscustomobject]@{
            Drive      = $_.DeviceID
            UkuranGB   = [math]::Round($_.Size / 1GB, 1)
            Terpakai   = $pakai
            Peringatan = $pakai -gt $BatasPersen
        }
    }
}
Get-DiskRingkas -BatasPersen 85
```

`[CmdletBinding()]` memberi parameter umum seperti `-Verbose`. `ValidateRange` menolak nilai salah sebelum fungsi berjalan. Kembalikan **object**, bukan teks berformat, agar hasilnya dapat disaring lagi.

## Menangani kesalahan

Sebagian besar kesalahan bersifat *non-terminating*: dicetak merah, skrip lanjut, dan `catch` **tidak** berjalan. Ubah menjadi *terminating*:

```powershell
try {
    Get-Item C:\LatihanOS\tidak-ada.txt -ErrorAction Stop
}
catch [System.Management.Automation.ItemNotFoundException] {
    Write-Warning "File tidak ditemukan: $($_.TargetObject)"
}
finally {
    # selalu berjalan: tutup file, hapus sementara
}
```

Program eksternal tidak melempar kesalahan; periksa `$LASTEXITCODE`.

## Execution policy

| Policy | Arti |
|---|---|
| `Restricted` | Tidak ada skrip (bawaan Windows klien) |
| `RemoteSigned` | Skrip dari internet harus ditandatangani (bawaan Windows Server) |
| `AllSigned` | Semua harus ditandatangani |

Urutan prioritas: MachinePolicy, UserPolicy, Process, CurrentUser, LocalMachine.

> [!IMPORTANT]
> Microsoft menyatakan execution policy **bukan batas keamanan**. Gunanya mencegah skrip berjalan tanpa sengaja. Kontrol yang sesungguhnya adalah App Control for Business atau AppLocker, hak akses minimum, dan pencatatan.

Untuk belajar: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. Hanya memengaruhi akun Anda.

## Modul

Modul adalah paket cmdlet. `Get-Module -ListAvailable` menampilkan yang terpasang; `Install-Module -Scope CurrentUser` mengambil dari PowerShell Gallery. Galeri itu terbuka untuk siapa saja, jadi periksa penerbit dan kode sebelum memasang.

## Remoting secara konseptual

`Enter-PSSession` dan `Invoke-Command` menjalankan command di komputer lain lewat WinRM (HTTP 5985 / HTTPS 5986) atau SSH. Hasilnya berupa object yang diserialisasi: property tersedia, method tidak. Autentikasi bawaan di domain adalah Kerberos. Batasi siapa yang boleh melakukannya, dan pertimbangkan *Just Enough Administration* (JEA) untuk memberi operator hanya cmdlet tertentu.

## Pencatatan

*Script Block Logging* mencatat isi skrip yang dijalankan (event 4104 di `Microsoft-Windows-PowerShell/Operational`). Ini sumber penting bagi SOC; karena itu jangan pernah menulis password di dalam skrip.

## Referensi

- [about_Execution_Policies](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies)
- [about_Try_Catch_Finally](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally)
- [about_Logging_Windows](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows)
