---
description: "Delapan soal modul M09 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M09
---

# Uji M09 — Linux Networking

Kerjakan setelah membaca modul dan menyelesaikan [LAB-09](../laboratories/LAB-09.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Praktik

```quiz
id: uji-09-01
type: input
level: beginner
question: "Berapa alamat host yang dapat dipakai pada jaringan `/24`?"
explanation: "256 alamat dikurangi alamat jaringan dan broadcast."
hint: "2^8 dikurangi 2."
accept: ["254"]
ref: "Modul M09: Konsep jaringan dari sudut pandang host"
review: "Baca ulang \"Konsep jaringan dari sudut pandang host\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-09-02
type: single
level: beginner
question: "Apa fungsi DNS?"
options:
  - text: "Membagikan alamat IP"
    why: "Itu DHCP."
  - text: "Mengenkripsi lalu lintas"
    why: "Itu TLS."
  - text: "Menerjemahkan nama menjadi alamat dan data lain"
    correct: true
    why: "Misalnya catatan A, AAAA, dan MX."
ref: "Modul M09: Konsep jaringan dari sudut pandang host"
review: "Baca ulang \"Konsep jaringan dari sudut pandang host\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-09-03
type: single
level: fundamental
question: "Command modern pengganti `netstat -tlnp`?"
options:
  - text: "`ss -tlnp`"
    correct: true
    why: "Membaca langsung dari kernel dan lebih cepat."
  - text: "`ip route`"
    why: "Menampilkan rute."
  - text: "`dig`"
    why: "Menanyakan DNS."
ref: "Modul M09: Troubleshooting koneksi berlapis"
review: "Baca ulang \"Troubleshooting koneksi berlapis\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-09-04
type: output
level: intermediate
question: "Mengapa komputer lain tidak dapat membuka layanan ini?"
code: "State  Recv-Q Send-Q Local Address:Port Peer Address:Port\nLISTEN 0      5          127.0.0.1:8010      0.0.0.0:*"
lang: console
options:
  - text: "`0.0.0.0:*` berarti semua diblokir"
    why: "Kolom itu alamat lawan; artinya belum ada koneksi tertentu."
  - text: "Layanan hanya mendengarkan di loopback"
    correct: true
    why: "Ubah alamat bind, atau letakkan reverse proxy di depannya."
  - text: "Port 8010 dilarang"
    why: "Tidak ada larangan bawaan untuk port itu."
ref: "Modul M09: Troubleshooting koneksi berlapis"
review: "Baca ulang \"Troubleshooting koneksi berlapis\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-09-05
type: single
level: intermediate
question: "`Connection refused` paling tepat berarti?"
options:
  - text: "Host mati"
    why: "Biasanya timeout atau *no route to host*."
  - text: "Host terjangkau, tetapi tidak ada yang mendengarkan di port itu"
    correct: true
    why: "Atau firewall menolak secara aktif dengan *reject*."
  - text: "DNS gagal"
    why: "Pesannya `Could not resolve host`."
ref: "Modul M09: Troubleshooting koneksi berlapis"
review: "Baca ulang \"Troubleshooting koneksi berlapis\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 6: Mencocokkan

```quiz
id: uji-09-06
type: matching
level: intermediate
question: "Cocokkan gejala dengan lapis yang diperiksa."
explanation: "Gejala yang tepat memperpendek pencarian."
pairs:
  - { left: "Could not resolve host", right: "DNS" }
  - { left: "Connection timed out", right: "Firewall atau rute" }
  - { left: "Connection refused", right: "Layanan atau port" }
  - { left: "HTTP 404", right: "Aplikasi atau path" }
ref: "Modul M09: Troubleshooting koneksi berlapis"
review: "Baca ulang \"Troubleshooting koneksi berlapis\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-09-07
type: case
level: advanced
scenario: "`ping` ke server gagal, tetapi `curl https://server` berhasil."
question: "Kesimpulan yang benar?"
options:
  - text: "ICMP diblokir, layanan web sehat"
    correct: true
    why: "`ping` bukan bukti layanan hidup atau mati."
  - text: "Server mati dan `curl` memakai cache"
    why: "`curl` tidak memakai cache."
  - text: "Kabel jaringan rusak"
    why: "`curl` tidak akan berhasil."
ref: "Modul M09: Troubleshooting koneksi berlapis"
review: "Baca ulang \"Troubleshooting koneksi berlapis\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-09-08
type: explain
level: expert
question: "Jelaskan urutan pemeriksaan ketika \"website tidak bisa dibuka\"."
model: "Tentukan cakupan (satu orang atau semua), lalu periksa nama (`dig`), rute dan jangkauan (`ip route get`, `ping`), port (`curl -v` atau `ss` di server), TLS, dan akhirnya status HTTP serta log aplikasi. Berhenti di lapis pertama yang gagal."
rubric:
  - "Cakupan ditanyakan lebih dulu"
  - "Urutan lapis jelas"
  - "Bukti di sisi klien dan server"
ref: "Modul M09: Troubleshooting koneksi berlapis"
review: "Baca ulang \"Troubleshooting koneksi berlapis\", lalu ulangi LAB-09 sebelum mencoba lagi."
```

## Materi yang diuji

- [Konsep jaringan dari sudut pandang host](../linux/networking/konsep-jaringan.md)
- [Troubleshooting koneksi berlapis](../linux/networking/troubleshooting-koneksi.md)
- Modul [Linux Networking](../linux/networking/INDEX.md)
