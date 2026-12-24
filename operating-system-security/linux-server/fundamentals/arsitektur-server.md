---
description: "Apa yang membuat sebuah komputer menjadi server, dan bagaimana banyak server bekerja sama."
moduleId: M12
---

# Server dan arsitekturnya

**Server** adalah peran, bukan bentuk: program yang menunggu permintaan dan menjawabnya. Laptop pun dapat menjadi server.

| | Desktop | Server |
|---|---|---|
| Antarmuka | Grafis | Umumnya **headless**, dikelola lewat SSH |
| Prioritas | Respons terhadap pengguna | Ketersediaan dan konsistensi |
| Pembaruan | Kapan saja | Terjadwal dan dapat dibatalkan |
| Perangkat keras | Umum | RAM ECC, disk dan catu daya ganda, BMC |
| Pengguna | Satu orang | Banyak klien sekaligus |

## Jenis penyediaan

| Jenis | Anda mengelola | Cocok ketika |
|---|---|---|
| Fisik | Semuanya | Butuh kendali atau performa penuh |
| Virtual (VM) | OS ke atas | Banyak server di satu mesin |
| VPS | OS ke atas, disewa | Kebutuhan kecil dengan biaya tetap |
| Cloud | OS ke atas, dibayar sesuai pakai | Kebutuhan berubah-ubah |
| Container / PaaS | Aplikasi | Tidak ingin mengurus OS |

Pada layanan cloud berlaku **tanggung jawab bersama**: penyedia mengamankan infrastruktur, Anda mengamankan OS, aplikasi, dan identitas.

## IP publik dan privat

Rentang privat `10.0.0.0/8`, `172.16.0.0/12`, dan `192.168.0.0/16` tidak dirutekan di internet. Desain yang baik hanya memberi IP publik kepada komponen terdepan; database selalu di jaringan privat.

## Ketersediaan tinggi

```mermaid
flowchart LR
  C["Klien"] --> LB["Load balancer / reverse proxy"]
  LB --> W1["web-01"]
  LB --> W2["web-02"]
  W1 --> DB[("Database utama")]
  W2 --> DB
  DB -.->|"replikasi"| R[("Database replika")]
```

- **Reverse proxy** berdiri di depan server: mengakhiri TLS, menyembunyikan backend, menyimpan cache.
- **Load balancer** membagi permintaan ke beberapa server dan berhenti mengirim ke yang gagal *health check*.
- **Titik kegagalan tunggal** adalah komponen yang matinya mematikan semuanya. Pada gambar, load balancer dan database utama masih termasuk.

Ketersediaan 99,9% berarti sekitar 8,8 jam gangguan per tahun; 99,99% sekitar 53 menit. Setiap tambahan angka sembilan menaikkan biaya, jadi tentukan dari kebutuhan bisnis.

## Siklus hidup server

| Tahap | Hasil yang harus ada |
|---|---|
| Rencana | Pemilik, tujuan, data yang diproses, RPO/RTO |
| Penyediaan | Image resmi, partisi, waktu (NTP), nama |
| Pengerasan | SSH kunci, firewall, pembaruan otomatis, layanan minimum |
| Operasi | Pemantauan, backup teruji, log terpusat |
| Perubahan | Tiket, uji, rollback |
| Pensiun | Data dipindah, kredensial dicabut, DNS dihapus, media disanitasi |

Tahap terakhir paling sering terlupa. Server tanpa pemilik yang masih menyala adalah titik masuk yang tidak dipantau siapa pun.

## Coba jelaskan kembali

Aplikasi Anda berjalan di dua server web dan satu database. Sebutkan komponen mana yang masih menjadi titik kegagalan tunggal dan satu cara mengatasinya.

## Referensi

- [Ubuntu Server documentation](https://documentation.ubuntu.com/server/)
- [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918)
- [NIST SP 800-123: Guide to General Server Security](https://csrc.nist.gov/pubs/sp/800/123/final)
