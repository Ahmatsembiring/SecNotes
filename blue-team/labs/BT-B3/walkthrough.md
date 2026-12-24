# BT-B3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `conn.jsonl` set contoh: 3 koneksi. `conn_state` S0 pada C13Arnk02 berarti SYN terkirim tanpa balasan yang terlihat.
2. Buka `aplikasi.csv`. Cocokkan `client_port` dengan `id.orig_p`. Port 50001 ada di keduanya: `ts` 01:00:05 UTC sama dengan 08:00:05 WIB.
3. req-1303 tidak memiliki pasangan. IP-nya 203.0.113.90, di luar jaringan kampus. Sensor berada di dalam kampus, jadi koneksi dari luar tidak melewatinya.
4. Arah sebaliknya: C13Arnk02 tidak ada di log aplikasi. Handshake tidak selesai, sehingga permintaan HTTP tidak pernah sampai.
5. Buka `dns.jsonl`. NXDOMAIN untuk portall.arunika.example. Namanya mirip portal dengan huruf berlebih; salah ketik adalah penjelasan paling sederhana.

## Membuka PCAP di Wireshark

1. Unduh `rekaman.pcap`, lalu **File › Open**.
2. Ketik display filter `tls.handshake.type == 1` dan tekan Enter. Tampil satu ClientHello per koneksi yang berhasil. Nama server ada di *Transport Layer Security › Handshake Protocol: Client Hello › Extension: server_name*.
3. Ganti dengan `tcp.flags.syn == 1 && tcp.flags.ack == 0`. Terlihat SYN berulang untuk koneksi S0.
4. Ganti dengan `dns.flags.rcode == 3` untuk melihat NXDOMAIN.
5. **Statistics › Conversations › TCP** menampilkan jumlah byte per koneksi. Angkanya mencakup header, sehingga lebih besar daripada `orig_bytes` dan `resp_bytes` yang hanya menghitung payload.

Tanpa Wireshark, `conn.jsonl` dan `dns.jsonl` cukup untuk semua soal.
