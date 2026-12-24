---
description: "User mode, kernel mode, registry, DLL, driver, layanan, dan boot."
moduleId: M18
---

# Arsitektur Windows

```mermaid
flowchart TD
  subgraph UM["User mode"]
    A["Aplikasi"] --> S["Subsistem: kernel32.dll, user32.dll"] --> N["ntdll.dll"]
    V["Layanan: svchost.exe"] --> N
  end
  N -->|"system call"| E
  subgraph KM["Kernel mode"]
    E["Executive: proses, memori, objek, keamanan, I/O"] --> K["Kernel"]
    E --> D["Driver"]
    K --> H["HAL"]
    D --> H
  end
  H --> HW["Perangkat keras"]
```

Semua edisi modern, dari Windows 11 sampai Windows Server 2025, memakai inti **Windows NT** yang sama. Aplikasi memanggil fungsi di DLL seperti `kernel32.dll`; permintaan itu berakhir di `ntdll.dll`, yang melakukan system call ke kernel.

| Komponen | Arti |
|---|---|
| **DLL** | Pustaka yang dimuat bersama oleh banyak program |
| **Driver** | Kode kernel untuk perangkat atau filter. Driver yang rusak dapat menjatuhkan sistem (*blue screen*), sehingga wajib ditandatangani |
| **Layanan** | Program tanpa jendela yang dikelola Service Control Manager |
| **Proses / thread** | Proses adalah wadah sumber daya; yang dijadwalkan adalah thread |
| **Registry** | Basis data konfigurasi hierarkis |

## Registry

| Hive | Isi |
|---|---|
| `HKLM` | Konfigurasi komputer: layanan, driver, kebijakan |
| `HKCU` | Pengaturan pengguna aktif |
| `HKU` | Semua profil pengguna yang dimuat |
| `HKCR` | Asosiasi file dan COM |

Cadangkan sebelum mengubah: `reg export HKCU\Software\Latihan latihan.reg`. PowerShell memperlakukannya seperti drive: `Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'`.

## Urutan boot

UEFI → **Windows Boot Manager** (`bootmgfw.efi`, membaca BCD) → **winload.efi** memuat kernel dan driver awal → **ntoskrnl.exe** → **smss.exe** → **wininit.exe** (memulai `services.exe` dan `lsass.exe`) dan **winlogon.exe** → layar login → `explorer.exe`.

Secure Boot, Trusted Boot, dan Measured Boot memeriksa rantai ini. Bila Windows gagal mulai beberapa kali berturut-turut, *Windows Recovery Environment* terbuka otomatis.

*Fast Startup* menyimpan kernel ke disk saat dimatikan, sehingga **Shut down** bukan pemuatan ulang penuh. Gunakan **Restart** saat mendiagnosis masalah driver.

## Profil dan environment

Data pengguna ada di `C:\Users\nama`: `Documents`, `AppData\Roaming` (ikut profil jelajah), `AppData\Local` (hanya komputer ini). Variabel penting: `%USERPROFILE%`, `%TEMP%`, `%PATH%`, `%SystemRoot%`. `setx` menyimpan permanen, tetapi baru terlihat di terminal yang dibuka sesudahnya.

## Referensi

- [Windows Internals (Sysinternals)](https://learn.microsoft.com/en-us/sysinternals/resources/windows-internals)
- [User mode and kernel mode](https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/user-mode-and-kernel-mode)
- [Registry overview](https://learn.microsoft.com/en-us/windows/win32/sysinfo/about-the-registry)
