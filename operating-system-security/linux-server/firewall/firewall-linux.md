---
description: "Netfilter, status koneksi, dan kebijakan yang sama dalam tiga alat."
moduleId: M16
---

# Arsitektur firewall Linux

```mermaid
flowchart LR
  N["Paket masuk"] --> PR["prerouting"] --> Q{"Untuk host ini?"}
  Q -->|"ya"| I["input"] --> L["Proses lokal"] --> O["output"] --> PO["postrouting"] --> K["Paket keluar"]
  Q -->|"tidak"| F["forward"] --> PO
```

UFW, firewalld, dan iptables-nft adalah **antarmuka** untuk mekanisme yang sama: Netfilter/nftables di kernel. Pilih satu; mencampur dua alat menghasilkan aturan yang sulit dipahami.

## Stateful

Firewall melacak koneksi (*conntrack*). Anda cukup mengizinkan koneksi **baru** yang sah; balasannya otomatis dikenali sebagai `established`. Koneksi `invalid` dibuang.

## Merancang kebijakan

Tulis kebutuhan sebelum menulis aturan:

| Sumber | Tujuan | Port | Alasan |
|---|---|---|---|
| Internet | web-01 | 80, 443 | Situs publik |
| 172.30.0.0/24 | web-01 | 22 | Administrasi |
| web-01 | db-01 | 5432 | Aplikasi |
| Lainnya | semua | semua | **Tolak** |

**Default deny**: yang tidak tertulis, ditolak. Batasi juga arah keluar untuk server sensitif; database jarang perlu mengakses internet.

## Kebijakan yang sama, tiga alat

UFW:

```bash
sudo ufw default deny incoming
sudo ufw allow from 172.30.0.0/24 to any port 22 proto tcp
sudo ufw allow 80,443/tcp
```

nftables:

```text
table inet server {
  chain input {
    type filter hook input priority filter; policy drop;
    ct state established,related accept
    ct state invalid drop
    iif "lo" accept
    meta l4proto { icmp, ipv6-icmp } limit rate 20/second accept
    ip saddr 172.30.0.0/24 tcp dport 22 accept
    tcp dport { 80, 443 } accept
    limit rate 5/minute log prefix "ditolak: "
  }
}
```

firewalld:

```bash
sudo firewall-cmd --permanent --new-zone=admin
sudo firewall-cmd --permanent --zone=admin --add-source=172.30.0.0/24 --add-service=ssh
sudo firewall-cmd --permanent --zone=public --remove-service=ssh
sudo firewall-cmd --permanent --zone=public --add-service=http --add-service=https
sudo firewall-cmd --reload
```

ICMPv6 wajib diizinkan karena NDP bergantung padanya; memblokirnya mematikan IPv6.

## Mengubah firewall dari jarak jauh

1. **Cadangkan**: `sudo nft list ruleset > ~/nft-sebelum.txt` atau `sudo cp -a /etc/ufw ~/ufw-sebelum`.
2. **Periksa**: `sudo nft -c -f baru.nft`.
3. **Pasang jaring pengaman** yang membatalkan otomatis bila Anda terkunci:

```bash
sudo systemd-run --on-active=5min --unit=batal-fw /usr/sbin/ufw disable
```

4. Terapkan, lalu **uji dari sesi baru**.
5. Berhasil? Batalkan jaring pengamannya: `sudo systemctl stop batal-fw.timer`.

## Port Docker

Port yang dipublikasikan dengan `-p 5432:5432` diproses Docker di rantai NAT sebelum aturan UFW. Gunakan `-p 127.0.0.1:5432:5432`, atau tidak mempublikasikannya sama sekali.

## Referensi

- [nftables wiki](https://wiki.nftables.org/)
- [Docker: Packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/)
