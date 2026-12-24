# BT-B3 — Mencocokkan koneksi dengan log aplikasi

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Tim aplikasi yakin semua permintaan tercatat. Tim jaringan melihat koneksi yang tidak pernah muncul di log portal. Anda mendapat rekaman latihan dua menit dari sensor jaringan kampus, ringkasannya, dan log aplikasi.

## Pertanyaan yang harus dijawab

Permintaan mana yang terlihat di jaringan dan di aplikasi, dan mengapa ada yang hanya muncul di satu sisi?

## Batas kewenangan

- Buka rekaman secara offline. Jangan menangkap lalu lintas dari jaringan kampus atau jaringan orang lain.
- Jangan mencoba mendekripsi TLS atau menghubungi alamat dalam data.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Wireshark (opsional) (opsional).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. rekaman.pcap dibuka dan diperiksa dengan TShark 4.6.9.

## Berkas

| Berkas | Isi |
|---|---|
| `rekaman.pcap` | PCAP yang dibentuk program untuk lab ini. Bukan hasil tangkapan. Isi TLS diganti byte dummy sehingga tidak dapat didekripsi. |
| `conn.jsonl` | Nama field mengikuti conn.log Zeek, ditambah server_name yang di Zeek berada pada ssl.log. Dibuat dari model yang sama dengan PCAP, bukan oleh Zeek. |
| `dns.jsonl` | Pertanyaan DNS dalam rentang yang sama. |
| `aplikasi.csv` | Log portal pada rentang yang sama, waktu WIB dengan offset. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
