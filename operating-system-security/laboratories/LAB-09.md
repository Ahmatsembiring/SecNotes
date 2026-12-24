---
description: "Menguji lapis demi lapis"
labId: LAB-09
moduleRef: M09
labOs: "Linux"
labLevel: intermediate
minutes: 30
verified: tested
---

# LAB-09 — Troubleshooting koneksi berlapis

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-09 |
| Sistem operasi | Linux |
| Tingkat | intermediate |
| Perkiraan waktu | 30 menit |
| Alat | iproute2, curl, ping |
| Dataset | Layanan lokal |
| Prasyarat | LAB-01 |

## Tujuan

- Menguji lapis demi lapis.
- Membedakan refused, timeout, dan 404.
- Menemukan layanan yang hanya mendengarkan di loopback.

## Langkah

### 1. Lapis alamat dan rute

```console
$ ip -br address; ip route get 172.30.0.1
lo               UNKNOWN        127.0.0.1/8 ::1/128 
eth0@if19        UP             172.30.0.10/24 
172.30.0.1 dev eth0 src 172.30.0.10 uid 1001 
    cache
```

Ada alamat, dan kernel tahu jalurnya.

### 2. Lapis nama

```console
$ getent hosts localhost; getent hosts tidak-ada.invalid; echo "exit=$?"
::1             localhost ip6-localhost ip6-loopback
exit=2
```

Domain `.invalid` dijamin tidak pernah ada. Exit 2 berarti nama tidak ditemukan.

### 3. Lapis port

```console
$ curl -sS -m 2 http://127.0.0.1:8099/; curl -sS -m 2 http://172.30.0.99/
curl: (7) Failed to connect to 127.0.0.1 port 8099 after 0 ms: Couldn't connect to server
curl: (28) Connection timed out after 2002 milliseconds
```

Port tertutup langsung ditolak; host yang tidak ada berakhir dengan timeout atau unreachable.

### 4. Lapis aplikasi

```console
$ curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/; curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/tidak-ada
200
404
```

Keduanya berhasil secara jaringan. 404 adalah jawaban aplikasi.

### 5. Layanan yang "hidup" tetapi tidak terjangkau

```console
$ (cd arsip; exec python3 -m http.server 8010 --bind 127.0.0.1 >/dev/null 2>&1) & sleep 1; ss -tln 'sport = :8010'; curl -s -o /dev/null -w 'lokal %{http_code}\n' http://127.0.0.1:8010/; curl -sS -m 2 http://$(hostname -I | tr -d ' '):8010/; kill %1 2>/dev/null; pkill -u siswa -f 'http.server 8010'; true
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          127.0.0.1:8010      0.0.0.0:*          
lokal 200
curl: (7) Failed to connect to 172.30.0.10 port 8010 after 0 ms: Couldn't connect to server
```

Lewat loopback berhasil, lewat alamat jaringan ditolak, karena layanan hanya terikat ke `127.0.0.1`.

## Interpretasi

*Refused* berarti host menjawab "tidak ada layanan di sini". *Timed out* berarti tidak ada jawaban sama sekali. 404 dan 503 berarti semua lapis jaringan sudah bekerja.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Address already in use` | Port 8010 dipakai; pilih port lain dan ulangi. |

## Pembersihan

Hentikan server latihan bila masih berjalan: `ss -tlnp 'sport = :8010'` lalu `kill PID`.

## Pertanyaan evaluasi

1. Rekan berkata "aplikasi sudah jalan, saya bisa buka di server". Apa pemeriksaan pertama Anda?
2. Mengapa membedakan refused dan timeout menghemat waktu?

<details><summary>Pembahasan</summary>

1. Alamat dengarnya dengan `ss -tln`. Kemungkinan hanya `127.0.0.1`.
2. Refused mengarahkan ke layanan, timeout mengarahkan ke firewall, rute, atau host.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Urutan | Lapis diuji berurutan | 4 |
| Klasifikasi | Tiga jenis kegagalan dibedakan | 4 |
| Loopback | Penyebab dibuktikan dengan `ss` | 2 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
