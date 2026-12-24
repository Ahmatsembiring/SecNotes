---
command: "xcopy"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menyalin file dan pohon direktori."
synopsis: "xcopy SUMBER [TUJUAN] [/e] [/i] [/h] [/y] [/d[:tanggal]] [/l] [/o]"
params: ["/e", "/i", "/h", "/d", "/l", "/o", "/y"]
privilege: "Hak baca sumber dan tulis tujuan; `/o` memerlukan hak tambahan"
verified: tested
equivalents:
  linux: "cp -r"
  powershell: "Copy-Item -Recurse"
spec:
  - { label: "Windows Commands: xcopy", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/xcopy" }
---

# xcopy — Menyalin file dan pohon direktori

Menyalin file dan pohon direktori.

| Identitas | Keterangan |
|---|---|
| Nama command | `xcopy` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Penyalinan rekursif sederhana. Untuk pekerjaan baru gunakan `robocopy`.

## Cara kerja internal

Program eksternal (`xcopy.exe`) yang membaca daftar file lalu menyalinnya. Tidak memiliki mekanisme melanjutkan atau mencoba ulang sebaik `robocopy`.

## Sintaks

```text
xcopy SUMBER [TUJUAN] [/e] [/i] [/h] [/y] [/d[:tanggal]] [/l] [/o]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/e` | Semua subfolder termasuk yang kosong; `/s` tanpa yang kosong. |
| `/i` | Anggap tujuan sebagai folder. |
| `/h` | Termasuk file tersembunyi dan sistem. |
| `/d` | Hanya file yang lebih baru. |
| `/l` | Tampilkan daftar tanpa menyalin. |
| `/o` | Sertakan pemilik dan ACL. |
| `/y` | Timpa tanpa bertanya. |

**Argument:** sumber dan tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> xcopy data cadangan\data /e /i /l
data\jabatan.csv
data\pegawai.csv
data\server.json
3 File(s)
```

`/l` hanya menampilkan rencana.

```bat
C:\LatihanOS> xcopy data cadangan\data /e /i /y
data\jabatan.csv
data\pegawai.csv
data\server.json
3 File(s) copied
```

Penyalinan sebenarnya.

## Membaca output

Path setiap file, lalu `N File(s) copied`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` tidak ada file; `2` dihentikan Ctrl+C; `4` gagal inisialisasi (memori/disk/sintaks); `5` gagal menulis disk.
- **Hak akses:** Hak baca sumber dan tulis tujuan; `/o` memerlukan hak tambahan.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Ditanya apakah tujuan file atau folder | Tambahkan `/i`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Insufficient memory` | Path melebihi 254 karakter; gunakan `robocopy`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/y` menimpa file tujuan tanpa bertanya.
- **Relevansi keamanan:** Salinan bukan cadangan bila berada di disk yang sama atau dapat ditulis akun yang sama.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `cp -r` |
| Windows (PowerShell) | `Copy-Item -Recurse` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan file yang akan disalin bila hanya mengambil yang berubah sejak 1 Desember 2026.

<details><summary>Buka pembahasan latihan</summary>

`xcopy data cadangan\data /e /i /d:12-01-2026 /l`. Format tanggal selalu `m-d-y`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-xcopy
type: single
level: fundamental
question: "Exit code `1` dari `xcopy` berarti?"
options:
  - text: "Dihentikan pengguna"
    why: "Itu `2`."
  - text: "Tidak ada file yang ditemukan untuk disalin"
    correct: true
    why: "Periksa pola sumber dan opsi `/h`."
  - text: "Berhasil dengan satu file"
    why: "Berhasil adalah `0`."
  - text: "Disk penuh"
    why: "Termasuk kode `4`."
ref: "Halaman xcopy: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman xcopy, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: xcopy](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/xcopy)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
