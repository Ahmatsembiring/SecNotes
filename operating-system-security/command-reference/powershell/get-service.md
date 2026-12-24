---
command: "Get-Service"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Sistem & proses"
description: "Menampilkan layanan Windows dan keadaannya."
synopsis: "Get-Service [[-Name] <String[]>] [-DisplayName <String[]>] [-DependentServices] [-RequiredServices]"
params: ["-Name", "-DisplayName", "-RequiredServices", "-DependentServices"]
privilege: "Pengguna biasa untuk melihat; Administrator untuk mengubah"
verified: tested
equivalents:
  linux: "systemctl"
  cmd: "sc query"
spec:
  - { label: "Microsoft Learn: Get-Service", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service" }
---

# Get-Service — Menampilkan layanan Windows dan keadaannya

Menampilkan layanan Windows dan keadaannya.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-Service` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa layanan sebelum memulai ulang atau mendiagnosis kegagalan.

## Cara kerja internal

Bertanya ke Service Control Manager. Akun dan path program tidak termasuk; ambil dari `Get-CimInstance Win32_Service`.

## Sintaks

```text
Get-Service [[-Name] <String[]>] [-DisplayName <String[]>] [-DependentServices] [-RequiredServices]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Name` | Nama layanan (wildcard diizinkan). |
| `-DisplayName` | Nama tampilan. |
| `-RequiredServices` | Layanan yang dibutuhkan. |
| `-DependentServices` | Layanan yang bergantung padanya. |

**Argument:** nama layanan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Service EventLog, Dnscache | Select-Object Name, Status, StartType
Name      Status StartType
----      ------ ---------
Dnscache Running Automatic
EventLog Running Automatic
```

Keadaan dan jenis start.

```powershell
PS C:\LatihanOS> Get-CimInstance Win32_Service -Filter "Name='EventLog'" | Select-Object Name, StartName, PathName | Format-List
Name      : EventLog
StartName : NT AUTHORITY\LocalService
PathName  : C:\WINDOWS\System32\svchost.exe -k LocalServiceNetworkRestricted -p
```

Akun dan path program.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Status` | `Running`, `Stopped`, `StartPending`, `Paused` |
| `StartType` | `Automatic`, `Manual`, `Disabled` |

## Exit code dan hak akses

- **Exit code:** Kesalahan bila layanan tidak ditemukan.
- **Hak akses:** Pengguna biasa untuk melihat; Administrator untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `Stopped` selalu masalah | Layanan `Manual` berjalan hanya saat dibutuhkan. Perhatikan yang `Automatic` tetapi `Stopped`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Layanan gagal mulai | Periksa log System, event 7000, 7009, 7023, 7031, atau 7034. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `Stop-Service` dapat menghentikan layanan lain yang bergantung; periksa `-DependentServices`.
- **Relevansi keamanan:** Bandingkan daftar layanan dengan baseline; layanan baru tercatat pada event 7045.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `systemctl` |
| Windows (Command Prompt) | `sc query` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan layanan otomatis yang sedang berhenti.

<details><summary>Buka pembahasan latihan</summary>

`Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }`. Sebagian layanan *trigger start* memang berhenti setelah selesai.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-service
type: single
level: fundamental
question: "Cmdlet mana yang memberi akun yang menjalankan sebuah layanan?"
options:
  - text: "`Get-Process`"
    why: "Menampilkan proses, bukan konfigurasi layanan."
  - text: "`Get-LocalUser`"
    why: "Menampilkan akun lokal."
  - text: "`Get-CimInstance Win32_Service` (property `StartName`)"
    correct: true
    why: "`Get-Service` di 5.1 tidak memuat akun."
  - text: "`Get-Service -Account`"
    why: "Parameter itu tidak ada."
ref: "Halaman Get-Service: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-Service, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-Service](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-service)
- Materi terkait: [modul](../../windows/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
