---
command: "nft"
os: linux
shells: ["bash", "zsh", "sh"]
category: "Server & keamanan"
description: "Mengelola aturan nftables, firewall bawaan kernel Linux modern."
synopsis: "nft [OPSI] {list|add|delete|flush} OBJEK ... | nft -f FILE | nft -c -f FILE"
params: ["list ruleset", "-f FILE", "-c", "-a", "-j"]
privilege: "Root"
verified: tested
equivalents:
  cmd: "netsh advfirewall"
  powershell: "Get-NetFirewallRule"
spec:
  - { label: "nft(8) — netfilter.org", url: "https://www.netfilter.org/projects/nftables/manpage.html" }
  - { label: "nftables wiki", url: "https://wiki.nftables.org/" }
---

# nft — Mengelola aturan nftables, firewall bawaan kernel Linux modern

Mengelola aturan nftables, firewall bawaan kernel Linux modern.

| Identitas | Keterangan |
|---|---|
| Nama command | `nft` |
| Sistem operasi | Linux |
| Shell | Bash, Zsh, sh |
| Kategori | Server & keamanan |
| Status contoh | Diuji di laboratorium |

## Definisi dan fungsi utama

Menulis aturan firewall yang lengkap, efisien, dan atomik.

## Cara kerja internal

Aturan disusun dalam *table* → *chain* → *rule*. Chain dasar menempel pada *hook* kernel (`input`, `forward`, `output`) dengan prioritas dan kebijakan. `nft -f` memuat seluruh file sebagai satu transaksi: berhasil semua atau tidak sama sekali.

## Sintaks

```text
nft [OPSI] {list|add|delete|flush} OBJEK ... | nft -f FILE | nft -c -f FILE
```

## Parameter

| Parameter | Fungsi |
|---|---|
| `list ruleset` | Tampilkan semua aturan. |
| `-f FILE` | Muat file. |
| `-c` | Periksa tanpa menerapkan. |
| `-a` | Tampilkan *handle* untuk menghapus aturan. |
| `-j` | JSON. |

**Argument:** keluarga alamat (`ip`, `ip6`, `inet`), table, chain, dan aturan.

## Contoh penggunaan dan output

> **Catatan:** Output berikut direkam dari container laboratorium Ubuntu 24.04 (pengguna `siswa`, host `lab01`) pada 2026-12-24. Tanggal, PID, dan ukuran di komputer Anda akan berbeda.

### Penggunaan dasar

```console
$ printf 'table inet latihan {\n  chain masuk {\n    type filter hook input priority 0; policy accept;\n    ct state established,related accept\n    iif lo accept\n    tcp dport { 22, 80 } counter accept\n  }\n}\n' > latihan.nft; sudo nft -c -f latihan.nft && echo "sintaks benar"
sintaks benar
```

Selalu periksa dengan `-c` sebelum menerapkan. Kebijakan `accept` dipakai agar latihan tidak memutus akses.

### Penggunaan lanjutan yang aman

```console
$ sudo nft -f latihan.nft; sudo nft list table inet latihan; sudo nft delete table inet latihan
table inet latihan {
	chain masuk {
		type filter hook input priority filter; policy accept;
		ct state established,related accept
		iif "lo" accept
		tcp dport { 22, 80 } counter packets 0 bytes 0 accept
	}
}
```

Terapkan, lihat, lalu hapus tabel latihan.

## Membaca output

| Bagian output | Arti |
|---|---|
| `type filter hook input priority filter` | Titik penyaringan |
| `policy drop` | Tindakan bila tidak ada aturan yang cocok |
| `counter packets N bytes N` | Jumlah yang cocok |
| `ct state` | Status koneksi |

## Exit code dan hak akses

- **Exit code:** `0` berhasil; `1` gagal.
- **Hak akses:** Root.

## Kesalahan umum

| Kesalahan | Akibat dan perbaikan |
|---|---|
| `flush ruleset` di server yang memakai Docker atau UFW | Menghapus aturan milik mereka. Kelola tabel sendiri. |
| Kebijakan `drop` tanpa `ct state established` | Balasan koneksi keluar ikut terbuang. |

## Troubleshooting

| Gejala | Langkah pemeriksaan |
|---|---|
| Aturan hilang setelah reboot | Simpan di `/etc/nftables.conf` dan `systemctl enable nftables`. |
| `Operation not permitted` | Jalankan dengan root. |

## Risiko dan relevansi keamanan

- **Risiko penggunaan:** Kesalahan aturan dapat memutus akses. Jadwalkan rollback otomatis sebelum menerapkan dari jarak jauh.
- **Relevansi keamanan:** Satu tabel `inet` mencakup IPv4 dan IPv6, menghindari celah karena lupa mengatur IPv6.

## Padanan di sistem operasi lain

| Lingkungan | Padanan |
|---|---|
| Windows (Command Prompt) | `netsh advfirewall` |
| Windows (PowerShell) | `Get-NetFirewallRule` |

Tujuannya serupa, tetapi mekanisme, parameter, dan bentuk outputnya tidak identik.

## Latihan

Mengapa `nft -f` lebih aman daripada serangkaian `nft add rule`?

<details><summary>Buka pembahasan latihan</summary>

Karena atomik. Tidak ada saat ketika sebagian aturan aktif dan sebagian belum, dan kesalahan sintaks membatalkan seluruh perubahan.

</details>

## Uji pemahaman

```quiz
id: cmd-linux-nft
type: single
level: fundamental
question: "Apa fungsi `ct state established,related accept`?"
options:
  - text: "Mengizinkan balasan untuk koneksi yang sudah terbentuk"
    correct: true
    why: "Tanpa ini, kebijakan `drop` memutus koneksi keluar."
  - text: "Mengizinkan semua koneksi baru"
    why: "Koneksi baru berstatus `new`."
  - text: "Mencatat semua paket"
    why: "Pencatatan memakai `log`."
  - text: "Mengenkripsi koneksi"
    why: "Firewall tidak mengenkripsi."
ref: "Halaman nft: bagian Parameter dan Membaca output"
review: "Ulangi contoh pada halaman nft, lalu ubah satu parameter dan jelaskan perubahan outputnya."
```

## Referensi resmi

- [nft(8) — netfilter.org](https://www.netfilter.org/projects/nftables/manpage.html)
- [nftables wiki](https://wiki.nftables.org/)
- Materi terkait: [modul](../../linux-server/firewall/INDEX.md)

Terakhir diverifikasi: 2026-12-24.
