---
description: "Menulis kebijakan default deny"
labId: LAB-16
moduleRef: M16
labOs: "Linux"
labLevel: advanced
minutes: 45
verified: tested
---

# LAB-16 — Firewall dengan rollback otomatis

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-16 |
| Sistem operasi | Linux |
| Tingkat | advanced |
| Perkiraan waktu | 45 menit |
| Alat | nftables, systemd |
| Dataset | Tabel latihan terpisah |
| Prasyarat | LAB-09, LAB-13; konsol cadangan tersedia |

## Tujuan

- Menulis kebijakan default deny.
- Memvalidasi tanpa menerapkan.
- Memasang pembatalan otomatis.
- Membuktikan yang diizinkan dan ditolak.

## Langkah

Siapkan layanan uji di port 8020: `(cd arsip; python3 -m http.server 8020 &)`.

### 1. Tulis kebijakan

```console
$ printf 'table inet lab16 {\n  chain input {\n    type filter hook input priority 10; policy drop;\n    ct state established,related accept\n    iif "lo" accept\n    meta l4proto { icmp, ipv6-icmp } accept\n    tcp dport { 22, 80, 443 } accept\n    counter comment "ditolak"\n  }\n}\n' > lab16.nft; sudo nft -c -f lab16.nft && echo "sintaks sah"
sintaks sah
```

`-c` hanya memeriksa. SSH ada di daftar izin sebelum `policy drop`.

### 2. Pasang pembatalan otomatis

```console
$ sudo systemd-run --on-active=3min --unit=batal-lab16 /usr/sbin/nft delete table inet lab16 2>&1
Running timer as unit: batal-lab16.timer
Will run service as unit: batal-lab16.service
```

Bila Anda terkunci, aturan hilang sendiri setelah tiga menit.

### 3. Terapkan dan uji

```console
$ sudo nft -f lab16.nft; ip netns 2>/dev/null; sudo ip netns add uji16 2>/dev/null; sudo ip link add v16a type veth peer name v16b netns uji16; sudo ip addr add 10.16.0.1/30 dev v16a; sudo ip link set v16a up; sudo ip netns exec uji16 sh -c 'ip addr add 10.16.0.2/30 dev v16b; ip link set v16b up; sleep 1; for p in 22 80 8020; do timeout 2 bash -c ">/dev/tcp/10.16.0.1/$p" 2>/dev/null && echo "port $p terbuka" || echo "port $p ditolak"; done'
port 22 terbuka
port 80 terbuka
port 8020 ditolak
```

Pengujian dilakukan dari *network namespace* terpisah agar benar-benar datang dari luar host.

### 4. Lihat penghitung

```console
$ sudo nft list chain inet lab16 input | grep counter
		counter packets 2 bytes 120 comment "ditolak"
```

Penghitung bertambah karena percobaan ke 8020.

### 5. Batalkan

```console
$ sudo systemctl stop batal-lab16.timer; sudo nft delete table inet lab16; sudo ip netns del uji16; sudo nft list tables | grep -c lab16
0
```

Angka 0 berarti tabel latihan sudah tidak ada.

## Interpretasi

Menguji firewall dari host itu sendiri menyesatkan, karena lalu lintas loopback diizinkan. Uji selalu dari luar: host lain atau namespace terpisah.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Operation not permitted` | Butuh root; container biasa tidak memiliki `NET_ADMIN`. |
| SSH putus | Tunggu tiga menit sampai pembatalan otomatis berjalan. |

## Pembersihan

Sudah pada langkah terakhir. Hentikan server uji: `pkill -f 'http.server 8020'`.

## Pertanyaan evaluasi

1. Mengapa `ct state established,related accept` diletakkan paling atas?
2. Mengapa memakai tabel sendiri, bukan `flush ruleset`?

<details><summary>Pembahasan</summary>

1. Balasan koneksi yang sah harus diterima, dan sebagian besar paket termasuk di sini sehingga evaluasinya cepat.
2. Agar aturan milik Docker, UFW, atau alat lain tidak ikut terhapus.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Rollback | Dipasang sebelum aturan diterapkan | 4 |
| Uji | Dilakukan dari luar host, positif dan negatif | 4 |
| Bersih | Tabel dan namespace terhapus | 2 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
