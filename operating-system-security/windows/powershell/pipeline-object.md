---
description: "Mengapa PowerShell tidak perlu grep dan cut."
moduleId: M20
---

# PowerShell dan pipeline object

## Dua PowerShell

| | Windows PowerShell 5.1 | PowerShell 7 |
|---|---|---|
| Program | `powershell.exe` | `pwsh.exe` |
| Dasar | .NET Framework | .NET modern |
| Ketersediaan | Bawaan Windows | Dipasang terpisah; Windows, Linux, macOS |
| Encoding file bawaan | ANSI / UTF-16 | UTF-8 tanpa BOM |
| Tambahan | — | `&&`, `\|\|`, ternary, `ForEach-Object -Parallel` |

Keduanya dapat terpasang berdampingan. Periksa dengan `$PSVersionTable`. Contoh di jalur ini direkam pada 5.1 kecuali disebutkan lain.

## Verb-Noun

`Get-Process`, `Stop-Service`, `New-Item`. Kata kerja diambil dari daftar yang disetujui (`Get-Verb`) dan kata benda tunggal. Pola ini membuat nama dapat ditebak. Tiga alat penemuan: [`Get-Command`](../../command-reference/powershell/get-command.md) (apa yang ada), [`Get-Help`](../../command-reference/powershell/get-help.md) (cara memakai), [`Get-Member`](../../command-reference/powershell/get-member.md) (apa isinya).

## Teks dibanding object

Tugas: tiga file terbesar.

```bash
# Bash: urutkan teks menurut kolom kelima
ls -l | tail -n +2 | sort -k5 -rn | head -3 | awk '{print $9, $5}'
```

```powershell
# PowerShell: urutkan object menurut property Length
Get-ChildItem -File | Sort-Object Length -Descending | Select-Object -First 3 Name, Length
```

| | Bash | PowerShell |
|---|---|---|
| Yang mengalir | Baris teks | Object .NET dengan property |
| Memilih data | Posisi kolom | Nama property |
| Rusak bila | Nama berspasi, format berubah | Nama property salah |
| Kekuatan | Semua program dapat ikut serta, sangat cepat untuk teks | Data bertipe: angka, tanggal, daftar |

Yang terlihat di layar hanyalah **tampilan** object. Karena itu `Format-Table` dan `Format-List` harus berada paling akhir: hasilnya instruksi tampilan, bukan data.

## Property, method, dan `$_`

```powershell
$f = Get-Item catatan.txt
$f.Length                       # property: data
$f.LastWriteTime.AddDays(7)     # method: tindakan
Get-ChildItem -File | Where-Object { $_.Length -gt 500 }
```

## Prinsip *filter left*

Saring sedini mungkin. `Get-WinEvent -FilterHashtable @{...}` meminta layanan hanya mengirim yang cocok; `Get-WinEvent ... | Where-Object` mengambil semuanya dulu.

## Praktik aman

`-WhatIf` menampilkan apa yang **akan** dilakukan dan `-Confirm` meminta persetujuan:

```powershell
Get-ChildItem C:\LatihanOS -Filter *.tmp | Remove-Item -WhatIf
```

## Referensi

- [about_Pipelines](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines)
- [Differences from Windows PowerShell](https://learn.microsoft.com/en-us/powershell/scripting/whats-new/differences-from-windows-powershell)
