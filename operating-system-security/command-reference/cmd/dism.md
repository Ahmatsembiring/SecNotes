---
command: "dism"
os: cmd
shells: ["cmd.exe"]
category: "Storage & perbaikan"
description: "Memperbaiki component store dan mengelola image serta fitur Windows."
synopsis: "DISM {/Online | /Image:PATH} {/Cleanup-Image | /Get-Features | /Enable-Feature ...}"
params: ["/Cleanup-Image /CheckHealth", "/Cleanup-Image /ScanHealth", "/Cleanup-Image /RestoreHealth", "/Get-Features", "/Source:PATH", "/LimitAccess"]
privilege: "Administrator"
verified: docs
equivalents:
  linux: "—"
  powershell: "Repair-WindowsImage ; Get-WindowsOptionalFeature"
spec:
  - { label: "DISM Reference", url: "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/dism-reference--deployment-image-servicing-and-management" }
  - { label: "Repair a Windows Image", url: "https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image" }
---

# dism — Memperbaiki component store dan mengelola image serta fitur Windows

Memperbaiki component store dan mengelola image serta fitur Windows.

| Identitas | Keterangan |
|---|---|
| Nama command | `dism` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Storage & perbaikan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Memperbaiki sumber file yang dipakai `sfc`, dan mengaktifkan fitur opsional.

## Cara kerja internal

`/Online` menargetkan Windows yang sedang berjalan. `/RestoreHealth` membandingkan component store dengan Windows Update, atau sumber lain melalui `/Source`.

## Sintaks

```text
DISM {/Online | /Image:PATH} {/Cleanup-Image | /Get-Features | /Enable-Feature ...}
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/Cleanup-Image /CheckHealth` | Periksa penanda kerusakan (cepat). |
| `/Cleanup-Image /ScanHealth` | Pindai (beberapa menit). |
| `/Cleanup-Image /RestoreHealth` | Perbaiki. |
| `/Get-Features` | Daftar fitur. |
| `/Source:PATH` | Sumber perbaikan. |
| `/LimitAccess` | Jangan memakai Windows Update. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> DISM /Online /Cleanup-Image /CheckHealth

Deployment Image Servicing and Management tool
Version: 10.0.26100.1

Image Version: 10.0.26100.1

No component store corruption detected.
The operation completed successfully.
```

Nomor versi hanya ilustrasi.

## Membaca output

| Bagian output | Arti |
|---|---|
| `No component store corruption detected.` | Sehat |
| `The component store is repairable.` | Lanjutkan `/RestoreHealth` |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `3010` berhasil dan perlu reboot; `740` perlu elevasi; nilai lain gagal.
- **Hak akses:** Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menjalankan `sfc` berulang saat component store rusak | Perbaiki dengan DISM lebih dulu. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Error: 740` | Buka terminal sebagai Administrator. |
| `0x800f081f The source files could not be found` | Sediakan `/Source` dari ISO dengan build yang sama. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/Cleanup-Image /StartComponentCleanup /ResetBase` membuat pembaruan lama tidak dapat di-uninstall.
- **Relevansi keamanan:** `/Get-Features` memperlihatkan komponen usang seperti SMB1 yang seharusnya nonaktif.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | — |
| Windows (PowerShell) | `Repair-WindowsImage`, `Get-WindowsOptionalFeature` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Periksa apakah SMB1 aktif memakai DISM.

<details><summary>Buka pembahasan latihan</summary>

`DISM /Online /Get-FeatureInfo /FeatureName:SMB1Protocol`, lihat baris `State`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-dism
type: single
level: fundamental
question: "Kapan `/Source` diperlukan pada `/RestoreHealth`?"
options:
  - text: "Selalu"
    why: "Bawaannya memakai Windows Update."
  - text: "Untuk memeriksa saja"
    why: "`/CheckHealth` tidak membutuhkannya."
  - text: "Untuk mengaktifkan Administrator"
    why: "Tidak berhubungan."
  - text: "Ketika Windows Update tidak tersedia atau tidak memiliki file yang cocok"
    correct: true
    why: "Misalnya server tanpa internet."
ref: "Halaman dism: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman dism, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [DISM Reference](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/dism-reference--deployment-image-servicing-and-management)
- [Repair a Windows Image](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image)
- Materi terkait: [modul](../../windows/fundamentals/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
