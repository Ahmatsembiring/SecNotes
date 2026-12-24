---
command: "route"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menampilkan dan mengubah tabel routing."
synopsis: "route [-p] [-4 | -6] {print | add | change | delete} [TUJUAN] [mask NETMASK] [GATEWAY] [metric N]"
params: ["print", "add", "delete", "change", "-p", "metric N"]
privilege: "Pengguna biasa untuk melihat; Administrator untuk mengubah"
verified: tested
equivalents:
  linux: "ip route"
  powershell: "Get-NetRoute"
spec:
  - { label: "Windows Commands: route_ws2008", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/route_ws2008" }
---

# route — Menampilkan dan mengubah tabel routing

Menampilkan dan mengubah tabel routing.

| Identitas | Keterangan |
|---|---|
| Nama command | `route` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui jalur keluar setiap jaringan, terutama saat memakai VPN.

## Cara kerja internal

Windows memilih rute dengan prefix paling spesifik; bila sama, metric terkecil menang. Rute tambahan hilang setelah reboot kecuali memakai `-p`.

## Sintaks

```text
route [-p] [-4 | -6] {print | add | change | delete} [TUJUAN] [mask NETMASK] [GATEWAY] [metric N]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `print` | Tampilkan. |
| `add`, `delete`, `change` | Ubah rute. |
| `-p` | Permanen. |
| `metric N` | Prioritas. |

**Argument:** tujuan, netmask, gateway.

## Contoh penggunaan dan output

> **Catatan:** Output berikut berasal dari eksekusi nyata pada 2026-12-24, lalu dipotong; nama komputer, akun, dan alamat diganti dengan nilai fiktif.

### Penggunaan dasar

```bat
C:\LatihanOS> route print -4
===========================================================================
Active Routes:
Network Destination        Netmask          Gateway       Interface  Metric
          0.0.0.0          0.0.0.0        192.0.2.1      192.0.2.10     50
        127.0.0.0        255.0.0.0         On-link         127.0.0.1    331
        192.0.2.0    255.255.255.0         On-link      192.0.2.10    306
```

Dipotong. Baris pertama adalah default route.

## Membaca output

| Bagian output | Arti |
|---|---|
| `0.0.0.0  0.0.0.0` | Rute bawaan |
| `On-link` | Terhubung langsung |
| `Persistent Routes` | Rute permanen |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa untuk melihat; Administrator untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menambah rute tanpa `mask` | Dianggap satu host (`255.255.255.255`). |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| VPN aktif tetapi server internal tidak terjangkau | Periksa apakah ada rute untuk subnet itu. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Rute yang salah memutus koneksi, termasuk Remote Desktop.
- **Relevansi keamanan:** Rute permanen tak dikenal dapat membelokkan lalu lintas; tinjau bagian *Persistent Routes*.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ip route` |
| Windows (PowerShell) | `Get-NetRoute` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Dari dua rute `10.0.0.0/8` metric 10 dan `10.1.0.0/16` metric 500, mana yang dipakai untuk `10.1.2.3`?

<details><summary>Buka pembahasan latihan</summary>

`10.1.0.0/16`. Prefix terpanjang selalu menang; metric hanya dibandingkan bila panjang prefix sama.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-route
type: single
level: fundamental
question: "Apa fungsi `-p` pada `route add`?"
options:
  - text: "Memilih protokol"
    why: "Tidak ada opsi protokol."
  - text: "Menyimpan rute agar bertahan setelah reboot"
    correct: true
    why: "Tanpa `-p`, rute hanya sementara."
  - text: "Menampilkan rute"
    why: "Itu `print`."
  - text: "Menetapkan prioritas"
    why: "Itu `metric`."
ref: "Halaman route: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman route, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: route_ws2008](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/route_ws2008)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
