---
command: "nslookup"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Alat query DNS sederhana yang tersedia di Linux dan Windows."
synopsis: "nslookup [-type=TIPE] NAMA [SERVER]"
params: ["-type=TIPE", "-debug"]
privilege: "Pengguna biasa"
verified: docs
equivalents:
  cmd: "nslookup"
  powershell: "Resolve-DnsName"
spec:
  - { label: "nslookup — BIND 9 manual pages", url: "https://bind9.readthedocs.io/en/latest/manpages.html" }
---

# nslookup — Alat query DNS sederhana yang tersedia di Linux dan Windows

Alat query DNS sederhana yang tersedia di Linux dan Windows.

| Identitas | Keterangan |
|---|---|
| Nama command | `nslookup` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diverifikasi dari dokumentasi (belum diuji) |

## Definisi dan fungsi utama

Pemeriksaan DNS cepat dengan command yang sama di kedua sistem operasi.

## Cara kerja internal

Seperti `dig`, mengirim query langsung ke server DNS dan mengabaikan `/etc/hosts`. Tanpa argument, ia masuk ke mode interaktif.

## Sintaks

```text
nslookup [-type=TIPE] NAMA [SERVER]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-type=TIPE` | Jenis catatan, mis. `-type=MX`. |
| `-debug` | Rincian respons. |

**Argument:** nama atau IP, lalu server opsional.

## Contoh penggunaan dan output

> **Catatan:** **Simulasi** — output berikut disusun berdasarkan format pada dokumentasi resmi, bukan hasil rekaman. Pakai untuk belajar membaca struktur, bukan sebagai nilai acuan.

### Penggunaan dasar

```console
$ nslookup www.contoh.example
Server:         127.0.0.53
Address:        127.0.0.53#53

Non-authoritative answer:
Name:   www.contoh.example
Address: 192.0.2.10
```

Dua baris pertama adalah server yang menjawab, bukan alamat yang dicari.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Server` / `Address` (atas) | Resolver yang ditanya |
| `Non-authoritative answer` | Jawaban dari cache resolver |
| `** server can't find ...: NXDOMAIN` | Nama tidak ada |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Pengguna biasa.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Membaca alamat resolver sebagai jawaban | Lihat bagian setelah `Name:`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `connection timed out; no servers could be reached` | Resolver tidak terjangkau; periksa `resolvectl status`. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Tidak ada.
- **Relevansi keamanan:** Bandingkan hasil dari resolver internal dan publik untuk menemukan DNS yang dimanipulasi atau *split-horizon*.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `nslookup` |
| Windows (PowerShell) | `Resolve-DnsName` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tanyakan catatan MX `contoh.example` ke server `198.51.100.53`.

<details><summary>Buka pembahasan latihan</summary>

`nslookup -type=MX contoh.example 198.51.100.53`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-nslookup
type: single
level: fundamental
question: "Apa arti \"Non-authoritative answer\"?"
options:
  - text: "Anda tidak punya izin"
    why: "Itu `REFUSED`."
  - text: "Jawaban berasal dari resolver, bukan server pemilik zona"
    correct: true
    why: "Wajar untuk hampir semua query sehari-hari."
  - text: "Jawabannya palsu"
    why: "Tidak menunjukkan pemalsuan."
  - text: "Domain belum terdaftar"
    why: "Itu `NXDOMAIN`."
ref: "Halaman nslookup: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman nslookup, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [nslookup — BIND 9 manual pages](https://bind9.readthedocs.io/en/latest/manpages.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
