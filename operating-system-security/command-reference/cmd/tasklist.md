---
command: "tasklist"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Menampilkan proses yang berjalan."
synopsis: "tasklist [/fi FILTER] [/svc | /m [MODUL] | /v] [/fo {table|list|csv}] [/nh]"
params: ["/fi \"FILTER\"", "/svc", "/v", "/m", "/fo csv", "/nh"]
privilege: "Pengguna biasa; rincian proses pengguna lain memerlukan Administrator"
verified: tested
equivalents:
  linux: "ps aux"
  powershell: "Get-Process"
spec:
  - { label: "Windows Commands: tasklist", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist" }
---

# tasklist — Menampilkan proses yang berjalan

Menampilkan proses yang berjalan.

| Identitas | Keterangan |
|---|---|
| Nama command | `tasklist` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menemukan PID, pemakaian memori, dan layanan di balik sebuah proses.

## Cara kerja internal

Mengambil potret daftar proses. `/svc` memetakan PID ke layanan Windows, yang penting karena satu `svchost.exe` dapat menampung beberapa layanan.

## Sintaks

```text
tasklist [/fi FILTER] [/svc | /m [MODUL] | /v] [/fo {table|list|csv}] [/nh]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/fi "FILTER"` | Saring, mis. `"imagename eq notepad.exe"`, `"memusage gt 100000"`, `"pid eq 4"`. |
| `/svc` | Layanan di setiap proses. |
| `/v` | Rinci: pengguna, status, waktu CPU, judul jendela. |
| `/m` | Modul (DLL) yang dimuat. |
| `/fo csv`, `/nh` | Format CSV / tanpa header. |

**Argument:** tidak ada; memakai filter.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> tasklist /svc /fi "services eq eventlog"
Image Name                     PID Services
========================= ======== ============================================
svchost.exe                   3376 EventLog
```

Mencari proses yang menampung layanan Event Log.

```bat
C:\LatihanOS> tasklist /fi "imagename eq tidakada.exe"
INFO: No tasks are running which match the specified criteria.
```

Filter tanpa hasil tetap exit `0`; periksa teksnya di dalam skrip.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Image Name` | Nama program |
| `PID` | Nomor proses |
| `Session#` | `0` untuk layanan, `1` dan seterusnya untuk pengguna |
| `Mem Usage` | *Working set* dalam KB |

## Exit code dan hak akses

- **Exit code:** `0` berhasil, termasuk tanpa hasil; `1` kesalahan.
- **Hak akses:** Pengguna biasa; rincian proses pengguna lain memerlukan Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap banyak `svchost.exe` sebagai malware | Normal. Periksa `/svc` dan lokasi programnya. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Kolom pengguna `N/A` | Jalankan sebagai Administrator. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Proses sistem yang berjalan dari folder pengguna, atau `svchost.exe` tanpa layanan, patut diselidiki.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ps aux` |
| Windows (PowerShell) | `Get-Process` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan proses yang memakai memori di atas 200 MB.

<details><summary>Buka pembahasan latihan</summary>

`tasklist /fi "memusage gt 204800"`. Satuannya KB.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-tasklist
type: single
level: fundamental
question: "Bagaimana mengetahui layanan yang berjalan di `svchost.exe` PID 1652?"
options:
  - text: "`netstat -an`"
    why: "Menampilkan koneksi tanpa PID."
  - text: "`tasklist /svc /fi \"pid eq 1652\"`"
    correct: true
    why: "Memetakan PID ke nama layanan."
  - text: "`tasklist /v`"
    why: "Menampilkan pengguna dan judul jendela."
  - text: "`taskkill /pid 1652`"
    why: "Menghentikan proses."
ref: "Halaman tasklist: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tasklist, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: tasklist](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tasklist)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
