---
command: "whoami"
os: cmd
shells: ["cmd.exe"]
category: "Sistem & proses"
description: "Menampilkan identitas, group, dan privilege pengguna saat ini."
synopsis: "whoami [/upn | /fqdn | /user | /groups | /priv | /all] [/fo {table|list|csv}]"
params: ["/user", "/groups", "/priv", "/all", "/fo"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "whoami ; id"
  powershell: "whoami ; [Security.Principal.WindowsIdentity]::GetCurrent()"
spec:
  - { label: "Windows Commands: whoami", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami" }
---

# whoami — Menampilkan identitas, group, dan privilege pengguna saat ini

Menampilkan identitas, group, dan privilege pengguna saat ini.

| Identitas | Keterangan |
|---|---|
| Nama command | `whoami` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Sistem & proses |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui dengan hak apa Anda berjalan, termasuk apakah sesi sudah *elevated*.

## Cara kerja internal

Membaca *access token* proses. Administrator yang belum elevated memiliki token tersaring: group Administrators tampil sebagai *Group used for deny only*.

## Sintaks

```text
whoami [/upn | /fqdn | /user | /groups | /priv | /all] [/fo {table|list|csv}]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `/user` | Nama dan SID. |
| `/groups` | Keanggotaan group dan integrity level. |
| `/priv` | Privilege. |
| `/all` | Semuanya. |
| `/fo` | Format output. |

**Argument:** tidak ada.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> whoami
PC-LATIHAN\siswa
```

`KOMPUTER\pengguna`. Nama pada contoh disamarkan.

```bat
C:\LatihanOS> whoami /groups /fo csv /nh | findstr /i "Label Administrators"
"NT AUTHORITY\Local account and member of Administrators group","Well-known group","S-1-5-114","Group used for deny only"
"BUILTIN\Administrators","Alias","S-1-5-32-544","Group used for deny only"
"Mandatory Label\Medium Mandatory Level","Label","S-1-16-8192",""
```

*Medium Mandatory Level* dan *deny only* berarti sesi belum elevated.

### Penggunaan lanjutan yang aman

```bat
C:\LatihanOS> whoami /priv
PRIVILEGES INFORMATION
----------------------

Privilege Name                Description                          State
============================= ==================================== ========
SeAssignPrimaryTokenPrivilege Replace a process level token        Disabled
SeShutdownPrivilege           Shut down the system                 Disabled
SeChangeNotifyPrivilege       Bypass traverse checking             Enabled
SeUndockPrivilege             Remove computer from docking station Disabled
SeIncreaseWorkingSetPrivilege Increase a process working set       Disabled
SeTimeZonePrivilege           Change the time zone                 Disabled
```

Privilege yang `Disabled` tetap dimiliki, hanya belum diaktifkan program.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Mandatory Label\...` | Integrity level: Medium (biasa), High (elevated), System |
| `Group used for deny only` | Tidak memberi hak, hanya dipakai untuk larangan |
| `State` | Privilege aktif atau tidak |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengira anggota Administrators otomatis berhak penuh | UAC memberi token tersaring sampai Anda memilih *Run as administrator*. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Group baru tidak muncul | Token dibuat saat login; logout lalu login kembali. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** `/priv` membantu memastikan akun layanan tidak memiliki privilege berlebih.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `whoami`, `id` |
| Windows (PowerShell) | `whoami`, `[Security.Principal.WindowsIdentity]::GetCurrent()` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bagaimana membuktikan terminal berjalan elevated?

<details><summary>Buka pembahasan latihan</summary>

`whoami /groups | findstr "S-1-16-12288"`. SID itu adalah *High Mandatory Level*.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-whoami
type: single
level: fundamental
question: "`whoami /groups` menampilkan Administrators sebagai \"deny only\". Artinya?"
options:
  - text: "Akun diblokir"
    why: "Akun tetap berfungsi normal."
  - text: "Group rusak"
    why: "Ini perilaku UAC yang diharapkan."
  - text: "Akun bukan anggota Administrators"
    why: "Keanggotaannya justru terlihat."
  - text: "Akun adalah administrator, tetapi sesi ini belum elevated"
    correct: true
    why: "UAC menyaring token."
ref: "Halaman whoami: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman whoami, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: whoami](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/whoami)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
