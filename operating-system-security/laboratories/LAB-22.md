---
description: "Mengamati dan menghentikan proses sendiri"
labId: LAB-22
moduleRef: M22
labOs: "PowerShell (Windows)"
labLevel: intermediate
minutes: 40
verified: tested
---

# LAB-22 — Proses, layanan, dan Event Log

**Diuji** pada 2026-12-24 di Windows 11. Output di bawah adalah rekaman; nama komputer dan akun disamarkan.

## Informasi lab

| | |
|---|---|
| ID | LAB-22 |
| Sistem operasi | PowerShell (Windows) |
| Tingkat | intermediate |
| Perkiraan waktu | 40 menit |
| Alat | Windows PowerShell 5.1 |
| Dataset | Proses latihan sendiri, log System (hanya dibaca) |
| Prasyarat | LAB-20. Tidak memerlukan Administrator |

## Tujuan

- Mengamati dan menghentikan proses sendiri.
- Memeriksa layanan tanpa mengubahnya.
- Meringkas event dengan FilterHashtable.

## Langkah

### 1. Proses latihan

```powershell
PS C:\LatihanOS> $p = Start-Process ping.exe -ArgumentList '-n 60 127.0.0.1' -WindowStyle Hidden -PassThru; Start-Sleep 1
>> Get-CimInstance Win32_Process -Filter "ProcessId=$($p.Id)" | Format-List Name, CommandLine, ExecutablePath
>> Stop-Process -Id $p.Id; $p.WaitForExit(); "berakhir: $($p.HasExited)"
Name           : PING.EXE
CommandLine    : "C:\Windows\System32\PING.EXE" -n 60 127.0.0.1
ExecutablePath : C:\Windows\System32\PING.EXE

berakhir: True
```

Proses dihentikan lewat object yang Anda buat, bukan lewat nama, sehingga proses `ping` lain tidak terkena.

### 2. Periksa tanda tangan program sistem

```powershell
PS C:\LatihanOS> Get-AuthenticodeSignature C:\Windows\System32\svchost.exe | Select-Object Status, @{n='Penerbit';e={ $_.SignerCertificate.Subject.Split(',')[0] }}
Status Penerbit
------ --------
 Valid CN=Microsoft Windows
```

`Valid` berarti file cocok dengan tanda tangan penerbitnya.

### 3. Layanan

```powershell
PS C:\LatihanOS> Get-CimInstance Win32_Service -Filter "Name='EventLog'" | Format-List Name, State, StartMode, StartName; (Get-Service EventLog).DependentServices.Count -ge 0
Name      : EventLog
State     : Running
StartMode : Auto
StartName : NT AUTHORITY\LocalService

True
```

Akun `LocalService` memiliki hak lebih kecil daripada `LocalSystem`.

### 4. Event layanan

```powershell
PS C:\LatihanOS> Get-WinEvent -FilterHashtable @{ LogName = 'System'; ProviderName = 'Microsoft-Windows-Kernel-General'; Id = 12 } -MaxEvents 1 | Select-Object Id, ProviderName, LevelDisplayName, LogName | Format-List
Id               : 12
ProviderName     : Microsoft-Windows-Kernel-General
LevelDisplayName : Information
LogName          : System
```

Event 12 mencatat sistem operasi dimulai. Provider dan ID selalu dibaca bersama.

```powershell
PS C:\LatihanOS> try { Get-WinEvent -LogName Security -MaxEvents 1 -ErrorAction Stop } catch { $_.Exception.Message }
>> try { Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625 } -MaxEvents 1 -ErrorAction Stop } catch { $_.Exception.Message }
Attempted to perform an unauthorized operation.
No events were found that match the specified selection criteria.
```

Dijalankan tanpa Administrator. Perhatikan pesan kedua: "tidak ada event" padahal penyebabnya bisa hak akses. Hasil kosong bukan bukti tidak ada kejadian.

## Interpretasi

Tiga sumber saling melengkapi: proses (apa yang berjalan), layanan (apa yang seharusnya berjalan), dan event (apa yang terjadi). Kesimpulan yang baik mengutip minimal dua di antaranya.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `No events were found` | Tidak ada kejadian yang cocok; perlebar rentang atau periksa provider. |
| Field kosong pada proses | Proses milik akun lain membutuhkan terminal elevated. |

## Pembersihan

Tidak ada. Proses latihan sudah berhenti.

## Pertanyaan evaluasi

1. Mengapa memakai `FilterHashtable`, bukan `Where-Object`?
2. `svchost.exe` ditemukan di `C:\Users\Public`. Apa langkah Anda?

<details><summary>Pembahasan</summary>

1. Penyaringan dilakukan layanan log sehingga jauh lebih sedikit data yang dibaca.
2. Jangan langsung menyimpulkan atau menghapus. Catat hash, tanda tangan, induk, command line, dan koneksi, lalu eskalasi sesuai prosedur.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Proses | Dihentikan melalui PID sendiri | 3 |
| Event | Provider dan ID disebut | 4 |
| Sikap | Penolakan akses tidak diakali | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
