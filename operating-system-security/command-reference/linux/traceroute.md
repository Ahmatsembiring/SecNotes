---
command: "traceroute"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Jaringan"
description: "Menampilkan router yang dilewati paket menuju tujuan."
synopsis: "traceroute [OPSI] TUJUAN [PANJANG_PAKET]"
params: ["-n", "-I", "-T -p PORT", "-m N", "-w DETIK", "-q N"]
privilege: "Pengguna biasa untuk mode UDP; root untuk `-T`"
verified: tested
equivalents:
  cmd: "tracert"
  powershell: "Test-NetConnection -TraceRoute"
spec:
  - { label: "traceroute(8) — Linux manual page", url: "https://man7.org/linux/man-pages/man8/traceroute.8.html" }
---

# traceroute — Menampilkan router yang dilewati paket menuju tujuan

Menampilkan router yang dilewati paket menuju tujuan.

| Identitas | Keterangan |
|---|---|
| Nama command | `traceroute` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Jaringan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Mengetahui di titik mana koneksi terputus atau melambat.

## Cara kerja internal

Mengirim paket dengan TTL 1, 2, 3, dan seterusnya. Setiap router yang menerima TTL habis membalas ICMP *Time Exceeded*, sehingga alamatnya terlihat. Bawaan di Linux memakai UDP; `-I` memakai ICMP dan `-T` memakai TCP SYN.

## Sintaks

```text
traceroute [OPSI] TUJUAN [PANJANG_PAKET]
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `-n` | Tanpa resolusi nama. |
| `-I` | ICMP Echo (perlu hak khusus). |
| `-T -p PORT` | TCP ke port tertentu (perlu root). |
| `-m N` | Lompatan maksimum (bawaan 30). |
| `-w DETIK` | Batas tunggu. |
| `-q N` | Jumlah probe per lompatan (bawaan 3). |

**Argument:** tujuan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ traceroute -n 172.30.0.1
traceroute to 172.30.0.1 (172.30.0.1), 30 hops max, 60 byte packets
 1  172.30.0.1  0.759 ms  0.024 ms  0.033 ms
```

Gateway laboratorium berjarak satu lompatan.

## Membaca output

| Bagian output | Arti |
|---|---|
| Nomor baris | Lompatan ke-N |
| Tiga waktu | RTT tiga probe |
| `*` | Tidak ada jawaban dalam batas waktu |
| `!H`, `!N`, `!X` | Host/jaringan tak terjangkau, atau dilarang administratif |

## Exit code dan hak akses

- **Exit code:** `0` umumnya, walau tujuan tidak tercapai; baca outputnya.
- **Hak akses:** Pengguna biasa untuk mode UDP; root untuk `-T`.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| Menganggap `* * *` di tengah sebagai kerusakan | Router itu hanya tidak membalas. Masalah nyata bila semua lompatan setelahnya juga hilang. |
| Menganggap latensi tinggi di satu lompatan sebagai penyebab | Router memprioritaskan rendah balasan ICMP; perhatikan apakah kenaikan berlanjut sampai tujuan. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Berhenti di firewall | Coba `sudo traceroute -T -p 443 TUJUAN` untuk jalur yang diizinkan. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Hanya diagnostik; gunakan pada jaringan sendiri atau yang Anda berhak uji.
- **Relevansi keamanan:** Topologi internal yang terlihat dari luar adalah kebocoran informasi.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `tracert` |
| Windows (PowerShell) | `Test-NetConnection -TraceRoute` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Mengapa rute pergi dan pulang dapat berbeda?

<details><summary>Buka pembahasan latihan</summary>

Setiap router memutuskan rute sendiri menurut tujuan, sehingga paket balasan dapat melewati jalur lain (*asymmetric routing*). `traceroute` hanya memperlihatkan jalur pergi.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-traceroute
type: single
level: fundamental
question: "Lompatan 4 menampilkan `* * *`, tetapi lompatan 5–8 normal. Artinya?"
options:
  - text: "DNS gagal"
    why: "Nama gagal hanya membuat alamat tampil tanpa nama."
  - text: "Server tujuan mati"
    why: "Lompatan setelahnya masih menjawab."
  - text: "Router ke-4 tidak membalas probe, jalur tetap sehat"
    correct: true
    why: "Paket terbukti melewatinya."
  - text: "Koneksi putus di lompatan 4"
    why: "Lompatan berikutnya tidak akan muncul."
ref: "Halaman traceroute: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman traceroute, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [traceroute(8) — Linux manual page](https://man7.org/linux/man-pages/man8/traceroute.8.html)
- Materi terkait: [modul](../../linux/networking/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
