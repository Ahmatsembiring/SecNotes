---
command: "hostname"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Menampilkan nama komputer."
synopsis: "hostname"
params: []
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "hostname"
  powershell: "$env:COMPUTERNAME"
spec:
  - { label: "Windows Commands: hostname", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/hostname" }
---

# hostname — Menampilkan nama komputer

Menampilkan nama komputer.

| Identitas | Keterangan |
|---|---|
| Nama command | `hostname` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memastikan komputer yang benar sebelum melakukan perubahan.

## Cara kerja internal

Menampilkan bagian host dari nama lengkap komputer. Berbeda dari Linux, versi Windows tidak dapat mengubah nama.

## Sintaks

```text
hostname
```

## Parameter

Command ini tidak memerlukan parameter untuk pemakaian sehari-hari.

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> hostname
PC-LATIHAN
```

Nama pada contoh disamarkan.

## Membaca output

Satu baris nama.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` bila diberi parameter selain `/?`.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mencoba `hostname NAMA_BARU` | Tidak didukung; gunakan `Rename-Computer` di PowerShell. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Nama berbeda dari DNS | Periksa sufiks domain dengan `ipconfig /all`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Cantumkan nama host di setiap catatan bukti atau perubahan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `hostname` |
| Windows (PowerShell) | `$env:COMPUTERNAME` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan nama komputer melalui variabel.

<details><summary>Buka pembahasan latihan</summary>

`echo %COMPUTERNAME%`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-hostname
type: single
level: fundamental
question: "Cara mengganti nama komputer Windows dari command line?"
options:
  - text: "`ren COMPUTER baru`"
    why: "`ren` untuk file."
  - text: "`Rename-Computer` di PowerShell sebagai Administrator, lalu reboot"
    correct: true
    why: "`hostname` di Windows hanya menampilkan."
  - text: "`hostname baru`"
    why: "Tidak didukung."
  - text: "`set COMPUTERNAME=baru`"
    why: "Hanya mengubah variabel sesi."
ref: "Halaman hostname: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman hostname, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: hostname](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/hostname)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
