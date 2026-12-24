---
description: "Membaca, menyaring, dan mengekspor log Windows dengan Event Viewer, Get-WinEvent, dan wevtutil, lengkap dengan arti hasil kosong dan akses ditolak."
tools: ["Event Viewer", "PowerShell 5.1", "wevtutil"]
os: ["Windows 11"]
versions: "Windows 11 build 26300; Windows PowerShell 5.1"
verified: 2026-12-24
evidence: "Ekspor CSV dalam UTC beserta hash berkas sumbernya."
related: []
---

# Event Viewer dan Get-WinEvent

> **Ringkasan:** Pakai panduan ini untuk menjawab "apa yang dicatat Windows pada rentang waktu ini?" Semua perintah hanya membaca log, kecuali ekspor yang membuat berkas baru di folder latihan Anda.

## 1. Masalah yang diselesaikan dan batasnya

**Event Viewer** adalah aplikasi bawaan untuk melihat log Windows satu per satu. **Get-WinEvent** adalah perintah PowerShell untuk menyaring dan mengekspor log yang sama. **wevtutil** adalah utilitas baris perintah untuk mengekspor kanal utuh.

Ketiganya tidak menyimpan log dari komputer lain, tidak menilai kejadian, dan tidak dapat menampilkan sesuatu yang tidak pernah diaudit. Keputusan yang tetap milik manusia: apakah kejadian wajar, siapa yang perlu dihubungi, dan apakah kebijakan audit perlu diubah.

## 2. Sebelum mulai

| Hal | Keterangan |
|---|---|
| Sistem operasi | Windows 11 dan Windows Server yang masih didukung |
| Lisensi dan unduhan | Bagian dari Windows; tidak perlu mengunduh |
| Hak | Pengguna biasa dapat membaca System dan Application. Kanal **Security** memerlukan hak administrator atau keanggotaan grup *Event Log Readers* |
| Penyimpanan | Mengikuti ukuran ekspor; satu hari kanal System biasanya kecil |
| Cek versi | `$PSVersionTable.PSVersion` |

> **Batasan etika:** Log komputer pribadi memuat nama pengguna, nama komputer, dan kebiasaan. Jangan membagikannya. Untuk latihan bersama, pakai data lab.

**Jalur tanpa instalasi maupun Windows:** buka [lab BT-B1](/blue-team/lab/bt-b1). Datanya berupa CSV yang dapat dibaca di browser. Lab itu melatih analisis, bukan pemakaian Event Viewer.

## 3. Pemeriksaan kesiapan

Buka PowerShell biasa (bukan sebagai administrator):

```powershell
Get-WinEvent -ListLog System | Format-List LogName, LogMode, RecordCount, IsEnabled
```

Hasil pada komputer penguji; jumlah Anda akan berbeda:

```text
LogName     : System
LogMode     : Circular
RecordCount : 35152
IsEnabled   : True
```

`Circular` berarti kejadian tertua ditimpa saat log penuh. Bila `RecordCount` kosong atau `IsEnabled` bernilai False, hentikan dan catat sebagai celah.

## 4. Tur antarmuka Event Viewer

1. Tekan `Win+R`, ketik `eventvwr.msc`, lalu Enter.
2. Panel kiri: **Windows Logs** berisi Application, Security, Setup, System, dan Forwarded Events. **Applications and Services Logs** berisi kanal per produk, termasuk Sysmon bila terpasang.
3. Panel tengah: daftar event. Kolom **Date and Time** ditampilkan dalam **waktu lokal**.
4. Klik satu event, lalu tab **Details → XML View**. `TimeCreated SystemTime` di sana memakai UTC dan memuat nama field asli.
5. Panel kanan: **Filter Current Log…** menyaring tampilan; **Save All Events As…** mengekspor. Hindari **Clear Log…**.

Nama menu mengikuti Windows berbahasa Inggris. Pada bahasa lain letaknya sama, namanya berbeda.

## 5. Langkah: menyaring dan mengekspor

### 5.1 Hitung dulu, baca kemudian

```powershell
$mulai = (Get-Date).AddDays(-1)
Get-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = $mulai } |
  Group-Object ProviderName, Id -NoElement |
  Sort-Object Count -Descending |
  Select-Object -First 5
```

```text
Count Name
----- ----
   28 Microsoft-Windows-DistributedCOM, 10016
   22 Microsoft-Windows-WindowsUpdateClient, 44
   22 Microsoft-Windows-IsolatedUserMode, 5
   21 Microsoft-Windows-IsolatedUserMode, 2
   17 Microsoft-Windows-Kernel-General, 16
```

