---
command: "findstr"
os: cmd
shells: ["cmd.exe"]
category: "Teks"
description: "Mencari teks atau regex di dalam file."
synopsis: "findstr [/i] [/n] [/s] [/v] [/m] [/r] [/c:\"TEKS\"] [/g:FILE] TEKS [FILE...]"
params: ["/c:\"TEKS\"", "/r", "/i", "/n", "/s", "/m", "/v", "/b", "/e", "/g:FILE"]
privilege: "Hak baca"
verified: tested
equivalents:
  linux: "grep"
  powershell: "Select-String"
spec:
  - { label: "Windows Commands: findstr", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/findstr" }
---

# findstr — Mencari teks atau regex di dalam file

Mencari teks atau regex di dalam file.

| Identitas | Keterangan |
|---|---|
| Nama command | `findstr` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Teks |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Padanan terdekat `grep` di Command Prompt.

## Cara kerja internal

Tanpa `/c`, spasi pada teks berarti ATAU: `"Failed password"` cocok dengan baris berisi *Failed* atau *password*. Regex-nya terbatas: ada `.`, `*`, `^`, `$`, `[ ]`, `\<`, `\>`, tetapi tidak ada `+`, `?`, `|`, atau `{n}`.

## Sintaks

```text
findstr [/i] [/n] [/s] [/v] [/m] [/r] [/c:"TEKS"] [/g:FILE] TEKS [FILE...]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/c:"TEKS"` | Teks literal termasuk spasi. |
| `/r` | Perlakukan sebagai regex. |
| `/i` | Abaikan huruf besar/kecil. |
| `/n` | Nomor baris. |
| `/s` | Termasuk subfolder. |
| `/m` | Hanya nama file. |
| `/v` | Baris yang tidak cocok. |
| `/b`, `/e` | Cocok di awal / akhir baris. |
| `/g:FILE` | Baca pola dari file. |

**Argument:** pola lalu file atau wildcard.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> findstr /n /c:"Failed password" log\auth.log
3:Dec 20 08:02:41 web-01 sshd[1240]: Failed password for invalid user admin from 203.0.113.55 port 40022 ssh2
4:Dec 20 08:02:44 web-01 sshd[1240]: Failed password for invalid user admin from 203.0.113.55 port 40022 ssh2
5:Dec 20 08:02:49 web-01 sshd[1244]: Failed password for root from 203.0.113.55 port 40031 ssh2
6:Dec 20 08:10:05 web-01 sshd[1301]: Failed password for bunga from 192.0.2.24 port 52200 ssh2
```

Satu frasa utuh.

```bat
C:\LatihanOS> findstr /s /m "ERROR" *.log
log\aplikasi.log
```

Nama file yang memuat kata itu.

### Penggunaan lanjutan yang aman

```bat
C:\LatihanOS> findstr /r /c:" 50[0-9] " log\akses.log
192.0.2.24 - - [20/Dec/2026:08:05:44 +0700] "GET /laporan HTTP/1.1" 503 197 "-" "Mozilla/5.0"
192.0.2.24 - - [20/Dec/2026:08:05:50 +0700] "GET /laporan HTTP/1.1" 503 197 "-" "Mozilla/5.0"
198.51.100.7 - - [20/Dec/2026:08:06:02 +0700] "GET /laporan HTTP/1.1" 503 197 "-" "Mozilla/5.0"
```

Respons HTTP 5xx pada log akses.

## Membaca output

Baris yang cocok; diawali nama file bila lebih dari satu file, dan `N:` dengan `/n`.

## Exit code dan hak akses

- **Exit code:** `0` ditemukan; `1` tidak ditemukan; `2` kesalahan.
- **Hak akses:** Hak baca.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `findstr "dua kata" file` | Mencari salah satu kata; gunakan `/c:`. |
| Memakai `\\|` atau `+` seperti `grep -E` | Tidak didukung; beri beberapa pola dipisah spasi. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| File UTF-16 tidak cocok | Ubah dulu dengan `type file | findstr ...` atau pakai `Select-String`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Penelusuran log cepat di server tanpa alat tambahan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `grep` |
| Windows (PowerShell) | `Select-String` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan baris `akses.log` dari `203.0.113.55` dengan status 401.

<details><summary>Buka pembahasan latihan</summary>

`findstr /b "203.0.113.55" log\akses.log | findstr /c:" 401 "`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-findstr
type: single
level: fundamental
question: "Baris apa yang cocok dengan `findstr \"disk penuh\" log.txt`?"
options:
  - text: "Baris yang memuat keduanya dalam urutan apa pun"
    why: "`findstr` tidak memiliki operator DAN."
  - text: "Tidak ada, harus memakai `/r`"
    why: "Pencarian tetap berjalan."
  - text: "Baris yang memuat `disk` atau `penuh`"
    correct: true
    why: "Spasi memisahkan beberapa pola."
  - text: "Hanya baris berisi frasa \"disk penuh\""
    why: "Membutuhkan `/c:\"disk penuh\"`."
ref: "Halaman findstr: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman findstr, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: findstr](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/findstr)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
