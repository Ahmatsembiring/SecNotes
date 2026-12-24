---
command: "arp"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menampilkan pemetaan alamat IP ke MAC di jaringan lokal."
synopsis: "arp -a [IP] [-n ANTARMUKA] | arp -d IP | arp -s IP MAC"
params: ["-a", "-d", "-s"]
privilege: "Pengguna biasa untuk melihat; Administrator untuk mengubah"
verified: tested
equivalents:
  linux: "ip neighbour"
  powershell: "Get-NetNeighbor"
spec:
  - { label: "Windows Commands: arp", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp" }
---

# arp — Menampilkan pemetaan alamat IP ke MAC di jaringan lokal

Menampilkan pemetaan alamat IP ke MAC di jaringan lokal.

| Identitas | Keterangan |
|---|---|
| Nama command | `arp` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Memeriksa komunikasi di segmen yang sama dan mendeteksi alamat ganda.

## Cara kerja internal

Sebelum mengirim ke host satu jaringan, Windows menanyakan MAC pemilik IP melalui ARP dan menyimpannya di cache.

## Sintaks

```text
arp -a [IP] [-n ANTARMUKA] | arp -d IP | arp -s IP MAC
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-a` | Tampilkan cache. |
| `-d` | Hapus entri (Administrator). |
| `-s` | Entri statis (Administrator). |

**Argument:** alamat IP opsional.

## Contoh penggunaan dan output

> **Catatan:** Output berikut berasal dari eksekusi nyata pada 2026-12-24, lalu dipotong; nama komputer, akun, dan alamat diganti dengan nilai fiktif.

### Penggunaan dasar

```bat
C:\LatihanOS> arp -a

Interface: 192.0.2.10 --- 0x9
  Internet Address      Physical Address      Type
  192.0.2.1             00-00-5e-00-53-01     dynamic
  192.0.2.255           ff-ff-ff-ff-ff-ff     static
  224.0.0.22            01-00-5e-00-00-16     static
```

MAC diganti dengan rentang dokumentasi (RFC 7042).

## Membaca output

| Bagian output | Arti |
|---|---|
| `dynamic` | Dipelajari dari jaringan, akan kedaluwarsa |
| `static` | Tetap: broadcast, multicast, atau buatan admin |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa untuk melihat; Administrator untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mencari MAC server di internet | ARP hanya berlaku di segmen lokal; yang terlihat adalah MAC gateway. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Host tidak muncul | Belum ada komunikasi; `ping` dulu lalu ulangi. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Entri statis yang salah memutus komunikasi dengan host itu.
- **Relevansi keamanan:** Dua IP berbeda, salah satunya gateway, dengan MAC sama adalah indikasi ARP spoofing; laporkan ke tim jaringan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `ip neighbour` |
| Windows (PowerShell) | `Get-NetNeighbor` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan entri ARP untuk gateway saja.

<details><summary>Buka pembahasan latihan</summary>

`arp -a ALAMAT_GATEWAY`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-arp
type: single
level: fundamental
question: "MAC siapa yang dipakai saat mengirim paket ke server di internet?"
options:
  - text: "Tidak memakai MAC"
    why: "Ethernet dan Wi-Fi selalu memerlukannya."
  - text: "MAC gateway"
    correct: true
    why: "Paket diserahkan ke router lokal; MAC berubah di setiap lompatan."
  - text: "MAC server tujuan"
    why: "Tidak terlihat dari luar segmennya."
  - text: "MAC broadcast"
    why: "Hanya untuk permintaan ARP."
ref: "Halaman arp: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman arp, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: arp](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/arp)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
