---
command: "sfc"
os: cmd
shells: ["cmd.exe"]
category: "Storage & perbaikan"
description: "Memeriksa dan memulihkan file sistem Windows yang dilindungi."
synopsis: "sfc [/scannow] [/verifyonly] [/scanfile=FILE] [/verifyfile=FILE]"
params: ["/scannow", "/verifyonly", "/scanfile=PATH"]
privilege: "Administrator"
verified: docs
equivalents:
  linux: "dpkg -V ; rpm -Va"
  powershell: "Repair-WindowsImage"
spec:
  - { label: "Windows Commands: sfc", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sfc" }
---

# sfc — Memeriksa dan memulihkan file sistem Windows yang dilindungi

Memeriksa dan memulihkan file sistem Windows yang dilindungi.

| Identitas | Keterangan |
|---|---|
| Nama command | `sfc` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Storage & perbaikan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Menangani komponen Windows yang rusak atau berubah.

## Cara kerja internal

Membandingkan file sistem dengan salinan di *component store* (`C:\Windows\WinSxS`) dan menggantinya bila berbeda. Bila component store ikut rusak, perbaiki dulu dengan DISM.

## Sintaks

```text
sfc [/scannow] [/verifyonly] [/scanfile=FILE] [/verifyfile=FILE]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/scannow` | Periksa dan perbaiki semuanya. |
| `/verifyonly` | Periksa saja. |
| `/scanfile=PATH` | Satu file. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> sfc /verifyonly
Beginning system scan.  This process will take some time.

Beginning verification phase of system scan.
Verification 100% complete.

Windows Resource Protection did not find any integrity violations.
```

Pemeriksaan tanpa perubahan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `did not find any integrity violations` | Sehat |
| `found corrupt files and successfully repaired them` | Sudah diperbaiki |
| `found corrupt files but was unable to fix some of them` | Lanjutkan dengan DISM lalu ulangi |

## Exit code dan hak akses

- **Exit code:** Tidak didokumentasikan secara rinci; baca pesannya dan `C:\Windows\Logs\CBS\CBS.log`.
- **Hak akses:** Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menjalankannya untuk aplikasi pihak ketiga yang rusak | Hanya memeriksa file Windows. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `You must be an administrator running a console session` | Buka terminal elevated. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Mengganti file sistem dengan versi asli; umumnya aman.
- **Relevansi keamanan:** Perubahan tak terduga pada file sistem dapat berarti kerusakan atau gangguan; simpan log CBS.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `dpkg -V`, `rpm -Va` |
| Windows (PowerShell) | `Repair-WindowsImage` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Susun urutan perbaikan bila `sfc` tidak mampu memperbaiki.

<details><summary>Buka pembahasan latihan</summary>

`DISM /Online /Cleanup-Image /RestoreHealth`, lalu ulangi `sfc /scannow`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-sfc
type: single
level: fundamental
question: "Dari mana `sfc` mengambil file pengganti?"
options:
  - text: "Component store `WinSxS` di komputer yang sama"
    correct: true
    why: "Karena itu DISM diperlukan bila store rusak."
  - text: "Internet"
    why: "DISM yang dapat mengambil dari Windows Update."
  - text: "Recycle Bin"
    why: "Tidak dipakai."
  - text: "System Restore"
    why: "Mekanisme terpisah."
ref: "Halaman sfc: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sfc, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: sfc](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sfc)
- Materi terkait: [modul](../../windows/fundamentals/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
