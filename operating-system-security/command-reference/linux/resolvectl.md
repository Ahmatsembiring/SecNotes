---
command: "resolvectl"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Memeriksa dan mengendalikan systemd-resolved."
synopsis: "resolvectl [status | query NAMA | statistics | flush-caches | dns | domain]"
params: ["status", "query NAMA", "flush-caches", "statistics", "--type=TIPE"]
privilege: "Pengguna biasa; perubahan memerlukan otorisasi"
verified: tested
equivalents:
  cmd: "ipconfig /displaydns ; ipconfig /flushdns"
  powershell: "Get-DnsClientServerAddress ; Clear-DnsClientCache"
spec:
  - { label: "resolvectl(1) — Linux manual page", url: "https://man7.org/linux/man-pages/man1/resolvectl.1.html" }
---

# resolvectl — Memeriksa dan mengendalikan systemd-resolved

Memeriksa dan mengendalikan systemd-resolved.

| Identitas | Keterangan |
|---|---|
| Nama command | `resolvectl` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Melihat server DNS yang benar-benar dipakai per antarmuka dan menguji resolusi seperti dilakukan aplikasi.

## Cara kerja internal

`systemd-resolved` menyediakan resolver lokal di `127.0.0.53`. Karena itu `/etc/resolv.conf` hanya menampilkan alamat tersebut; server sebenarnya terlihat lewat `resolvectl`. Query-nya menghormati `/etc/hosts` dan cache.

## Sintaks

```text
resolvectl [status | query NAMA | statistics | flush-caches | dns | domain]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `status` | Server DNS dan domain setiap antarmuka. |
| `query NAMA` | Resolusi nama. |
| `flush-caches` | Kosongkan cache. |
| `statistics` | Statistik cache. |
| `--type=TIPE` | Jenis catatan untuk `query`. |

**Argument:** sub-perintah.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ resolvectl query localhost
localhost: 127.0.0.1                                        -- link: lo
           ::1                                              -- link: lo

-- Information acquired via protocol DNS in 1.5ms.
-- Data is authenticated: yes; Data was acquired via local or encrypted transport: yes
-- Data from: synthetic
```

Dijawab dari data lokal, tanpa jaringan.

```console
$ resolvectl status --no-pager | head -5
Global
         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported
  resolv.conf mode: foreign
Current DNS Server: 127.0.0.11
       DNS Servers: 127.0.0.11
```

Pengaturan global. `127.0.0.11` adalah server DNS bawaan Docker di container laboratorium.

## Membaca output

| Bagian output | Arti |
|---|---|
| `Current DNS Server` | Server yang sedang dipakai |
| `DNS Servers` | Seluruh server terkonfigurasi |
| `Data is authenticated: yes/no` | Hasil validasi DNSSEC atau sumber lokal tepercaya |
| `Data from: synthetic/cache/network` | Asal jawaban |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; bukan nol bila gagal.
- **Hak akses:** Pengguna biasa; perubahan memerlukan otorisasi.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menyunting `/etc/resolv.conf` langsung | Biasanya ditimpa. Atur di Netplan/NetworkManager atau `/etc/systemd/resolved.conf`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Nama lama masih dipakai | `sudo resolvectl flush-caches`. |
| `sd_bus_open_system: No such file or directory` | systemd-resolved tidak berjalan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `flush-caches` aman; query berikutnya sedikit lebih lambat.
- **Relevansi keamanan:** Memperlihatkan server DNS yang disisipkan VPN atau konfigurasi tidak dikenal.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `ipconfig /displaydns`, `ipconfig /flushdns` |
| Windows (PowerShell) | `Get-DnsClientServerAddress`, `Clear-DnsClientCache` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

`/etc/resolv.conf` berisi `127.0.0.53`. Bagaimana mengetahui server DNS sebenarnya?

<details><summary>Buka pembahasan latihan</summary>

`resolvectl status`, atau baca `/run/systemd/resolve/resolv.conf`.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-resolvectl
type: single
level: fundamental
question: "Mengapa `/etc/resolv.conf` hanya berisi `127.0.0.53`?"
options:
  - text: "File rusak"
    why: "Isinya normal di Ubuntu."
  - text: "Aplikasi diarahkan ke stub resolver systemd-resolved"
    correct: true
    why: "Stub meneruskan ke server yang sebenarnya."
  - text: "DNS tidak dikonfigurasi"
    why: "Alamat itu justru berfungsi sebagai perantara."
  - text: "Server ini adalah DNS publik"
    why: "Loopback hanya dapat diakses lokal."
ref: "Halaman resolvectl: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman resolvectl, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [resolvectl(1) — Linux manual page](https://man7.org/linux/man-pages/man1/resolvectl.1.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
