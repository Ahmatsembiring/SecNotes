---
description: "Memasang role IIS dan memverifikasinya"
labId: LAB-23
moduleRef: M23
labOs: "PowerShell (Windows Server)"
labLevel: advanced
minutes: 90
verified: docs
---

# LAB-23 — Role server dan Group Policy (Windows Server)

**Belum diuji langsung.** Langkah disusun dan diperiksa terhadap dokumentasi resmi; output berlabel contoh hanya menunjukkan bentuknya.

## Informasi lab

| | |
|---|---|
| ID | LAB-23 |
| Sistem operasi | PowerShell (Windows Server) |
| Tingkat | advanced |
| Perkiraan waktu | 90 menit |
| Alat | Windows Server 2025 Evaluation di satu VM (2 vCPU, 4 GB RAM, 60 GB disk dinamis) |
| Dataset | Situs latihan buatan sendiri |
| Prasyarat | LAB-20, LAB-22; Hyper-V atau VirtualBox; tutup VM lain agar cocok untuk RAM 16 GB |

## Tujuan

- Memasang role IIS dan memverifikasinya.
- Mendiagnosis layanan web yang berhenti.
- Membaca hasil kebijakan yang berlaku.

## Langkah

Unduh evaluasi 180 hari hanya dari Microsoft Evaluation Center. Pakai jaringan **Internal/Host-only** dan buat checkpoint sebelum mulai.

### 1. Lihat rencana pemasangan

```powershell
PS C:\LatihanOS> Install-WindowsFeature Web-Server -IncludeManagementTools -WhatIf
(daftar komponen yang akan dipasang)
```

Tidak ada yang berubah selama `-WhatIf` dipakai.

### 2. Pasang dan periksa

```powershell
PS C:\LatihanOS> Install-WindowsFeature Web-Server -IncludeManagementTools
Success Restart Needed Exit Code      Feature Result
------- -------------- ---------      --------------
True    No             Success        {Common HTTP Features, Default Document, D...
```

Contoh bentuk output. Perhatikan kolom *Restart Needed*.

```powershell
PS C:\LatihanOS> (Invoke-WebRequest http://localhost -UseBasicParsing).StatusCode
200
```

Diuji dari sisi klien, bukan hanya status layanan.

### 3. Hentikan application pool

```powershell
PS C:\LatihanOS> Import-Module WebAdministration; Stop-WebAppPool DefaultAppPool; try { Invoke-WebRequest http://localhost -UseBasicParsing } catch { [int]$_.Exception.Response.StatusCode }
503
```

IIS (`W3SVC`) tetap berjalan, tetapi aplikasinya tidak. Bandingkan dengan 502 pada LAB-14.

```powershell
PS C:\LatihanOS> Get-WebAppPoolState DefaultAppPool; Start-WebAppPool DefaultAppPool
Value
-----
Stopped
```

Pulihkan lalu ulangi uji HTTP.

### 4. Periksa kebijakan

```powershell
PS C:\LatihanOS> gpresult /r /scope computer
(ringkasan GPO yang diterapkan)
```

Pada server tanpa domain hanya *Local Group Policy* yang tampil.

## Interpretasi

Layanan "Running" tidak membuktikan situs dapat dipakai. Di IIS ada tiga lapis: layanan W3SVC, site, dan application pool.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Halaman tidak terbuka dari host | Periksa profil firewall dan aturan *World Wide Web Services (HTTP Traffic-In)*. |
| Pool terus berhenti | Lihat event provider *WAS* di log System, terutama identitas pool. |

## Pembersihan

Kembalikan checkpoint, atau `Uninstall-WindowsFeature Web-Server -IncludeManagementTools`.

## Pertanyaan evaluasi

1. Mengapa satu application pool per situs?
2. Kapan memilih Server Core?

<details><summary>Pembahasan</summary>

1. Memisahkan proses dan identitas, sehingga gangguan atau penyusupan pada satu situs tidak langsung menjalar.
2. Hampir selalu untuk role infrastruktur; komponen lebih sedikit berarti pembaruan dan permukaan serangan lebih kecil.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Pemasangan | Diverifikasi dengan permintaan HTTP | 3 |
| Diagnosis | 503 dihubungkan ke application pool | 4 |
| Pemulihan | Checkpoint atau uninstall selesai | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
