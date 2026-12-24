---
command: "sc"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Memeriksa dan mengatur layanan melalui Service Control Manager."
synopsis: "sc {query|queryex|qc|start|stop|config} [LAYANAN] [OPSI]"
params: ["query", "qc", "start", "stop", "config NAMA start= demand", "qfailure"]
privilege: "Pengguna biasa untuk melihat; Administrator untuk mengubah"
verified: tested
equivalents:
  linux: "systemctl"
  powershell: "Get-Service ; Get-CimInstance Win32_Service"
spec:
  - { label: "Windows Commands: sc-query", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query" }
---

# sc — Memeriksa dan mengatur layanan melalui Service Control Manager

Memeriksa dan mengatur layanan melalui Service Control Manager.

| Identitas | Keterangan |
|---|---|
| Nama command | `sc` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat keadaan, akun, dan jalur program sebuah layanan.

## Cara kerja internal

`sc.exe` berbicara langsung dengan Service Control Manager. `query` menampilkan keadaan sekarang, `qc` menampilkan konfigurasi. Pada `config`, spasi setelah tanda `=` wajib: `start= auto`.

## Sintaks

```text
sc {query|queryex|qc|start|stop|config} [LAYANAN] [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `query` | Keadaan; `queryex` menambah PID. |
| `qc` | Konfigurasi. |
| `start`, `stop` | Mulai / hentikan. |
| `config NAMA start= demand` | Ubah jenis start (`auto`, `demand`, `disabled`). |
| `qfailure` | Tindakan saat gagal. |

**Argument:** nama layanan (bukan nama tampilan).

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> sc query eventlog
SERVICE_NAME: eventlog
        TYPE               : 30  WIN32
        STATE              : 4  RUNNING
                                (STOPPABLE, NOT_PAUSABLE, ACCEPTS_SHUTDOWN)
        WIN32_EXIT_CODE    : 0  (0x0)
        SERVICE_EXIT_CODE  : 0  (0x0)
        CHECKPOINT         : 0x0
        WAIT_HINT          : 0x0
```

Keadaan sekarang.

```bat
C:\LatihanOS> sc qc eventlog
[SC] QueryServiceConfig SUCCESS

SERVICE_NAME: eventlog
        TYPE               : 20  WIN32_SHARE_PROCESS
        START_TYPE         : 2   AUTO_START
        ERROR_CONTROL      : 1   NORMAL
        BINARY_PATH_NAME   : C:\WINDOWS\System32\svchost.exe -k LocalServiceNetworkRestricted -p
        LOAD_ORDER_GROUP   : Event Log
        TAG                : 0
        DISPLAY_NAME       : Windows Event Log
        DEPENDENCIES       :
        SERVICE_START_NAME : NT AUTHORITY\LocalService
```

Konfigurasi: jenis start, program, dan akun.

## Membaca output

| Bagian output | Arti |
|---|---|
| `STATE` | `4 RUNNING`, `1 STOPPED`, `2 START_PENDING` |
| `WIN32_EXIT_CODE` | Kode kesalahan terakhir; `0` normal |
| `BINARY_PATH_NAME` | Program yang dijalankan |
| `SERVICE_START_NAME` | Akun layanan |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; kode kesalahan Windows bila gagal, mis. `1060` layanan tidak ada, `5` akses ditolak.
- **Hak akses:** Pengguna biasa untuk melihat; Administrator untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `sc config nama start=auto` | Harus ada spasi: `start= auto`. |
| Mengetik `sc` di Windows PowerShell 5.1 | `sc` adalah alias `Set-Content` dan dapat menulis file. Ketik `sc.exe`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `FAILED 1060` | Gunakan nama layanan, bukan nama tampilan; cari dengan `sc query state= all`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Mengubah layanan sistem dapat mengganggu boot.
- **Relevansi keamanan:** `BINARY_PATH_NAME` berspasi tanpa tanda kutip dan file layanan yang dapat ditulis pengguna biasa adalah temuan audit yang harus diperbaiki.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `systemctl` |
| Windows (PowerShell) | `Get-Service`, `Get-CimInstance Win32_Service` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tentukan akun yang menjalankan layanan `Spooler`.

<details><summary>Buka pembahasan latihan</summary>

`sc qc spooler`, lalu lihat `SERVICE_START_NAME` (bawaannya `LocalSystem`).

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-sc
type: single
level: fundamental
question: "Mengapa di Windows PowerShell 5.1 sebaiknya mengetik `sc.exe`?"
options:
  - text: "`sc` sudah dihapus"
    why: "Masih tersedia."
  - text: "Agar outputnya berupa object"
    why: "`sc.exe` tetap menghasilkan teks."
  - text: "`sc` adalah alias `Set-Content`"
    correct: true
    why: "`sc query eventlog` malah membuat file bernama `query`."
  - text: "Agar berjalan sebagai Administrator"
    why: "Ekstensi tidak mengubah hak."
ref: "Halaman sc: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman sc, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: sc-query](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query)
- Materi terkait: [modul](../../windows/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
