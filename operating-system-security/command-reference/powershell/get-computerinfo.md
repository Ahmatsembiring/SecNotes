---
command: "Get-ComputerInfo"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Sistem & proses"
description: "Mengumpulkan informasi sistem dan OS ke satu object."
synopsis: "Get-ComputerInfo [[-Property] <String[]>]"
params: ["-Property"]
privilege: "Pengguna biasa; sebagian nilai kosong tanpa Administrator"
verified: tested
equivalents:
  linux: "hostnamectl"
  cmd: "systeminfo"
spec:
  - { label: "Microsoft Learn: Get-ComputerInfo", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-computerinfo" }
---

# Get-ComputerInfo — Mengumpulkan informasi sistem dan OS ke satu object

Mengumpulkan informasi sistem dan OS ke satu object.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-ComputerInfo` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Inventaris sistem dalam bentuk yang mudah diekspor.

## Cara kerja internal

Menggabungkan beberapa kelas CIM dan nilai registry sehingga memerlukan beberapa detik. Beberapa nilai seperti `WindowsVersion` dapat tertinggal dari versi tampilan sebenarnya.

## Sintaks

```text
Get-ComputerInfo [[-Property] <String[]>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Property` | Pilih property; wildcard diizinkan. |

**Argument:** nama property.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-ComputerInfo -Property OsName, OsVersion, OsBuildNumber, OsArchitecture | Format-List
OsName         : Microsoft Windows 11 Pro
OsVersion      : 10.0.26300
OsBuildNumber  : 26300
OsArchitecture : 64-bit
```

Batasi property agar tidak membocorkan nama pemilik atau nomor seri.

## Membaca output

Property berawalan `Bios`, `Cs` (computer system), `Os`, `Windows`, dan `DeviceGuard`.

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa; sebagian nilai kosong tanpa Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `WindowsVersion` untuk menentukan rilis | Gunakan nomor build, misalnya 26100 untuk 24H2. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Lambat | Gunakan `Get-CimInstance Win32_OperatingSystem` untuk kebutuhan sedikit. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Dasar inventaris untuk mencocokkan build dengan buletin keamanan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `hostnamectl` |
| Windows (Command Prompt) | `systeminfo` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ekspor nama OS dan build ke CSV.

<details><summary>Buka pembahasan latihan</summary>

`Get-ComputerInfo -Property OsName, OsBuildNumber | Export-Csv os.csv -NoTypeInformation`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-computerinfo
type: single
level: fundamental
question: "Informasi mana yang paling andal untuk menentukan rilis Windows 11?"
options:
  - text: "Nomor build"
    correct: true
    why: "Setiap rilis memiliki build sendiri, misalnya 26100 dan 26200."
  - text: "`WindowsVersion`"
    why: "Dapat tidak diperbarui."
  - text: "Nama komputer"
    why: "Tidak berhubungan."
  - text: "Ukuran RAM"
    why: "Tidak berhubungan."
ref: "Halaman Get-ComputerInfo: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-ComputerInfo, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-ComputerInfo](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-computerinfo)
- Materi terkait: [modul](../../windows/fundamentals/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
