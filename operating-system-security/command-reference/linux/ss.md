---
command: "ss"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menampilkan soket: port yang mendengarkan dan koneksi aktif."
synopsis: "ss [OPSI] [FILTER]"
params: ["-t", "-u", "-l", "-a", "-n", "-p", "-s", "-o", "state NAMA"]
privilege: "Pengguna biasa; root agar `-p` lengkap"
verified: tested
equivalents:
  cmd: "netstat -ano"
  powershell: "Get-NetTCPConnection"
spec:
  - { label: "ss(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/ss.8.html" }
---

# ss — Menampilkan soket

Menampilkan soket: port yang mendengarkan dan koneksi aktif.

| Identitas | Keterangan |
|---|---|
| Nama command | `ss` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menjawab "layanan apa yang membuka port ini?" dan "siapa yang sedang terhubung?". Pengganti `netstat`.

## Cara kerja internal

Mengambil data soket dari kernel melalui netlink `sock_diag`, lebih cepat daripada membaca `/proc/net/tcp`. Nama proses diperoleh dengan mencocokkan inode soket di `/proc/PID/fd`, sehingga proses milik orang lain hanya terlihat oleh root.

## Sintaks

```text
ss [OPSI] [FILTER]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-t`, `-u` | TCP, UDP. |
| `-l` | Hanya yang mendengarkan. |
| `-a` | Semua keadaan. |
| `-n` | Numerik. |
| `-p` | Proses pemilik. |
| `-s` | Ringkasan. |
| `-o` | Timer. |
| `state NAMA` | Saring keadaan, mis. `state established`. |

**Argument:** filter seperti `sport = :80` atau `dst 172.30.0.0/24`.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ sudo ss -tlnp | cut -c1-120
State  Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess                                                       
LISTEN 0      4096      127.0.0.11:36803      0.0.0.0:*                                                                 
LISTEN 0      4096      127.0.0.54:53         0.0.0.0:*    users:(("systemd-resolve",pid=75,fd=17))                     
LISTEN 0      4096   127.0.0.53%lo:53         0.0.0.0:*    users:(("systemd-resolve",pid=75,fd=15))                     
LISTEN 0      4096         0.0.0.0:22         0.0.0.0:*    users:(("sshd",pid=2600,fd=3),("systemd",pid=1,fd=72))       
LISTEN 0      511          0.0.0.0:80         0.0.0.0:*    users:(("nginx",pid=3133,fd=5),("nginx",pid=3132,fd=5),("ngin
LISTEN 0      4096            [::]:22            [::]:*    users:(("sshd",pid=2600,fd=4),("systemd",pid=1,fd=73))       
LISTEN 0      511             [::]:80            [::]:*    users:(("nginx",pid=3133,fd=6),("nginx",pid=3132,fd=6),("ngin
```

TCP, listening, numerik, dengan proses. Kombinasi yang paling sering dipakai.

### Penggunaan lanjutan yang aman

```console
$ ss -tn state established '( sport = :22 )'
Recv-Q Send-Q Local Address:Port Peer Address:Port Process
0      0        172.30.0.10:22    172.30.0.10:38972       
0      0        172.30.0.10:22    172.30.0.10:38980
```

Koneksi SSH yang sedang aktif ke server ini.

```console
$ ss -s | head -2
Total: 138
TCP:   40 (estab 4, closed 29, orphaned 0, timewait 0)
```

Ringkasan cepat jumlah soket.

## Membaca output

| Bagian output | Arti |
|---|---|
| `State` | `LISTEN`, `ESTAB`, `TIME-WAIT`, `CLOSE-WAIT`, ... |
| `Recv-Q` / `Send-Q` | Pada `LISTEN`: antrean koneksi / batasnya; pada koneksi: byte belum dibaca / belum diakui |
| `0.0.0.0:80`, `[::]:80`, `*:80` | Mendengarkan di semua antarmuka |
| `127.0.0.1:3306` | Hanya dapat diakses dari host ini |
| `users:(("nginx",pid=...))` | Proses pemilik |

## Exit code dan hak akses

- **Exit code:** `0` berhasil.
- **Hak akses:** Pengguna biasa; root agar `-p` lengkap.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Kolom proses kosong | Jalankan dengan `sudo`. |
| Menganggap port di `ss` pasti dapat diakses dari luar | Firewall mungkin menutupnya; uji dari host lain. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| `Address already in use` saat memulai layanan | `sudo ss -tlnp 'sport = :80'` menunjukkan pemakai port. |
| Banyak `CLOSE-WAIT` | Aplikasi tidak menutup soket; masalah di program, bukan jaringan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya membaca.
- **Relevansi keamanan:** Bandingkan daftar port dengan yang seharusnya terbuka. Database yang mendengarkan di `0.0.0.0` biasanya kesalahan konfigurasi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `netstat -ano` |
| Windows (PowerShell) | `Get-NetTCPConnection` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Tampilkan hanya layanan yang dapat diakses dari luar host.

<details><summary>Buka pembahasan latihan</summary>

`ss -tlnH | awk '$4 !~ /^(127\.|\[::1\])/'`. `-H` menghilangkan header; kolom 4 adalah alamat lokal.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-ss
type: single
level: fundamental
question: "`ss -tln` menampilkan `127.0.0.1:5432`. Apa artinya?"
options:
  - text: "Ada satu klien terhubung"
    why: "`LISTEN` belum berarti ada koneksi."
  - text: "Port 5432 diblokir firewall"
    why: "`ss` tidak menampilkan firewall."
  - text: "PostgreSQL hanya menerima koneksi dari host yang sama"
    correct: true
    why: "Alamat loopback tidak dapat dijangkau dari luar."
  - text: "PostgreSQL terbuka untuk internet"
    why: "Itu `0.0.0.0` atau `*`."
ref: "Halaman ss: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman ss, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [ss(8) — Linux manual page](https://man7.org/linux/man-pages/man8/ss.8.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
