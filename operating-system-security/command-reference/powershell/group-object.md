---
command: "Group-Object"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "PowerShell inti"
description: "Mengelompokkan object dengan nilai sama dan menghitungnya."
synopsis: "<object> | Group-Object [[-Property] <Object[]>] [-NoElement] [-AsHashTable]"
params: ["-NoElement", "-AsHashTable"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "sort | uniq -c"
  cmd: "—"
spec:
  - { label: "Microsoft Learn: Group-Object", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/group-object" }
---

# Group-Object — Mengelompokkan object dengan nilai sama dan menghitungnya

Mengelompokkan object dengan nilai sama dan menghitungnya.

| Identitas | Keterangan |
|---|---|
| Nama command | `Group-Object` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | PowerShell inti |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Statistik frekuensi, setara `sort | uniq -c`.

## Cara kerja internal

Menghasilkan object `GroupInfo` dengan `Count`, `Name`, dan `Group` (anggota). Input tidak perlu diurutkan.

## Sintaks

```text
<object> | Group-Object [[-Property] <Object[]>] [-NoElement] [-AsHashTable]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-NoElement` | Tanpa daftar anggota. |
| `-AsHashTable` | Hasil berupa hashtable. |

**Argument:** property atau script block.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-Content log\akses.log | Group-Object { ($_ -split ' ')[8] } -NoElement | Sort-Object Count -Descending
Count Name
----- ----
    6 200
    4 401
    3 503
    1 304
    1 404
    1 302
```

Jumlah per status HTTP. Kolom kesembilan pada format log *combined* berindeks 8.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Count` | Jumlah anggota |
| `Name` | Nilai pengelompokan |
| `Group` | Object anggota |

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengurutkan input dulu seperti `uniq` | Tidak diperlukan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Memori membengkak | Tambahkan `-NoElement`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Menemukan alamat atau akun dengan jumlah kegagalan yang tidak wajar.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `sort \| uniq -c` |
| Windows (Command Prompt) | — |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hitung jumlah pegawai per kota.

<details><summary>Buka pembahasan latihan</summary>

`Import-Csv data\pegawai.csv | Group-Object kota -NoElement`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-group-object
type: single
level: fundamental
question: "Property mana yang berisi object asli setiap kelompok?"
options:
  - text: "`Count`"
    why: "Berisi jumlah."
  - text: "`Name`"
    why: "Berisi nilai pengelompokan."
  - text: "`Values`"
    why: "Berisi nilai kunci, bukan anggotanya."
  - text: "`Group`"
    correct: true
    why: "Hilang bila memakai `-NoElement`."
ref: "Halaman Group-Object: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Group-Object, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Group-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/group-object)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
