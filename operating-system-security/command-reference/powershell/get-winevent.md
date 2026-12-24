---
command: "Get-WinEvent"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Log & keamanan"
description: "Membaca Windows Event Log dan file .evtx."
synopsis: "Get-WinEvent [-LogName] <String[]> [-MaxEvents <Int64>] | -FilterHashtable <Hashtable[]> | -Path <String[]>"
params: ["-LogName", "-MaxEvents", "-FilterHashtable", "-ListLog", "-Path", "-Oldest"]
privilege: "Pengguna biasa untuk System dan Application; log Security memerlukan Administrator atau group Event Log Readers"
verified: tested
equivalents:
  linux: "journalctl"
  cmd: "wevtutil"
spec:
  - { label: "Microsoft Learn: Get-WinEvent", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent" }
---

# Get-WinEvent — Membaca Windows Event Log dan file 

Membaca Windows Event Log dan file .evtx.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-WinEvent` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Log & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mencari kejadian menurut log, ID, waktu, dan tingkat untuk troubleshooting dan investigasi.

## Cara kerja internal

Membaca lewat Windows Event Log API. `-FilterHashtable` menyaring di sisi layanan sehingga jauh lebih cepat daripada mengambil semua lalu memakai `Where-Object`.

## Sintaks

```text
Get-WinEvent [-LogName] <String[]> [-MaxEvents <Int64>] | -FilterHashtable <Hashtable[]> | -Path <String[]>
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-LogName` | Nama log. |
| `-MaxEvents` | Batas jumlah, terbaru lebih dulu. |
| `-FilterHashtable` | Saring dengan `LogName`, `Id`, `Level`, `StartTime`, `ProviderName`, `Path`. |
| `-ListLog` | Daftar log. |
| `-Path` | File `.evtx`. |
| `-Oldest` | Terlama lebih dulu. |

**Argument:** nama log.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-WinEvent -ListLog System, Application | Select-Object LogName, IsEnabled, LogMode
LogName     IsEnabled  LogMode
-------     ---------  -------
System           True Circular
Application      True Circular
```

`Circular` berarti kejadian lama ditimpa saat log penuh.

```powershell
PS C:\LatihanOS> Get-WinEvent -FilterHashtable @{LogName='System'; Id=6005, 6006} -MaxEvents 2 | Select-Object Id, ProviderName, Message
  Id ProviderName Message
  -- ------------ -------
6005 EventLog     The Event log service was started.
6005 EventLog     The Event log service was started.
```

6005: layanan Event Log dimulai (boot); 6006: berhenti (shutdown normal). Dengan *Fast Startup*, mematikan komputer tidak selalu mencatat keduanya.

## Membaca output

| Bagian output | Arti |
|---|---|
| `TimeCreated` | Waktu lokal |
| `Id` | Event ID; maknanya bergantung pada provider |
| `LevelDisplayName` | Critical, Error, Warning, Information |
| `Message` | Penjelasan |

## Exit code dan hak akses

- **Exit code:** Kesalahan `NoMatchingEventsFound` bila tidak ada hasil.
- **Hak akses:** Pengguna biasa untuk System dan Application; log Security memerlukan Administrator atau group Event Log Readers.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `Get-WinEvent Security | Where-Object Id -eq 4625` | Sangat lambat. Gunakan `-FilterHashtable`. |
| Memakai `Get-EventLog` | Tidak tersedia di PowerShell 7 dan hanya untuk log klasik. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Attempted to perform an unauthorized operation` | Jalankan sebagai Administrator. |
| `No events were found that match` | Persempit atau perlebar waktu; pastikan audit policy aktif. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Event penting: 4624/4625 (login berhasil/gagal), 4688 (proses baru), 4720 (akun dibuat), 4732 (anggota group ditambah), 1102 (log Security dibersihkan), 7045 (layanan baru).

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `journalctl` |
| Windows (Command Prompt) | `wevtutil` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Ambil login gagal 24 jam terakhir dari log Security.

<details><summary>Buka pembahasan latihan</summary>

`Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-1)}` di terminal elevated.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-winevent
type: single
level: fundamental
question: "Mengapa `-FilterHashtable` lebih cepat daripada `Where-Object`?"
options:
  - text: "Memakai banyak thread"
    why: "Bukan alasannya."
  - text: "Mengabaikan pesan"
    why: "Pesan tetap tersedia."
  - text: "Membaca dari cache"
    why: "Tidak ada cache khusus."
  - text: "Layanan Event Log hanya mengirim kejadian yang cocok"
    correct: true
    why: "`Where-Object` harus menerima semua object dulu."
ref: "Halaman Get-WinEvent: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-WinEvent, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent)
- Materi terkait: [modul](../../windows/event-logs/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
