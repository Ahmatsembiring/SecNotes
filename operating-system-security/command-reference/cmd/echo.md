---
command: "echo"
os: cmd
shells: ["cmd.exe"]
category: "Teks"
description: "Menampilkan teks atau mengatur penampilan command dalam batch."
synopsis: "echo [TEKS] | echo [on|off]"
params: ["on", "off", "echo."]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "echo"
  powershell: "Write-Output"
spec:
  - { label: "Windows Commands: echo", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/echo" }
---

# echo — Menampilkan teks atau mengatur penampilan command dalam batch

Menampilkan teks atau mengatur penampilan command dalam batch.

| Identitas | Keterangan |
|---|---|
| Nama command | `echo` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mencetak pesan, menampilkan variabel, dan menulis teks ke file melalui pengalihan.

## Cara kerja internal

Command internal. Variabel `%NAMA%` diganti sebelum `echo` berjalan. Karakter `& | < > ^` bermakna khusus dan harus diloloskan dengan `^`. Berbeda dari shell Linux, tanda kutip ikut dicetak.

## Sintaks

```text
echo [TEKS] | echo [on|off]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `on`, `off` | Tampilkan/sembunyikan command dalam batch. |
| `echo.` | Baris kosong (`echo(` lebih aman). |

**Argument:** teks bebas.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> echo Pengguna: %OS% & echo "dengan kutip"
Pengguna: Windows_NT
"dengan kutip"
```

Tanda kutip ikut tercetak.

```bat
C:\LatihanOS> echo A ^& B > hasil.txt & type hasil.txt
A & B
```

`^` meloloskan `&`; `>` menulis ke file.

## Membaca output

Teks yang diberikan.

## Exit code dan hak akses

- **Exit code:** Tidak mengubah `ERRORLEVEL` dengan makna khusus.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `echo teks>file` berisi angka di akhir | `echo nilai 2>file` mengalihkan stream 2. Tulis pengalihan di depan: `>file echo nilai 2`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Muncul `ECHO is on.` | Variabel kosong; gunakan `echo(%VAR%`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `>` menimpa file tanpa peringatan; `>>` menambahkan.
- **Relevansi keamanan:** Jangan mencetak password ke layar atau log batch.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `echo` |
| Windows (PowerShell) | `Write-Output` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tambahkan tanggal dan jam ke akhir `log.txt`.

<details><summary>Buka pembahasan latihan</summary>

`echo %DATE% %TIME% >> log.txt`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-echo
type: single
level: fundamental
question: "Batch menampilkan `ECHO is on.` padahal seharusnya nilai variabel. Mengapa?"
options:
  - text: "Batch dijalankan sebagai Administrator"
    why: "Tidak berpengaruh."
  - text: "Variabel kosong sehingga `echo` berjalan tanpa argument"
    correct: true
    why: "Tanpa argument, `echo` melaporkan statusnya."
  - text: "Variabel bernilai \"on\""
    why: "Pesannya akan berupa `on` saja dan mengubah mode."
  - text: "`echo` rusak"
    why: "Perilaku ini normal."
ref: "Halaman echo: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman echo, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: echo](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/echo)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
