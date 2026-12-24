---
command: "tracert"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menampilkan router menuju sebuah tujuan."
synopsis: "tracert [-d] [-h MAKS] [-w MS] TUJUAN"
params: ["-d", "-h N", "-w MS", "-4", "-6"]
privilege: "Pengguna biasa"
verified: tested
equivalents:
  linux: "traceroute"
  powershell: "Test-NetConnection -TraceRoute"
spec:
  - { label: "Windows Commands: tracert", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert" }
---

# tracert — Menampilkan router menuju sebuah tujuan

Menampilkan router menuju sebuah tujuan.

| Identitas | Keterangan |
|---|---|
| Nama command | `tracert` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menentukan di mana koneksi terputus.

## Cara kerja internal

Mengirim ICMP Echo dengan TTL yang bertambah satu. Berbeda dari `traceroute` Linux yang bawaannya memakai UDP, sehingga hasil keduanya dapat berbeda di belakang firewall.

## Sintaks

```text
tracert [-d] [-h MAKS] [-w MS] TUJUAN
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-d` | Tanpa resolusi nama (lebih cepat). |
| `-h N` | Lompatan maksimum (bawaan 30). |
| `-w MS` | Batas tunggu. |
| `-4`, `-6` | Paksa versi IP. |

**Argument:** tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam pada Windows 11 dengan folder latihan `C:\LatihanOS` pada 2026-12-24. Tanggal dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```bat
C:\LatihanOS> tracert -d 127.0.0.1
Tracing route to 127.0.0.1 over a maximum of 30 hops

  1    <1 ms    <1 ms    <1 ms  127.0.0.1

Trace complete.
```

Loopback hanya satu lompatan.

## Membaca output

Nomor lompatan, tiga waktu tempuh, dan alamat router. `*` berarti tanpa jawaban.

## Exit code dan hak akses

- **Exit code:** `0` umumnya.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap satu baris `* * *` sebagai kerusakan | Router itu hanya tidak membalas ICMP. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Sangat lambat | Tambahkan `-d`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya diagnostik.
- **Relevansi keamanan:** Jalur yang mendadak berubah pada koneksi penting layak ditanyakan ke tim jaringan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `traceroute` |
| Windows (PowerShell) | `Test-NetConnection -TraceRoute` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Jelaskan mengapa `tracert` dan `traceroute` ke tujuan sama bisa berbeda.

<details><summary>Buka pembahasan latihan</summary>

Protokol probe berbeda (ICMP dan UDP); firewall serta penyeimbang beban dapat memperlakukannya berbeda.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-tracert
type: single
level: fundamental
question: "Mengapa menambahkan `-d` pada `tracert`?"
options:
  - text: "Menampilkan detail paket"
    why: "Tidak ada mode seperti itu."
  - text: "Memakai protokol UDP"
    why: "`tracert` tetap memakai ICMP."
  - text: "Menyimpan hasil ke file"
    why: "Gunakan `>`."
  - text: "Melewati resolusi nama setiap router sehingga lebih cepat"
    correct: true
    why: "Hanya alamat yang ditampilkan."
ref: "Halaman tracert: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman tracert, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: tracert](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/tracert)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
