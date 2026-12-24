---
command: "icacls"
os: cmd
shells: ["cmd.exe"]
category: "User & permission"
description: "Menampilkan dan mengubah ACL file serta folder NTFS."
synopsis: "icacls NAMA [/grant[:r] SID:IZIN] [/deny SID:IZIN] [/remove SID] [/inheritance:{e|d|r}] [/save FILE] [/t] [/c]"
params: ["/grant SID:IZIN", "/deny", "/remove", "/inheritance:d", "/save", "/restore", "/reset", "/t"]
privilege: "Pengguna biasa untuk melihat; pemilik atau pemegang *Change permissions* untuk mengubah"
verified: tested
equivalents:
  linux: "chmod ; getfacl ; setfacl"
  powershell: "Get-Acl ; Set-Acl"
spec:
  - { label: "Windows Commands: icacls", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls" }
---

# icacls — Menampilkan dan mengubah ACL file serta folder NTFS

Menampilkan dan mengubah ACL file serta folder NTFS.

| Identitas | Keterangan |
|---|---|
| Nama command | `icacls` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | User & permission |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa dan memperbaiki hak akses dari command line.

## Cara kerja internal

Setiap objek NTFS memiliki DACL berisi *access control entry* (ACE). Entri eksplisit dievaluasi sebelum yang diwarisi, dan *deny* sebelum *allow* pada tingkat yang sama. Hak dari semua group yang cocok digabungkan.

## Sintaks

```text
icacls NAMA [/grant[:r] SID:IZIN] [/deny SID:IZIN] [/remove SID] [/inheritance:{e|d|r}] [/save FILE] [/t] [/c]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/grant SID:IZIN` | Tambah izin; `/grant:r` mengganti izin lama untuk SID itu. |
| `/deny` | Tolak eksplisit. |
| `/remove` | Hapus entri. |
| `/inheritance:d` | Salin warisan menjadi eksplisit, lalu putuskan. |
| `/save`, `/restore` | Cadangkan / pulihkan ACL. |
| `/reset` | Kembalikan ke warisan. |
| `/t` | Rekursif. |

**Argument:** file atau folder.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> icacls catatan.txt
catatan.txt BUILTIN\Administrators:(I)(F)
            NT AUTHORITY\SYSTEM:(I)(F)
            BUILTIN\Users:(I)(RX)
            NT AUTHORITY\Authenticated Users:(I)(M)

Successfully processed 1 files; Failed processing 0 files
```

`(I)` berarti diwarisi dari folder induk.

### Penggunaan lanjutan yang aman

```bat
C:\LatihanOS> icacls proyek /save acl.bak /t & icacls catatan.txt /grant Users:(M) & icacls catatan.txt | findstr Users & icacls catatan.txt /reset
processed file: proyek
processed file: proyek\.env.contoh
processed file: proyek\README.txt
processed file: proyek\src
processed file: proyek\src\config.ini
processed file: proyek\src\sapa.sh
Successfully processed 6 files; Failed processing 0 files
processed file: catatan.txt
Successfully processed 1 files; Failed processing 0 files
catatan.txt BUILTIN\Users:(M)
            BUILTIN\Users:(I)(RX)
            NT AUTHORITY\Authenticated Users:(I)(M)
processed file: catatan.txt
Successfully processed 1 files; Failed processing 0 files
```

Cadangkan dulu, ubah, periksa, lalu kembalikan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `(F)`, `(M)`, `(RX)`, `(R)`, `(W)` | Full, Modify, Read & execute, Read, Write |
| `(OI)` / `(CI)` | Diwariskan ke file / ke subfolder |
| `(IO)` | Hanya untuk anak |
| `(I)` | Entri warisan |
| `(DENY)` / `(N)` | Penolakan / tanpa akses |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa untuk melihat; pemilik atau pemegang *Change permissions* untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `/grant Everyone:F` untuk "memperbaiki" akses | Setara `chmod 777`. Beri hak minimum kepada group yang tepat. |
| Memakai `/deny` sebagai kebiasaan | Menimpa izin group lain dan membingungkan; lebih baik tidak memberi izin. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Tetap ditolak padahal ada `(F)` | Periksa entri deny, share permission, dan apakah token sudah diperbarui (login ulang). |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `/t` pada folder sistem dapat merusak Windows. Selalu `/save` lebih dulu.
- **Relevansi keamanan:** Cari `Everyone`, `Users:(M)`, atau `Authenticated Users:(M)` pada folder program dan skrip yang dijalankan layanan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `chmod`, `getfacl`, `setfacl` |
| Windows (PowerShell) | `Get-Acl`, `Set-Acl` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Beri group `Keuangan` hak baca pada folder `laporan` beserta isinya di masa depan.

<details><summary>Buka pembahasan latihan</summary>

`icacls laporan /grant "Keuangan:(OI)(CI)(RX)"`. `(OI)(CI)` mewariskan ke file dan subfolder.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-icacls
type: single
level: fundamental
question: "Apa arti `BUILTIN\\Users:(I)(RX)`?"
options:
  - text: "Hanya berlaku untuk subfolder"
    why: "Itu `(IO)` bersama `(CI)`."
  - text: "Group Users mewarisi hak baca dan eksekusi dari folder induk"
    correct: true
    why: "`(I)` inherited, `(RX)` read & execute."
  - text: "Users dilarang membaca"
    why: "Larangan ditandai `(DENY)`."
  - text: "Users dapat menghapus file"
    why: "Butuh `(M)` atau `(D)`."
ref: "Halaman icacls: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman icacls, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: icacls](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls)
- Materi terkait: [modul](../../windows/permissions/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
