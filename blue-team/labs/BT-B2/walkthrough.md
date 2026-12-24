# BT-B2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `journal.jsonl` set contoh. Ada 41 catatan. Ubah zona ke WIB.
2. Lihat grafik volume. Satu selang kosong terlihat jelas. Buka "Lihat grafik sebagai tabel" bila lebih nyaman membaca angka.
3. Saring `PRIORITY` = `3`: 1 kesalahan pada 08:08:00 WIB.
4. Cari `Started portal.service`: 1 kali. Systemd menyalakan ulang layanan setelah gagal.
5. Cari `suspended`. Pesan berasal dari rsyslog.service tepat sebelum selang kosong. Pengiriman log bermasalah, jadi kosongnya data mungkin berasal dari jalur log.

## Memakai jq

Simpan `journal.jsonl` di folder kerja. Di Bash, Git Bash, atau WSL2:

```bash
jq -s 'length' journal.jsonl
jq -r 'select((.PRIORITY|tonumber) <= 3) | .MESSAGE' journal.jsonl | sort | uniq -c
jq -s '[.[].__REALTIME_TIMESTAMP|tonumber] | sort | [.[1:], .[:-1]] | transpose | map(.[0]-.[1]) | max / 1000000' journal.jsonl
```

Baris terakhir mengurangi setiap waktu dengan waktu sebelumnya, lalu mengambil selisih terbesar. Hasil set contoh: 438 detik. `-s` membaca seluruh baris menjadi satu larik; `tonumber` diperlukan karena journal mengekspor angka sebagai teks.

## Membandingkan dengan log teks

```bash
grep -c ERROR layanan.log
```

`layanan.log` memakai waktu lokal tanpa penanda zona. Tuliskan asumsi "WIB" saat menggabungkannya dengan journal.
