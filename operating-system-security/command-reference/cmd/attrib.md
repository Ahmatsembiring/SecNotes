---
command: "attrib"
os: cmd
shells: ["cmd.exe"]
category: "File & direktori"
description: "Menampilkan atau mengubah atribut file."
synopsis: "attrib [{+|-}r] [{+|-}a] [{+|-}s] [{+|-}h] [FILE] [/s [/d]]"
params: ["+r", "-r", "+h", "-h", "+s", "-s", "+a", "-a", "/s", "/d"]
privilege: "Hak mengubah atribut file"
verified: tested
equivalents:
  linux: "chattr ; lsattr"
  powershell: "Get-ItemProperty ; Set-ItemProperty"
spec:
  - { label: "Windows Commands: attrib", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/attrib" }
---

# attrib — Menampilkan atau mengubah atribut file

Menampilkan atau mengubah atribut file.

| Identitas | Keterangan |
|---|---|
| Nama command | `attrib` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | File & direktori |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengatur read-only, archive, system, dan hidden.

## Cara kerja internal

Atribut adalah penanda sederhana di metadata file, terpisah dari ACL. Atribut read-only mencegah perubahan tak sengaja, bukan mencegah orang yang berhak mengubah file.

## Sintaks

```text
attrib [{+|-}r] [{+|-}a] [{+|-}s] [{+|-}h] [FILE] [/s [/d]]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `+r`, `-r` | Read-only. |
| `+h`, `-h` | Hidden. |
| `+s`, `-s` | System. |
| `+a`, `-a` | Archive (dipakai program backup). |
| `/s`, `/d` | Subfolder / termasuk folder. |

**Argument:** file atau pola.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> attrib +r catatan.txt & attrib catatan.txt & echo ubah >> catatan.txt & attrib -r catatan.txt
A    R               C:\LatihanOS\catatan.txt
Access is denied.
```

Penulisan ditolak selama read-only aktif.

## Membaca output

Huruf di kiri path: `A` archive, `R` read-only, `H` hidden, `S` system.

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Hak mengubah atribut file.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `+h` menyembunyikan data secara aman | Siapa pun dapat melihatnya dengan `dir /a`. |
| Menganggap read-only sebagai kontrol akses | Gunakan ACL (`icacls`). |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Not resetting hidden file` | Hapus sekaligus: `attrib -s -h file`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Mengubah atribut file sistem dapat mengganggu Windows.
- **Relevansi keamanan:** File dengan atribut `H` dan `S` di folder pengguna patut diperiksa, karena tersembunyi ganda.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `chattr`, `lsattr` |
| Windows (PowerShell) | `Get-ItemProperty`, `Set-ItemProperty` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan semua file tersembunyi di profil Anda.

<details><summary>Buka pembahasan latihan</summary>

`dir %USERPROFILE% /a:h`, atau `attrib %USERPROFILE%\*`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-attrib
type: single
level: fundamental
question: "Apakah `attrib +r` cukup untuk melindungi file dari pengguna lain?"
options:
  - text: "Ya, hanya Administrator yang dapat menghapusnya"
    why: "Pemilik juga dapat."
  - text: "Tidak, karena hanya berlaku di CMD"
    why: "Atribut berlaku untuk semua program."
  - text: "Tidak, siapa pun yang berhak mengubah file dapat menghapus atributnya"
    correct: true
    why: "Kontrol akses sebenarnya adalah ACL."
  - text: "Ya, setara permission"
    why: "Atribut bukan permission."
ref: "Halaman attrib: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman attrib, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: attrib](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/attrib)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
