---
description: "Mengolah object, bukan teks"
labId: LAB-20
moduleRef: M20
labOs: "PowerShell (Windows)"
labLevel: intermediate
minutes: 40
verified: tested
---

# LAB-20 — Laporan administrasi dengan PowerShell

**Diuji** pada 2026-12-24 di Windows 11. Output di bawah adalah rekaman; nama komputer dan akun disamarkan.

## Informasi lab

| | |
|---|---|
| ID | LAB-20 |
| Sistem operasi | PowerShell (Windows) |
| Tingkat | intermediate |
| Perkiraan waktu | 40 menit |
| Alat | Windows PowerShell 5.1 |
| Dataset | `data\pegawai.csv`, `log\akses.log`, `data\server.json` |
| Prasyarat | LAB-18, LAB-04 |

## Tujuan

- Mengolah object, bukan teks.
- Menulis fungsi dengan validasi.
- Menghasilkan CSV dan JSON yang dapat diperiksa.

## Langkah

### 1. Kenali datanya

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Get-Member -MemberType NoteProperty | Select-Object Name, Definition
Name   Definition
----   ----------
divisi string divisi=Infrastruktur
gaji   string gaji=8500000
id     string id=101
kota   string kota=Lampung
nama   string nama=Andi Pratama
```

Semua kolom CSV bertipe string, termasuk `gaji`.

### 2. Ringkas per kota

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Group-Object kota | ForEach-Object { [pscustomobject]@{ Kota = $_.Name; Orang = $_.Count; Rata = [math]::Floor(($_.Group | Measure-Object gaji -Average).Average) } } | Sort-Object Rata -Descending
Kota     Orang    Rata
----     -----    ----
Jakarta      2 9150000
Lampung      3 8166666
Surabaya     1 7900000
Bandung      2 7750000
```

Cocokkan dengan hasil `awk` di jalur Linux: Jakarta 9150000.

### 3. Ubah log menjadi object

```powershell
PS C:\LatihanOS> $pola = '^(?<ip>\S+) .*"(?<metode>\S+) (?<path>\S+) [^"]*" (?<status>\d{3})'
>> $log = Get-Content log\akses.log | ForEach-Object { if ($_ -match $pola) { [pscustomobject]@{ Ip = $Matches.ip; Path = $Matches.path; Status = [int]$Matches.status } } }
>> "baris: $($log.Count)"; $log | Where-Object Status -ge 400 | Group-Object Ip, Status | Sort-Object Count -Descending | Select-Object Count, Name
baris: 16

Count Name
----- ----
    4 203.0.113.55, 401
    2 192.0.2.24, 503
    1 198.51.100.7, 503
    1 198.51.100.7, 404
```

Setelah menjadi object, pertanyaan berikutnya cukup satu baris.

### 4. Fungsi dengan validasi

```powershell
PS C:\LatihanOS> function Get-ServerPenuh { param([ValidateRange(1,100)][int]$Batas = 80) (Get-Content data\server.json -Raw | ConvertFrom-Json).server | Where-Object disk_persen -gt $Batas | Select-Object nama, disk_persen }
>> Get-ServerPenuh; try { Get-ServerPenuh -Batas 500 } catch { "ditolak: $($_.Exception.GetType().Name)" }
nama   disk_persen
----   -----------
web-02          91
ditolak: ParameterBindingValidationException
```

Nilai tidak masuk akal ditolak sebelum fungsi bekerja.

### 5. Ekspor

```powershell
PS C:\LatihanOS> Import-Csv data\pegawai.csv | Where-Object { [int]$_.gaji -ge 9000000 } | Select-Object nama, kota, gaji | Export-Csv laporan.csv -NoTypeInformation -Encoding UTF8; Get-Content laporan.csv
"nama","kota","gaji"
"Bunga Lestari","Jakarta","9200000"
"Dewi Anggraini","Lampung","9500000"
"Fitri Handayani","Jakarta","9100000"
```

`[int]` memastikan perbandingan angka, bukan teks.

## Interpretasi

Hasil PowerShell dan Bash pada data yang sama harus identik. Bila berbeda, salah satunya keliru; memeriksa dengan dua cara adalah kebiasaan yang baik.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Perbandingan gaji salah | Kolom CSV berupa string; konversi dengan `[int]`. |
| `Export-Csv` berisi property aneh | Anda memakai `Format-Table` sebelum mengekspor. |

## Pembersihan

`Remove-Item laporan.csv`

## Pertanyaan evaluasi

1. Mengapa `'900' -gt '8000'` bernilai `True`?
2. Apa keuntungan mengubah log menjadi object?

<details><summary>Pembahasan</summary>

1. Kedua nilai string dibandingkan menurut urutan karakter, dan `9` lebih besar daripada `8`.
2. Penyaringan, pengelompokan, dan ekspor memakai nama property, tidak lagi bergantung posisi kolom.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Kebenaran | Angka cocok dengan hasil Linux | 4 |
| Fungsi | Validasi terbukti menolak | 3 |
| Ekspor | CSV bersih tanpa baris `#TYPE` | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
