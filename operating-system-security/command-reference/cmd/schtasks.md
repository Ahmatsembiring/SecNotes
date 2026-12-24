---
command: "schtasks"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Membuat dan memeriksa tugas terjadwal."
synopsis: "schtasks {/create|/query|/run|/end|/change|/delete} [OPSI]"
params: ["/create", "/query", "/run", "/end", "/delete", "/ru"]
privilege: "Pengguna biasa untuk tugas sendiri; Administrator untuk akun lain"
verified: docs
equivalents:
  linux: "crontab ; systemctl list-timers"
  powershell: "Get-ScheduledTask ; Register-ScheduledTask"
spec:
  - { label: "Windows Commands: schtasks", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks" }
---

# schtasks — Membuat dan memeriksa tugas terjadwal

Membuat dan memeriksa tugas terjadwal.

| Identitas | Keterangan |
|---|---|
| Nama command | `schtasks` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Menjalankan backup dan pemeliharaan secara otomatis.

## Cara kerja internal

Tugas disimpan oleh layanan Task Scheduler (`Schedule`) dan dapat dipicu waktu, login, boot, atau event.

## Sintaks

```text
schtasks {/create|/query|/run|/end|/change|/delete} [OPSI]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/create` | Buat; `/tn` nama, `/tr` program, `/sc` jadwal, `/st` jam. |
| `/query` | Daftar; `/v /fo list` rinci. |
| `/run`, `/end` | Jalankan / hentikan sekarang. |
| `/delete` | Hapus. |
| `/ru` | Akun yang menjalankan. |

**Argument:** tidak ada selain nilai opsi.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> schtasks /create /tn "Latihan\Backup" /tr "C:\LatihanOS\backup.cmd" /sc daily /st 21:00
SUCCESS: The scheduled task "Latihan\Backup" has successfully been created.
```

```bat
C:\LatihanOS> schtasks /query /tn "Latihan\Backup"

Folder: \Latihan
TaskName                                 Next Run Time          Status
======================================== ====================== ===============
Backup                                   24/12/2026 21:00:00    Ready
```

```bat
C:\LatihanOS> schtasks /delete /tn "Latihan\Backup" /f
SUCCESS: The scheduled task "Latihan\Backup" was successfully deleted.
```

Selalu bersihkan tugas latihan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Next Run Time` | Waktu eksekusi berikutnya |
| `Status` | `Ready`, `Running`, `Disabled` |
| `Last Result` (dengan `/v`) | `0` berhasil; `267011` belum pernah berjalan |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa untuk tugas sendiri; Administrator untuk akun lain.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Path berspasi pada `/tr` | Kutip di dalam kutip: `"\"C:\Folder Saya\a.cmd\""`. |
| Menulis password pada `/rp` | Terlihat di riwayat. Gunakan `/rp *` atau gMSA. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Berjalan manual tetapi gagal terjadwal | Direktori kerja dan akun berbeda; pakai path absolut dan periksa log *TaskScheduler/Operational*. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tugas dengan akun SYSTEM memiliki hak penuh.
- **Relevansi keamanan:** Tinjau tugas secara berkala (`/query /fo csv /v`). Tugas tak dikenal harus dapat dijelaskan; event 4698 mencatat pembuatan tugas bila audit aktif.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `crontab`, `systemctl list-timers` |
| Windows (PowerShell) | `Get-ScheduledTask`, `Register-ScheduledTask` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Buat tugas mingguan setiap Senin pukul 07.00.

<details><summary>Buka pembahasan latihan</summary>

`schtasks /create /tn "Latihan\Senin" /tr "C:\LatihanOS\laporan.cmd" /sc weekly /d MON /st 07:00`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-schtasks
type: single
level: fundamental
question: "Tugas berhasil dijalankan manual tetapi gagal saat terjadwal. Penyebab paling umum?"
options:
  - text: "Akun, direktori kerja, atau environment berbeda"
    correct: true
    why: "Tugas terjadwal tidak mewarisi sesi Anda."
  - text: "Jam komputer rusak"
    why: "Tugas tidak akan berjalan sama sekali atau waktunya salah."
  - text: "`schtasks` hanya untuk Administrator"
    why: "Pengguna biasa boleh memilikinya."
  - text: "Tugas hanya berjalan sekali seumur hidup"
    why: "Bergantung pada `/sc`."
ref: "Halaman schtasks: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman schtasks, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: schtasks](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks)
- Materi terkait: [modul](../../windows/processes/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
