---
command: "host"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menampilkan jawaban DNS dalam kalimat ringkas."
synopsis: "host [OPSI] NAMA [SERVER]"
params: ["-t TIPE", "-a", "-v", "-W DETIK"]
privilege: "Pengguna biasa"
verified: docs
equivalents:
  cmd: "nslookup"
  powershell: "Resolve-DnsName"
spec:
  - { label: "host — BIND 9 manual pages", url: "https://bind9.readthedocs.io/en/latest/manpages.html" }
---

# host — Menampilkan jawaban DNS dalam kalimat ringkas

Menampilkan jawaban DNS dalam kalimat ringkas.

| Identitas | Keterangan |
|---|---|
| Nama command | `host` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Cara tercepat mengubah nama ke alamat atau sebaliknya.

## Cara kerja internal

Tanpa `-t`, `host` menanyakan `A`, `AAAA`, dan `MX` sekaligus. Alamat IP otomatis diubah menjadi query PTR.

## Sintaks

```text
host [OPSI] NAMA [SERVER]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-t TIPE` | Jenis catatan. |
| `-a` | Semua (`ANY`, sering dibatasi server). |
| `-v` | Rinci seperti `dig`. |
| `-W DETIK` | Batas tunggu. |

**Argument:** nama atau IP, server opsional.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ host www.contoh.example
www.contoh.example has address 192.0.2.10
```

Sengaja ringkas dan mudah dibaca.

```console
$ host 192.0.2.10
10.2.0.192.in-addr.arpa domain name pointer web.contoh.example.
```

Reverse lookup: oktet dibalik di bawah `in-addr.arpa`.

## Membaca output

Kalimat seperti `has address`, `mail is handled by`, `domain name pointer`, atau `not found: 3(NXDOMAIN)`.

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mempercayai PTR sebagai bukti identitas | Pemilik blok IP bebas mengisi PTR. Cocokkan kembali dengan catatan `A`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `not found: 2(SERVFAIL)` | Masalah di server/zona; telusuri dengan `dig +trace`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Membantu memberi konteks alamat pada log, tetapi bukan bukti tunggal.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `nslookup` |
| Windows (PowerShell) | `Resolve-DnsName` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan name server sebuah domain.

<details><summary>Buka pembahasan latihan</summary>

`host -t NS contoh.example`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-host
type: single
level: fundamental
question: "Bagaimana cara memverifikasi hasil reverse lookup?"
options:
  - text: "Memakai `ping`"
    why: "Tidak memverifikasi kepemilikan nama."
  - text: "Memakai `-a`"
    why: "Hanya menambah jenis catatan."
  - text: "Query kembali nama yang didapat dan cocokkan alamatnya"
    correct: true
    why: "Disebut *forward-confirmed reverse DNS*."
  - text: "Mengulang `host IP` dua kali"
    why: "Tetap sumber yang sama."
ref: "Halaman host: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman host, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [host — BIND 9 manual pages](https://bind9.readthedocs.io/en/latest/manpages.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
