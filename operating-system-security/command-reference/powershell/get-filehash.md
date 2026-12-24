---
command: "Get-FileHash"
os: powershell
shells: ["Windows PowerShell 5.1", "PowerShell 7"]
category: "Log & keamanan"
description: "Menghitung hash file untuk pemeriksaan integritas."
synopsis: "Get-FileHash [-Path] <String[]> [-Algorithm <String>]"
params: ["-Algorithm", "-LiteralPath"]
privilege: "Hak baca"
verified: tested
equivalents:
  linux: "sha256sum"
  cmd: "certutil -hashfile"
spec:
  - { label: "Microsoft Learn: Get-FileHash", url: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash" }
---

# Get-FileHash — Menghitung hash file untuk pemeriksaan integritas

Menghitung hash file untuk pemeriksaan integritas.

| Identitas | Keterangan |
|---|---|
| Nama command | `Get-FileHash` |
| Sistem operasi | Windows (PowerShell) |
| Shell | Windows PowerShell 5.1 dan PowerShell 7 |
| Kategori | Log & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memverifikasi unduhan dan mencatat bukti.

## Cara kerja internal

Membaca seluruh isi file dan menghitung hash; bawaannya SHA256. Nama file tidak memengaruhi hasil.

## Sintaks

```text
Get-FileHash [-Path] <String[]> [-Algorithm <String>]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-Algorithm` | `SHA256` (bawaan), `SHA384`, `SHA512`, `SHA1`, `MD5`. |
| `-LiteralPath` | Path tanpa wildcard. |

**Argument:** satu atau beberapa path.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```powershell
PS C:\LatihanOS> Get-FileHash catatan.txt | Select-Object Algorithm, Hash
Algorithm Hash
--------- ----
SHA256    1C9D3004A47666958BBFE3F648192C6939696DD24C6E246EAD78E48F3927C669
```

Sama dengan hasil `sha256sum` untuk isi yang sama, hanya memakai huruf besar.

```powershell
PS C:\LatihanOS> $harap = (Get-FileHash catatan.txt).Hash.ToLower(); (Get-FileHash catatan.txt).Hash -eq $harap
True
```

`-eq` tidak membedakan huruf besar dan kecil.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Algorithm` | Algoritma |
| `Hash` | Nilai heksadesimal |
| `Path` | File |

## Exit code dan hak akses

- **Exit code:** Kesalahan bila file tidak terbaca.
- **Hak akses:** Hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membandingkan dengan mata | Gunakan `-eq`. |
| Memakai MD5 atau SHA1 untuk keamanan | Keduanya sudah dapat ditabrakkan; gunakan SHA256. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `The process cannot access the file` | File dikunci program lain. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Hash membuktikan keutuhan, bukan penerbit. Untuk program gunakan juga `Get-AuthenticodeSignature`.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `sha256sum` |
| Windows (Command Prompt) | `certutil -hashfile` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Simpan hash semua file di `proyek` ke `dasar.csv`.

<details><summary>Buka pembahasan latihan</summary>

`Get-ChildItem proyek -Recurse -File | Get-FileHash | Export-Csv dasar.csv -NoTypeInformation`.

</details>

## Uji pemahaman

```quiz
id: cmd-powershell-get-filehash
type: single
level: fundamental
question: "Hash unduhan cocok dengan yang tertulis di situs penyedia. Apa yang belum terbukti?"
options:
  - text: "Bahwa unduhan utuh"
    why: "Itu justru terbukti."
  - text: "Bahwa isinya sama dengan yang di-hash penyedia"
    why: "Itu juga terbukti."
  - text: "Bahwa algoritmanya SHA256"
    why: "Terlihat di output."
  - text: "Bahwa situs dan file tersebut asli milik penyedia"
    correct: true
    why: "Bila situs diubah penyerang, hash ikut diubah. Periksa tanda tangan digital."
ref: "Halaman Get-FileHash: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman Get-FileHash, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Microsoft Learn: Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash)
- Materi terkait: [modul](../../security/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
