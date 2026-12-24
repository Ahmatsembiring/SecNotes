---
description: "Lima pertanyaan berurutan yang menemukan letak gangguan."
moduleId: M09
---

# Troubleshooting koneksi berlapis

"Website tidak bisa dibuka" bisa berarti lima masalah berbeda. Periksa berurutan dan berhenti di lapis pertama yang gagal.

```mermaid
flowchart TD
  A["1. Host punya alamat dan rute?<br/>ip -br a, ip route"] --> B["2. Tujuan terjangkau?<br/>ping, tracepath"]
  B --> C["3. Nama benar?<br/>getent hosts, dig"]
  C --> D["4. Port terbuka?<br/>curl -v, ss -tln"]
  D --> E["5. Aplikasi menjawab benar?<br/>curl -i, log server"]
```

## Membaca kegagalan

| Gejala | Lapis | Arti |
|---|---|---|
| `Network is unreachable` | 1 | Tidak ada rute |
| `Destination Host Unreachable` | 2 | ARP tidak dijawab atau router menolak |
| `Could not resolve host` | 3 | DNS |
| `Connection refused` | 4 | Host hidup, **tidak ada** yang mendengarkan di port itu |
| `Connection timed out` | 4 | Paket dibuang, biasanya firewall |
| `502`, `503`, `504` | 5 | Reverse proxy hidup, aplikasi di belakangnya bermasalah |

Perbedaan *refused* dan *timed out* sangat berharga: yang pertama mengarahkan ke layanan, yang kedua ke jaringan atau firewall.

## Rekaman laboratorium

```console
$ curl -sS -m 2 http://localhost:8099/
curl: (7) Failed to connect to localhost port 8099 after 0 ms: Couldn't connect to server
$ curl -s -o /dev/null -w 'kode=%{http_code}\n' http://localhost/tidak-ada
kode=404
```

Yang pertama gagal di lapis 4. Yang kedua berhasil di semua lapis jaringan; hanya path-nya yang tidak ada.

## Memeriksa dari kedua sisi

Di server: apakah layanan mendengarkan, dan di alamat mana?

```console
$ sudo ss -tlnp
State  Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
LISTEN 0      511          0.0.0.0:80         0.0.0.0:*    users:(("nginx",pid=3133,fd=5),...)
LISTEN 0      4096         0.0.0.0:22         0.0.0.0:*    users:(("sshd",pid=2600,fd=3),...)
```

`0.0.0.0:80` dapat diakses dari luar; `127.0.0.1:80` tidak. Bila layanan mendengarkan tetapi klien *timed out*, periksa firewall ([Firewall and Server Security](../../linux-server/firewall/INDEX.md)).

## Menguji server tertentu tanpa mengubah DNS

```bash
curl --resolve www.contoh.example:443:192.0.2.10 https://www.contoh.example/ -I
```

Berguna saat migrasi: uji server baru sebelum DNS dipindah. Arti setiap status dijelaskan di [HTTP Reference](/http-reference/status-codes).

## Batas yang harus dijaga

Uji hanya localhost, laboratorium, dan sistem milik sendiri atau yang Anda berwenang periksa.

## Referensi

- [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html), [curl man page](https://curl.se/docs/manpage.html)
