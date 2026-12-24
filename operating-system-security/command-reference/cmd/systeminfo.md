---
command: "systeminfo"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Menampilkan konfigurasi sistem operasi dan perangkat keras."
synopsis: "systeminfo [/s KOMPUTER [/u PENGGUNA]] [/fo {TABLE|LIST|CSV}] [/nh]"
params: ["/fo csv", "/s", "/nh"]
privilege: "Pengguna biasa untuk komputer lokal"
verified: tested
equivalents:
  linux: "hostnamectl ; uname -a"
  powershell: "Get-ComputerInfo"
spec:
  - { label: "Windows Commands: systeminfo", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/systeminfo" }
---

# systeminfo — Menampilkan konfigurasi sistem operasi dan perangkat keras

Menampilkan konfigurasi sistem operasi dan perangkat keras.

| Identitas | Keterangan |
|---|---|
| Nama command | `systeminfo` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Inventaris cepat: versi, waktu boot, memori, dan patch.

## Cara kerja internal

Mengumpulkan data melalui WMI sehingga butuh beberapa detik.

## Sintaks

```text
systeminfo [/s KOMPUTER [/u PENGGUNA]] [/fo {TABLE|LIST|CSV}] [/nh]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/fo csv` | Format CSV. |
| `/s` | Komputer jarak jauh. |
| `/nh` | Tanpa header (TABLE/CSV). |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> systeminfo | findstr /b /c:"OS Name" /c:"OS Version" /c:"System Boot Time" /c:"Total Physical"
OS Name:                       Microsoft Windows 11 Pro
OS Version:                    10.0.26300 N/A Build 26300
System Boot Time:              22/12/2026, 14:47:34
Total Physical Memory:         16.086 MB
```

Disaring agar ringkas. Output lengkap memuat nama komputer, pemilik, dan alamat IP.

## Membaca output

| Bagian output | Arti |
|---|---|
| `OS Version` | Versi dan build |
| `System Boot Time` | Waktu boot terakhir |
| `Hotfix(s)` | Pembaruan terpasang (tidak selalu lengkap) |
| `Hyper-V Requirements` | Kesiapan virtualisasi |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa untuk komputer lokal.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengandalkan daftar hotfix sebagai bukti patch lengkap | Pembaruan bersifat kumulatif; cocokkan nomor build (`winver`). |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Lambat | Wajar; gunakan `ver` bila hanya butuh versi. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Output lengkap membocorkan detail sistem. Samarkan sebelum membagikannya di forum.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `hostnamectl`, `uname -a` |
| Windows (PowerShell) | `Get-ComputerInfo` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Simpan informasi sistem ke CSV.

<details><summary>Buka pembahasan latihan</summary>

`systeminfo /fo csv > info.csv`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-systeminfo
type: single
level: fundamental
question: "Mengapa output `systeminfo` perlu disamarkan sebelum dibagikan?"
options:
  - text: "Memuat password"
    why: "Tidak ada password di dalamnya."
  - text: "Melanggar lisensi Windows"
    why: "Bukan masalah lisensi."
  - text: "File akan rusak"
    why: "Tidak berhubungan."
  - text: "Memuat nama komputer, pemilik terdaftar, IP, dan daftar patch"
    correct: true
    why: "Informasi itu membantu penyerang memilih kerentanan."
ref: "Halaman systeminfo: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman systeminfo, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: systeminfo](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/systeminfo)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
