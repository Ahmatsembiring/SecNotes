---
command: "netstat"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menampilkan koneksi dan port yang mendengarkan."
synopsis: "netstat [-a] [-n] [-o] [-b] [-p PROTOKOL] [-r] [-s] [INTERVAL]"
params: ["-a", "-n", "-o", "-b", "-p tcp", "-r"]
privilege: "Pengguna biasa; `-b` Administrator"
verified: tested
equivalents:
  linux: "ss -tlnp"
  powershell: "Get-NetTCPConnection"
spec:
  - { label: "Windows Commands: netstat", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat" }
---

# netstat — Menampilkan koneksi dan port yang mendengarkan

Menampilkan koneksi dan port yang mendengarkan.

| Identitas | Keterangan |
|---|---|
| Nama command | `netstat` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjawab program mana yang membuka port.

## Cara kerja internal

Membaca tabel koneksi TCP/IP. Kolom terakhir dengan `-o` adalah PID yang dapat dicocokkan memakai `tasklist`.

## Sintaks

```text
netstat [-a] [-n] [-o] [-b] [-p PROTOKOL] [-r] [-s] [INTERVAL]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-a` | Termasuk port yang mendengarkan. |
| `-n` | Numerik. |
| `-o` | PID. |
| `-b` | Nama program (Administrator). |
| `-p tcp` | Protokol. |
| `-r` | Tabel rute. |

**Argument:** interval pengulangan (detik) opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut berasal dari eksekusi nyata pada 2026-12-24, lalu dipotong; nama komputer, akun, dan alamat diganti dengan nilai fiktif.

### Penggunaan dasar

```bat
C:\LatihanOS> netstat -ano -p tcp | findstr LISTENING
  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1652
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING       4
  TCP    127.0.0.1:5037         0.0.0.0:0              LISTENING       17536
```

Dipotong. Port 135 (RPC) dan 445 (SMB) terbuka di semua adapter; 5037 hanya lokal.

```bat
C:\LatihanOS> tasklist /fi "pid eq 1652" /svc

Image Name                     PID Services
========================= ======== ============================================
svchost.exe                   1652 RpcEptMapper, RpcSs
```

Mencocokkan PID dengan layanan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Local Address` | `0.0.0.0` semua adapter, `127.0.0.1` hanya lokal |
| `Foreign Address` | Lawan bicara |
| `State` | `LISTENING`, `ESTABLISHED`, `TIME_WAIT`, `CLOSE_WAIT` |
| Kolom terakhir | PID; `4` adalah kernel (System) |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa; `-b` Administrator.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Tanpa `-n` sehingga lambat | Resolusi nama balik memperlambat. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Port dipakai tetapi PID `4` | Biasanya `http.sys` (IIS); lihat `netsh http show servicestate`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Bandingkan port terbuka dengan daftar yang diharapkan. Port listening belum tentu dapat diakses; periksa juga firewall.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ss -tlnp` |
| Windows (PowerShell) | `Get-NetTCPConnection` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Temukan proses yang memakai port 8080.

<details><summary>Buka pembahasan latihan</summary>

`netstat -ano | findstr :8080`, lalu `tasklist /fi "pid eq PID"`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-netstat
type: single
level: fundamental
question: "`netstat -ano` menampilkan `127.0.0.1:5432 LISTENING 5120`. Siapa yang dapat terhubung?"
options:
  - text: "Tidak ada, port tertutup"
    why: "`LISTENING` berarti menunggu koneksi."
  - text: "Hanya program di komputer yang sama"
    correct: true
    why: "Alamat loopback tidak dapat dijangkau dari jaringan."
  - text: "Semua komputer di LAN"
    why: "Itu `0.0.0.0`."
  - text: "Hanya Administrator"
    why: "Port tidak dibatasi menurut group."
ref: "Halaman netstat: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman netstat, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: netstat](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
