---
description: "Dari Event Viewer sampai pencarian terstruktur dengan PowerShell."
moduleId: M22B
---

# Membaca Windows Event Log

## Log utama

| Log | Isi | Akses baca |
|---|---|---|
| Application | Aplikasi | Pengguna biasa |
| System | Layanan, driver, boot | Pengguna biasa |
| Security | Autentikasi, hak akses, audit | Administrator / Event Log Readers |
| Applications and Services | Log per komponen, mis. PowerShell, Sysmon | Bervariasi |

File disimpan di `C:\Windows\System32\winevt\Logs\*.evtx`. Bawaannya *circular*: setelah penuh, kejadian lama ditimpa. Perbesar ukuran log Security dan kirim ke luar host bila ingin menyimpannya lama.

**Event ID hanya bermakna bersama nama provider.** ID 1000 dari `Application Error` berbeda dengan ID 1000 dari provider lain.

## Event ID yang layak dihafal

| ID | Log | Arti |
|---|---|---|
| 4624 / 4625 | Security | Login berhasil / gagal |
| 4634, 4647 | Security | Logoff |
| 4648 | Security | Login dengan kredensial eksplisit |
| 4672 | Security | Hak istimewa diberikan pada login baru |
| 4688 | Security | Proses baru (command line bila diaktifkan) |
| 4698 | Security | Tugas terjadwal dibuat |
| 4720, 4726 | Security | Akun dibuat, dihapus |
| 4728, 4732 | Security | Anggota ditambah ke group global, lokal |
| 4740 | Security | Akun terkunci |
| 1102 | Security | Log Security dibersihkan |
| 7045 | System | Layanan baru dipasang |
| 6005, 6006, 6008 | System | Log dimulai, berhenti, shutdown tak terduga |
| 41 | System (Kernel-Power) | Mati tanpa shutdown bersih |

## Membaca 4625

| Field | Kegunaan |
|---|---|
| Account Name | Akun yang dicoba |
| Logon Type | 2 konsol, 3 jaringan, 5 layanan, 7 buka kunci, 10 Remote Desktop |
| Status / Sub Status | `0xC0000064` akun tidak ada, `0xC000006A` password salah, `0xC0000234` akun terkunci |
| Source Network Address | Asal |

Banyak `0xC000006A` untuk satu akun berbeda ceritanya dengan satu password dicoba pada banyak akun. Kelompokkan menurut akun **dan** menurut alamat.

## Pencarian yang efisien

```powershell
$filter = @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddHours(-24) }
Get-WinEvent -FilterHashtable $filter | ForEach-Object {
    $x = [xml]$_.ToXml()
    $d = @{}; $x.Event.EventData.Data | ForEach-Object { $d[$_.Name] = $_.'#text' }
    [pscustomobject]@{ Waktu = $_.TimeCreated; Akun = $d.TargetUserName; Asal = $d.IpAddress; Tipe = $d.LogonType; Kode = $d.SubStatus }
} | Group-Object Akun, Asal | Sort-Object Count -Descending | Select-Object Count, Name
```

Mengambil field dari XML jauh lebih andal daripada memotong teks `Message`, yang berubah menurut bahasa Windows.

## Sysmon

Sysmon adalah layanan Sysinternals yang mencatat aktivitas lebih rinci: proses baru beserta hash dan induknya (ID 1), koneksi jaringan (3), driver dimuat (6), file dibuat (11), perubahan registry (12–14), query DNS (22). Sysmon **hanya mencatat**; ia tidak menganalisis maupun memblokir. Mutunya bergantung pada konfigurasi: terlalu luas menghasilkan banjir data, terlalu sempit melewatkan kejadian.

## Menyusun kronologi

1. Tentukan rentang waktu dan zona waktu (event disimpan dalam UTC, ditampilkan lokal).
2. Kumpulkan dari beberapa log, urutkan menurut waktu.
3. Hubungkan login dengan aktivitasnya memakai **Logon ID**.
4. Pisahkan fakta (event) dari penafsiran.
5. Ekspor bukti asli: `wevtutil epl Security C:\LatihanOS\security.evtx`, lalu catat hash-nya.

Latihan analisis yang lebih dalam tersedia di [Jalur Blue Team](/blue-team).

## Referensi

- [Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent)
- [Event 4625](https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625)
- [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)
- [Appendix L: Events to Monitor](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor)
