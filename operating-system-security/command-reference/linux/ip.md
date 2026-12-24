---
command: "ip"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menampilkan dan mengatur antarmuka, alamat, rute, dan tabel tetangga."
synopsis: "ip [OPSI] {address|link|route|neighbour} {show|add|del|...}"
params: ["-br", "-4", "-6", "-c", "-s", "-j", "route get IP"]
privilege: "Pengguna biasa untuk melihat; root untuk mengubah"
verified: tested
equivalents:
  cmd: "ipconfig ; route print"
  powershell: "Get-NetIPConfiguration ; Get-NetRoute"
spec:
  - { label: "ip(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/ip.8.html" }
---

# ip — Menampilkan dan mengatur antarmuka, alamat, rute, dan tabel tetangga

Menampilkan dan mengatur antarmuka, alamat, rute, dan tabel tetangga.

| Identitas | Keterangan |
|---|---|
| Nama command | `ip` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Pengganti `ifconfig`, `route`, dan `arp` untuk memeriksa konfigurasi jaringan host.

## Cara kerja internal

`ip` berbicara dengan kernel melalui soket *netlink*. Perubahan langsung berlaku tetapi hilang setelah reboot, karena konfigurasi permanen disimpan oleh Netplan, NetworkManager, atau systemd-networkd.

## Sintaks

```text
ip [OPSI] {address|link|route|neighbour} {show|add|del|...}
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-br` | Ringkas, satu baris per antarmuka. |
| `-4`, `-6` | Hanya IPv4 atau IPv6. |
| `-c` | Warna. |
| `-s` | Statistik; bersama `link` menampilkan error dan paket dibuang. |
| `-j` | Output JSON. |
| `route get IP` | Rute yang akan dipilih kernel untuk tujuan itu. |

**Argument:** objek (boleh disingkat: `a`, `l`, `r`, `n`) lalu aksi.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ ip -br address
lo               UNKNOWN        127.0.0.1/8 ::1/128 
eth0@if19        UP             172.30.0.10/24
```

Nama antarmuka, status, dan alamat.

```console
$ ip route
default via 172.30.0.1 dev eth0 
172.30.0.0/24 dev eth0 proto kernel scope link src 172.30.0.10
```

`default via` adalah gateway; baris lain adalah jaringan yang terhubung langsung.

### Penggunaan lanjutan yang aman

```console
$ ip route get 172.30.0.1; ip -s link show eth0 | tail -4
172.30.0.1 dev eth0 src 172.30.0.10 uid 1001 
    cache 
    RX:  bytes packets errors dropped  missed   mcast           
        435595     420      0       0       0       0 
    TX:  bytes packets errors dropped carrier collsns           
         17377     236      0       0       0       0
```

Rute terpilih untuk satu tujuan, lalu penghitung paket `eth0`.

```console
$ ip -j address | jq -r '.[] | .ifname as $n | .addr_info[]? | "\($n) \(.local)/\(.prefixlen)"'
lo 127.0.0.1/8
lo ::1/128
eth0 172.30.0.10/24
```

Output JSON aman untuk skrip.

## Membaca output

| Bagian output | Arti |
|---|---|
| `UP` / `DOWN` / `UNKNOWN` | Keadaan antarmuka (loopback selalu `UNKNOWN`) |
| `172.30.0.10/24` | Alamat dan panjang prefix |
| `default via X dev Y` | Gateway dan antarmukanya |
| `REACHABLE`, `STALE`, `FAILED` | Keadaan tetangga (ARP/NDP) |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` kesalahan sintaks; `2` ditolak kernel.
- **Hak akses:** Pengguna biasa untuk melihat; root untuk mengubah.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Mengubah alamat dengan `ip` lalu hilang setelah reboot | Simpan di Netplan atau NetworkManager. |
| Mengubah rute dari sesi SSH | Akses dapat terputus. Gunakan konsol atau `netplan try`. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Tidak ada baris `default` | Gateway belum diatur atau DHCP gagal. |
| Tetangga `FAILED` | Host tujuan tidak menjawab di segmen yang sama; periksa VLAN dan alamat. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** `ip link set DEV down` langsung memutus koneksi melalui antarmuka itu.
- **Relevansi keamanan:** Bandingkan dengan dokumentasi aset: antarmuka, alamat, atau rute tambahan yang tidak dikenal perlu dijelaskan.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `ipconfig`, `route print` |
| Windows (PowerShell) | `Get-NetIPConfiguration`, `Get-NetRoute` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tentukan antarmuka dan alamat sumber yang dipakai untuk menuju `172.30.0.1`.

<details><summary>Buka pembahasan latihan</summary>

`ip route get 172.30.0.1`. Bagian `dev` menunjukkan antarmuka, `src` alamat sumber.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ip
type: single
level: fundamental
question: "Anda menambah alamat dengan `ip address add`. Setelah reboot alamat hilang. Mengapa?"
options:
  - text: "Alamat bentrok"
    why: "Bentrok tidak menghapus konfigurasi saat boot."
  - text: "Perlu `systemctl enable ip`"
    why: "Tidak ada layanan seperti itu."
  - text: "Kernel menolak alamat tersebut"
    why: "Penolakan terjadi saat command dijalankan."
  - text: "`ip` hanya mengubah keadaan kernel saat ini"
    correct: true
    why: "Konfigurasi permanen harus ditulis di Netplan, NetworkManager, atau sejenisnya."
ref: "Halaman ip: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ip, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ip(8) — Linux manual page](https://man7.org/linux/man-pages/man8/ip.8.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
