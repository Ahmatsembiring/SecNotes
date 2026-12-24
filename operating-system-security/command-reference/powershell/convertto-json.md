---
command: "ConvertTo-Json"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Teks"
description: "Mengubah object menjadi teks JSON."
synopsis: "<object> | ConvertTo-Json [-Depth <Int32>] [-Compress]"
params: ["-Depth N", "-Compress"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "jq"
  cmd: "—"
spec:
  - { label: "Microsoft Learn: ConvertTo-Json", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertto-json" }
---

# ConvertTo-Json — Mengubah object menjadi teks JSON

Mengubah object menjadi teks JSON.

| Identitas | Keterangan |
|---|---|
| Nama command | `ConvertTo-Json` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengirim data ke API atau menyimpan konfigurasi.

## Cara kerja internal

Menelusuri property sampai kedalaman tertentu, bawaannya 2. Tingkat yang lebih dalam diubah menjadi teks; PowerShell 7 memberi peringatan, Windows PowerShell 5.1 tidak.

## Sintaks

```text
<object> | ConvertTo-Json [-Depth <Int32>] [-Compress]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Depth N` | Kedalaman. |
| `-Compress` | Satu baris. |

**Argument:** object melalui pipeline atau `-InputObject`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-ChildItem data | Select-Object Name, Length | ConvertTo-Json
[
    {
        "Name":  "jabatan.csv",
        "Length":  135
    },
    {
        "Name":  "pegawai.csv",
        "Length":  380
    },
    {
        "Name":  "server.json",
        "Length":  535
    }
]
```

Beberapa object menjadi array.

```powershell
PS C:\LatihanOS> @{a=@{b=@{c=@{d=1}}}} | ConvertTo-Json -Compress; @{a=@{b=@{c=@{d=1}}}} | ConvertTo-Json -Compress -Depth 5
{"a":{"b":{"c":"System.Collections.Hashtable"}}}
{"a":{"b":{"c":{"d":1}}}}
```

Baris pertama kehilangan data karena kedalaman bawaan hanya 2.

## Membaca output

Teks JSON.

## Exit code dan hak akses

- **Exit code:** Tidak memakai exit code.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Lupa `-Depth` | Struktur dalam berubah menjadi `System.Collections.Hashtable`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Array satu elemen menjadi object | Bungkus: `ConvertTo-Json -InputObject @($data)`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Periksa isi sebelum mengirim; object proses atau environment dapat memuat rahasia.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `jq` |
| Windows (Command Prompt) | — |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Baca `server.json`, lalu tampilkan nama server yang statusnya tidak aktif.

<details><summary>Buka pembahasan latihan</summary>

`(Get-Content data\server.json -Raw | ConvertFrom-Json)` lalu saring dengan `Where-Object`. Periksa dulu strukturnya memakai `Get-Member`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-convertto-json
type: single
level: fundamental
question: "Hasil `ConvertTo-Json` memuat teks `System.Collections.Hashtable`. Perbaikannya?"
options:
  - text: "Jalankan sebagai Administrator"
    why: "Tidak berpengaruh."
  - text: "Naikkan `-Depth`"
    correct: true
    why: "Kedalaman bawaan 2 memotong struktur."
  - text: "Tambahkan `-Compress`"
    why: "Hanya menghilangkan spasi."
  - text: "Pakai `Export-Csv`"
    why: "CSV tidak mendukung struktur bertingkat."
ref: "Halaman ConvertTo-Json: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ConvertTo-Json, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: ConvertTo-Json](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/convertto-json)
- Materi terkait: [modul](../../windows/powershell/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