- `-FilterHashtable` menyaring di sisi log, jauh lebih cepat daripada mengambil semua lalu memakai `Where-Object`.
- `StartTime` memakai waktu lokal komputer.
- Event dikenali dari **pasangan** ProviderName dan Id. Angka ID yang sama dapat dipakai penyedia lain untuk arti berbeda.

### 5.2 Ekspor asli, lalu buat salinan kerja

```powershell
New-Item -ItemType Directory -Force latihan-log | Out-Null
Set-Location latihan-log
wevtutil epl System sistem.evtx "/q:*[System[TimeCreated[timediff(@SystemTime) <= 86400000]]]"
Get-FileHash .\sistem.evtx -Algorithm SHA256
```

`epl` berarti *export log*. `86400000` adalah 24 jam dalam milidetik. Catat hash sebelum mengolah berkas.

```powershell
Get-WinEvent -Path .\sistem.evtx |
  Select-Object @{n='waktu_utc';e={$_.TimeCreated.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')}},
    ProviderName, Id, LevelDisplayName, RecordId |
  Export-Csv sistem.csv -NoTypeInformation -Encoding UTF8
(Import-Csv sistem.csv | Measure-Object).Count
```

Pada uji panduan ini, `.evtx` dan CSV sama-sama berisi 322 event. Bila jumlahnya berbeda, ekspor belum lengkap.

> **Peringatan:** CSV dari komputer sendiri tetap dapat memuat informasi pribadi bila Anda menambahkan kolom Message. Hapus folder latihan setelah selesai.

## 6. Masalah yang sering muncul

| Pesan atau gejala | Arti | Tindakan |
|---|---|---|
| `No events were found that match the specified selection criteria.` | Saringan benar, tidak ada yang cocok | Perlebar waktu, periksa ID dan kanal. Jangan langsung menulis "tidak terjadi" |
| `Attempted to perform an unauthorized operation.` pada Security | Hak tidak cukup | Minta pemilik mengekspor; jangan menaikkan hak tanpa izin |
| `There is not an event log on the localhost computer that matches "Microsoft-Windows-Sysmon/Operational".` | Sysmon tidak terpasang | Catat sebagai celah telemetri |
| Waktu berbeda tujuh jam dari laporan | Satu sumber lokal, satu UTC | Konversi ke UTC sebelum membandingkan |
| 4688 ada, tetapi baris perintah kosong | Kebijakan pencatatan baris perintah tidak aktif | Tulis keterbatasannya; usulkan ke pemilik kebijakan |

Tiga pesan pertama disalin dari komputer penguji berbahasa Inggris.

## 7. Latihan mandiri

Pada komputer Anda sendiri, hitung event System selama enam jam terakhir menurut tingkat (`LevelDisplayName`), lalu ekspor lima baris tanpa nama komputer dan tanpa Message.

<details><summary>Contoh hasil yang baik

```powershell
Get-WinEvent -FilterHashtable @{ LogName='System'; StartTime=(Get-Date).AddHours(-6) } |
  Group-Object LevelDisplayName -NoElement
```

Catatan: "Rentang 08.00–14.00 WIB (01.00–07.00 UTC). Error 3, Warning 11, Information 74. Belum dinilai; Error DistributedCOM perlu dicek terhadap dokumentasi." Angka itu contoh format, bukan hasil yang harus sama. Catatan yang baik menyebut rentang, zona waktu, dan apa yang belum dinilai.

</details>

**Daftar periksa**

- [ ] Rentang tertulis dalam WIB dan UTC.
- [ ] Jumlah event pada ekspor sama dengan sumber.
- [ ] Hash berkas asli dicatat.
- [ ] Hasil kosong dijelaskan, bukan diabaikan.
- [ ] Data pribadi tidak ikut dibagikan.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Semua perintah PowerShell dan wevtutil | LULUS | Dijalankan 24 Desember 2026 pada Windows 11 sebagai pengguna biasa |
| Tur Event Viewer | BELUM DIUJI | Disusun dari dokumentasi dan struktur bawaan; nama menu tidak diperiksa lewat layar |
| Membaca kanal Security sebagai administrator | BELUM DIUJI | Hanya penolakannya yang diuji |

> **Referensi:** Diakses 24 Desember 2026: [Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent), [wevtutil](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil), [Event 4688](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688). Modul terkait: [B1](../02-telemetri/b1-windows-event-dan-sysmon.md).
