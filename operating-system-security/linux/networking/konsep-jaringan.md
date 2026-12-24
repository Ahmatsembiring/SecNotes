---
description: "Apa yang dibutuhkan sebuah mesin agar dapat berkomunikasi."
moduleId: M09
---

# Konsep jaringan dari sudut pandang host

## Empat hal yang harus benar

| Kebutuhan | Contoh | Diperiksa dengan |
|---|---|---|
| Alamat + prefix | `192.0.2.10/24` | `ip -br address` |
| Gateway | `192.0.2.1` | `ip route` |
| Server DNS | `192.0.2.53` | `resolvectl status` |
| Jalur fisik/virtual | `UP` | `ip -br link` |

**DHCP** membagikan keempatnya secara otomatis dengan masa sewa. Server biasanya memakai alamat tetap.

## Subnet dan gateway

`/24` berarti 24 bit pertama adalah jaringan: `192.0.2.0`–`192.0.2.255`, dengan 254 alamat host. Keputusan host sederhana:

- Tujuan di subnet yang sama → cari **MAC**-nya dengan ARP, kirim langsung.
- Tujuan di luar subnet → kirim ke gateway.

Kernel memilih rute dengan prefix **paling spesifik**. `default` (`/0`) dipakai bila tidak ada yang lebih cocok.

IPv6 memakai 128 bit, NDP menggantikan ARP, dan setiap antarmuka punya alamat link-local `fe80::/10`. Firewall harus mencakup IPv6; melupakannya adalah celah yang umum.

## TCP, UDP, port, dan socket

| | TCP | UDP |
|---|---|---|
| Sebelum kirim data | Jabat tangan tiga langkah | Langsung |
| Jaminan urutan dan pengiriman | Ya | Tidak |
| Contoh | HTTP/1.1, HTTP/2, SSH, database | DNS, NTP, QUIC (HTTP/3) |

**Port** (0–65535) menunjuk program di sebuah host. **Socket** adalah titik ujung: alamat + port + protokol. Satu koneksi dikenali dari pasangan alamat dan port kedua sisi, sehingga ribuan klien dapat memakai port 443 yang sama.

Port di bawah 1024 membutuhkan root atau `CAP_NET_BIND_SERVICE`.

## Loopback

`127.0.0.0/8` dan `::1` tidak pernah meninggalkan host. Layanan yang hanya mendengarkan di `127.0.0.1` tidak terjangkau dari luar; inilah pengaturan yang tepat untuk database yang hanya dipakai aplikasi lokal.

## Resolusi nama

Aplikasi tidak langsung bertanya ke DNS. Urutannya ditentukan `/etc/nsswitch.conf`: biasanya `/etc/hosts` lebih dulu, lalu DNS. `getent hosts NAMA` mengikuti jalur yang sama dengan aplikasi, sedangkan [`dig`](../../command-reference/linux/dig.md) langsung ke server DNS.

## Network namespace

Kernel dapat membuat beberapa tumpukan jaringan terpisah, masing-masing dengan antarmuka, rute, dan firewall sendiri. Container memanfaatkannya: `localhost` di dalam container bukan `localhost` milik host.

## Referensi

- [ip(7)](https://man7.org/linux/man-pages/man7/ip.7.html), [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html), [network_namespaces(7)](https://man7.org/linux/man-pages/man7/network_namespaces.7.html)
- [RFC 5737: alamat untuk dokumentasi](https://www.rfc-editor.org/rfc/rfc5737)
