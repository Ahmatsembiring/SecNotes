---
description: "Interpreter, sintaks, exit code, batch, dan kesalahan khas cmd.exe."
moduleId: M19
---

# Menguasai Command Prompt

## Command Prompt bukan DOS

`cmd.exe` adalah program Windows biasa. Command terbagi dua:

| Jenis | Contoh | Ciri |
|---|---|---|
| Internal | `dir`, `cd`, `copy`, `del`, `echo`, `type` | Bagian dari `cmd.exe`; tidak ditemukan [`where`](../../command-reference/cmd/where.md) |
| Eksternal | `robocopy`, `findstr`, `ipconfig`, `tasklist` | File `.exe`; dapat dijalankan dari PowerShell juga |

Akibatnya `dir /a` tidak berjalan di PowerShell, karena di sana `dir` adalah alias [`Get-ChildItem`](../../command-reference/powershell/get-childitem.md). Panggil lewat `cmd /c "dir /a"` bila perlu.

## Sintaks penting

| Kebutuhan | CMD | Catatan |
|---|---|---|
| Variabel | `%NAMA%` | Diganti saat baris **dibaca** |
| Mengisi | `set "NAMA=nilai"` | Kutip mencegah spasi tak terlihat |
| Meloloskan karakter | `^&`, `^>`, `^^` | |
| Berurutan / bila berhasil / bila gagal | `&` / `&&` / `\|\|` | |
| Buang error | `2>nul` | `nul` setara `/dev/null` |
| Bantuan | `COMMAND /?` | |

Opsi memakai `/`, bukan `-`, dan tidak membedakan huruf besar.

## ERRORLEVEL

```bat
robocopy data cadangan /e /r:2 /w:5
if %ERRORLEVEL% GEQ 8 (echo GAGAL & exit /b 1)
```

`if errorlevel 1` berarti "1 **atau lebih**". Beberapa program punya arti sendiri: [`robocopy`](../../command-reference/cmd/robocopy.md) sukses pada 0–7, [`findstr`](../../command-reference/cmd/findstr.md) memberi 1 bila tidak ada yang cocok.

## Batch kecil

```bat
@echo off
setlocal enabledelayedexpansion
rem Hitung file per folder di C:\LatihanOS
for /d %%F in (C:\LatihanOS\*) do (
  set jml=0
  for %%A in ("%%F\*") do set /a jml+=1
  echo %%~nxF: !jml! file
)
endlocal
```

| Hal | Penjelasan |
|---|---|
| `%%F` di batch, `%F` di prompt | Penyebab kegagalan paling umum saat menyalin contoh |
| `!jml!` | Tanpa *delayed expansion*, `%jml%` di dalam kurung bernilai lama |
| `setlocal` | Perubahan variabel tidak bocor ke terminal |

## Bekerja aman

1. Berlatih hanya di `C:\LatihanOS`.
2. Uji pola dengan `dir` sebelum `del`.
3. `robocopy /mir` selalu didahului `/l`.
4. Jangan membuka terminal sebagai Administrator bila tidak perlu.

## Kapan memakai PowerShell

Pakai CMD untuk tugas cepat, skrip lama, dan lingkungan pemulihan. Untuk apa pun yang mengolah data (memilih kolom, menghitung, mengekspor), PowerShell lebih pendek dan tidak rapuh terhadap perubahan bahasa atau format tampilan.

## Referensi

- [Windows Commands](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands)
- [cmd](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd)
