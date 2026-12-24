---
command: "nslookup"
os: cmd
shells: ["cmd.exe"]
category: "Jaringan"
description: "Menanyakan catatan DNS."
synopsis: "nslookup [-type=TIPE] NAMA [SERVER]"
params: ["-type=TIPE", "-debug"]
privilege: "Pengguna biasa"
verified: docs
equivalents:
  linux: "nslookup ; dig"
  powershell: "Resolve-DnsName"
spec:
  - { label: "Windows Commands: nslookup", url: "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup" }
---

# nslookup — Menanyakan catatan DNS

Menanyakan catatan DNS.

| Identitas | Keterangan |
|---|---|
| Nama command | `nslookup` |
| Sistem operasi | Windows (Command Prompt) |
| Shell | Command Prompt (`cmd.exe`) |
| Kategori | Jaringan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Memastikan jawaban server DNS tertentu.

## Cara kerja internal

Mengirim query langsung ke server DNS, tidak melihat cache DNS Windows maupun file `hosts`. Karena itu hasilnya bisa berbeda dari `ping`.

## Sintaks

```text
nslookup [-type=TIPE] NAMA [SERVER]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-type=TIPE` | `A`, `AAAA`, `MX`, `TXT`, `NS`, `SRV`. |
| `-debug` | Rincian. |

**Argument:** nama atau IP, server opsional.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```bat
C:\LatihanOS> nslookup www.contoh.example
Server:  dns.contoh.example
Address:  192.0.2.53

Non-authoritative answer:
Name:    www.contoh.example
Address:  192.0.2.10
```

Dua baris teratas adalah server yang ditanya.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Server` / `Address` | Resolver yang dipakai |
| `Non-authoritative answer` | Jawaban dari cache resolver |
| `Non-existent domain` | Nama tidak ada |

## Exit code dan hak akses

- **Exit code:** Tidak dapat diandalkan; baca teksnya. Untuk skrip gunakan `Resolve-DnsName`.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Bingung saat `ping` dan `nslookup` berbeda | `ping` memakai file `hosts` dan cache; jalankan `ipconfig /displaydns`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `DNS request timed out.` | Server tidak terjangkau; coba server lain sebagai argument kedua. |
| `Server: UnKnown` | Server DNS tidak memiliki catatan PTR; tidak berbahaya. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya query.
- **Relevansi keamanan:** Pada Active Directory, `nslookup -type=SRV _ldap._tcp.dc._msdcs.DOMAIN` menunjukkan domain controller, berguna saat klien gagal bergabung ke domain milik sendiri.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Linux | `nslookup`, `dig` |
| Windows (PowerShell) | `Resolve-DnsName` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Bandingkan jawaban resolver bawaan dengan server `192.0.2.53` untuk nama yang sama.

<details><summary>Buka pembahasan latihan</summary>

`nslookup www.contoh.example` lalu `nslookup www.contoh.example 192.0.2.53`.

</details>

## Uji pemahaman

```quiz
id: cmd-cmd-nslookup
type: single
level: fundamental
question: "`ping nama` menuju alamat lama, `nslookup nama` menampilkan alamat baru. Penyebabnya?"
options:
  - text: "`ping` memakai UDP"
    why: "`ping` memakai ICMP dan tetap butuh resolusi nama."
  - text: "Cache DNS atau file `hosts` Windows"
    correct: true
    why: "`nslookup` melewati keduanya."
  - text: "Server DNS mati"
    why: "`nslookup` berhasil menjawab."
  - text: "Gateway salah"
    why: "Tidak memengaruhi pemetaan nama."
ref: "Halaman nslookup: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman nslookup, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [Windows Commands: nslookup](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/nslookup)
- Materi terkait: [modul](../../windows/cmd/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
