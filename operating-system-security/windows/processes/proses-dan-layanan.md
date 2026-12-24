---
description: "Dari Task Manager sampai Process Monitor, dan cara menelusuri layanan gagal."
moduleId: M22
---

# Memantau proses dan layanan Windows

## Memilih alat

| Pertanyaan | Alat |
|---|---|
| Apa yang memakai CPU/RAM sekarang? | Task Manager |
| Proses mana yang memakai disk atau jaringan? File mana? | Resource Monitor (`resmon`) |
| Siapa induk proses ini? DLL dan handle apa yang dibuka? | Process Explorer (Sysinternals) |
| File, registry, atau proses apa yang gagal diakses program ini? | Process Monitor (Sysinternals) |
| Bagaimana kecenderungannya selama satu jam? | Performance Monitor (`perfmon`) |

Unduh Sysinternals hanya dari `learn.microsoft.com/sysinternals` atau `live.sysinternals.com`.

## Task Manager: kolom yang layak diaktifkan

Tab **Details** → klik kanan judul kolom → *PID*, *User name*, *Command line*, *Elevated*, *Image path name*. Dengan kolom ini Task Manager sudah menjawab sebagian besar pertanyaan awal.

*Memory* menampilkan memori privat yang sedang aktif; *Commit size* menunjukkan total yang dijanjikan kepada proses dan lebih berguna untuk mencari kebocoran.

## Proses sistem yang wajar

| Proses | Lokasi | Induk | Jumlah |
|---|---|---|---|
| `System` | — (PID 4) | — | 1 |
| `lsass.exe` | `C:\Windows\System32` | `wininit.exe` | 1 |
| `services.exe` | `C:\Windows\System32` | `wininit.exe` | 1 |
| `svchost.exe` | `C:\Windows\System32` | `services.exe` | Banyak |
| `explorer.exe` | `C:\Windows` | — | 1 per pengguna |

Penyimpangan (lokasi lain, ejaan mirip seperti `scvhost.exe`, induk tidak lazim) adalah alasan untuk **memeriksa**, belum bukti.

```powershell
Get-CimInstance Win32_Process -Filter "Name='svchost.exe'" |
  Select-Object ProcessId, ParentProcessId, ExecutablePath, CommandLine -First 3
Get-AuthenticodeSignature C:\Windows\System32\svchost.exe | Select-Object Status, SignerCertificate
```

## Process Monitor secara efisien

1. Tekan Ctrl+E untuk berhenti merekam, lalu Ctrl+X untuk mengosongkan.
2. Pasang filter: *Process Name is* programanda.exe.
3. Mulai merekam, ulangi masalahnya, hentikan.
4. Cari kolom *Result* selain `SUCCESS`: `ACCESS DENIED`, `NAME NOT FOUND`, `PATH NOT FOUND`.

`NAME NOT FOUND` sering normal, karena program mencoba beberapa lokasi. Perhatikan yang terakhir sebelum program gagal.

## Layanan

| Start type | Arti |
|---|---|
| Automatic | Saat boot |
| Automatic (Delayed) | Sekitar dua menit setelah boot |
| Manual | Saat dibutuhkan atau dipicu |
| Disabled | Tidak dapat dijalankan |

Diagnosis layanan gagal:

```powershell
Get-CimInstance Win32_Service -Filter "Name='Spooler'" | Select-Object State, StartMode, StartName, PathName, ExitCode
Get-Service Spooler -RequiredServices
Get-WinEvent -FilterHashtable @{LogName='System'; ProviderName='Service Control Manager'; StartTime=(Get-Date).AddHours(-1)} |
  Select-Object TimeCreated, Id, Message
```

| Event / kesalahan | Arti | Periksa |
|---|---|---|
| 7000 | Gagal mulai | Pesan kesalahan di dalamnya |
| 7009 / error 1053 | Tidak menjawab tepat waktu | Log aplikasi, dependency lambat |
| 7038 / error 1069 | Login akun layanan gagal | Password kedaluwarsa, hak *Log on as a service* |
| 7031, 7034 | Berhenti tak terduga | Log Application pada waktu yang sama |

## Referensi

- [Process Explorer](https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer), [Process Monitor](https://learn.microsoft.com/en-us/sysinternals/downloads/procmon)
- [Service Control Manager](https://learn.microsoft.com/en-us/windows/win32/services/service-control-manager)
