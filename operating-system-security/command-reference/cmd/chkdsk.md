---
command: "chkdsk"
os: cmd
shells: ["cmd.exe"]
category: "Storage & perbaikan"
description: "Memeriksa dan memperbaiki filesystem."
synopsis: "chkdsk [VOLUME:] [/f] [/r] [/scan] [/spotfix]"
params: ["/f", "/r", "/scan", "/spotfix"]
privilege: "Administrator"
verified: docs
equivalents:
  linux: "fsck ; e2fsck"
  powershell: "Repair-Volume"
spec:
  - { label: "Windows Commands: chkdsk", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk" }
---

# chkdsk — Memeriksa dan memperbaiki filesystem

Memeriksa dan memperbaiki filesystem.

| Identitas | Keterangan |
|---|---|
| Nama command | `chkdsk` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Storage & perbaikan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Menangani volume yang rusak setelah mati listrik atau gejala kegagalan disk.

## Cara kerja internal

Memeriksa metadata NTFS (MFT, indeks, dan descriptor keamanan). Tanpa opsi hanya membaca. `/f` memerlukan volume dikunci; untuk drive sistem pemeriksaan dijadwalkan saat boot. `/scan` memeriksa NTFS secara online.

## Sintaks

```text
chkdsk [VOLUME:] [/f] [/r] [/scan] [/spotfix]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/f` | Perbaiki kesalahan. |
| `/r` | Cari sektor rusak dan pulihkan data (termasuk `/f`); sangat lama. |
| `/scan` | Pemeriksaan online (NTFS). |
| `/spotfix` | Perbaikan singkat hasil `/scan`. |

**Argument:** huruf volume.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> chkdsk E:
The type of the file system is NTFS.
Volume label is LATIHAN.

WARNING!  /F parameter not specified.
Running CHKDSK in read-only mode.

Stage 1: Examining basic file system structure ...
  256 file records processed.
File verification completed.

Windows has scanned the file system and found no problems.
No further action is required.
```

Dipotong. `E:` adalah VHD latihan, bukan disk utama.

## Membaca output

| Bagian output | Arti |
|---|---|
| `found no problems` | Sehat |
| `KB in bad sectors` | Bila lebih dari 0, disk mulai rusak |

## Exit code dan hak akses

- **Exit code:** `0` tidak ada kesalahan; `1` ditemukan dan diperbaiki; `2` pembersihan dilakukan atau dilewati; `3` tidak dapat memeriksa atau kesalahan tidak diperbaiki.
- **Hak akses:** Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menjalankan `/r` pada disk yang sekarat | Memperberat kerja disk. Salin data lebih dulu. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Access Denied as you do not have sufficient privileges` | Buka terminal sebagai Administrator. |
| `Cannot lock current drive` | Volume sedang dipakai; jadwalkan saat reboot atau gunakan `/scan`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/f` dan `/r` mengubah filesystem. Cadangkan data penting. Jangan menghentikannya di tengah jalan.
- **Relevansi keamanan:** Jangan menjalankannya pada disk barang bukti; buat salinan terlebih dahulu.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `fsck`, `e2fsck` |
| Windows (PowerShell) | `Repair-Volume` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Volume data harus tetap online. Pilihan mana yang tepat untuk pemeriksaan awal?

<details><summary>Buka pembahasan latihan</summary>

`chkdsk D: /scan`, lalu `/spotfix` pada jendela pemeliharaan bila ada temuan.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-chkdsk
type: single
level: fundamental
question: "Apa yang harus dilakukan sebelum `chkdsk /r` pada disk yang berbunyi dan sering gagal baca?"
options:
  - text: "Menyalin data penting lebih dulu"
    correct: true
    why: "Pemindaian penuh dapat mempercepat kegagalan total."
  - text: "Memformat disk"
    why: "Menghapus data."
  - text: "Menjalankan `defrag`"
    why: "Menambah beban disk rusak."
  - text: "Menonaktifkan antivirus"
    why: "Tidak berhubungan."
ref: "Halaman chkdsk: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman chkdsk, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: chkdsk](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/chkdsk)
- Materi terkait: [modul](../../windows/fundamentals/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
