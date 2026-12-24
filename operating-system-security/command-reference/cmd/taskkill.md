---
command: "taskkill"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Menghentikan proses berdasarkan PID atau nama."
synopsis: "taskkill {/pid PID | /im NAMA | /fi FILTER} [/t] [/f]"
params: ["/pid", "/im", "/t", "/f"]
privilege: "Pemilik proses; Administrator untuk proses pengguna lain"
verified: docs
equivalents:
  linux: "kill ; pkill"
  powershell: "Stop-Process"
spec:
  - { label: "Windows Commands: taskkill", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill" }
---

# taskkill — Menghentikan proses berdasarkan PID atau nama

Menghentikan proses berdasarkan PID atau nama.

| Identitas | Keterangan |
|---|---|
| Nama command | `taskkill` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Menutup program yang tidak merespons.

## Cara kerja internal

Tanpa `/f`, Windows meminta program menutup jendelanya, sehingga masih sempat menyimpan data. Dengan `/f`, proses diakhiri seketika.

## Sintaks

```text
taskkill {/pid PID | /im NAMA | /fi FILTER} [/t] [/f]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/pid` | PID target. |
| `/im` | Nama program; `*` diperbolehkan bersama filter. |
| `/t` | Termasuk proses anak. |
| `/f` | Paksa. |

**Argument:** tidak ada selain nilai opsi.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> start notepad & taskkill /im notepad.exe
SUCCESS: Sent termination signal to the process "notepad.exe" with PID 4120.
```

Permintaan rapi: Notepad dapat menanyakan penyimpanan. Gunakan Notepad kosong yang Anda buka sendiri.

```bat
C:\LatihanOS> taskkill /pid 4120 /f
SUCCESS: The process with PID 4120 has been terminated.
```

Paksa: hanya bila cara pertama tidak berhasil.

## Membaca output

`SUCCESS: ...` atau `ERROR: ...` beserta alasannya.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `128` proses tidak ditemukan; `1` kesalahan lain.
- **Hak akses:** Pemilik proses; Administrator untuk proses pengguna lain.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Memakai `/im` untuk program dengan banyak jendela | Semua ikut tertutup. Pakai `/pid`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `ERROR: The process with PID N could not be terminated.` | Tambahkan `/f`, atau proses dilindungi sistem. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Data yang belum disimpan hilang dengan `/f`. Menghentikan proses sistem dapat menyebabkan Windows restart.
- **Relevansi keamanan:** Catat PID, induk, path, dan koneksi sebelum menghentikan proses mencurigakan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `kill`, `pkill` |
| Windows (PowerShell) | `Stop-Process` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Hentikan `notepad.exe` latihan beserta anaknya dengan rapi.

<details><summary>Buka pembahasan latihan</summary>

`taskkill /im notepad.exe /t`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-taskkill
type: single
level: fundamental
question: "Mengapa mencoba `taskkill` tanpa `/f` lebih dulu?"
options:
  - text: "`/f` menghapus programnya"
    why: "Hanya prosesnya yang berakhir."
  - text: "Program sempat menyimpan data dan menutup file"
    correct: true
    why: "`/f` mengakhiri seketika."
  - text: "`/f` memerlukan reboot"
    why: "Tidak."
  - text: "Tanpa `/f` lebih cepat"
    why: "Justru dapat lebih lama."
ref: "Halaman taskkill: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman taskkill, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: taskkill](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
