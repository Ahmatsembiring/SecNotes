---
description: "Mengimpor CSV ke SQLite, memvalidasi tipe, menggabungkan dua tabel, melaporkan data kosong, dan mengekspor hasil yang dapat diulang dengan SQL maupun Python."
tools: ["SQLite", "Python"]
os: ["Windows 11", "Linux", "macOS"]
versions: "SQLite CLI 3.53.4; Python 3.14.7"
verified: 2026-12-24
evidence: "Skrip impor, kueri, dan hasil CSV dengan hash yang sama pada dua kali jalan."
related: []
---

# SQLite dan Python

> **Ringkasan:** Dua alat ini cukup untuk hampir semua lab. SQLite cocok untuk pertanyaan berbentuk tabel; Python cocok untuk validasi, waktu, dan data yang tidak rapi.

## 1. Masalah yang diselesaikan dan batasnya

**SQLite** adalah basis data dalam satu berkas. **Python** adalah bahasa pemrograman dengan pustaka CSV, JSON, dan waktu bawaan. Keduanya berjalan di komputer Anda tanpa server.

Kemampuan yang dilatih di sini adalah analisis. Bekerja dengan SQLite tidak membuktikan bahwa seseorang pernah mengoperasikan SIEM. Yang tetap menjadi keputusan manusia: arti nilai kosong, baris mana yang duplikat, dan batas kesimpulan.

## 2. Sebelum memasang

| Hal | SQLite CLI | Python |
|---|---|---|
| Lisensi | Domain publik | PSF License |
| Unduhan resmi | [sqlite.org/download](https://sqlite.org/download.html), paket *sqlite-tools* | [python.org/downloads](https://www.python.org/downloads/) |
| Hak | Pengguna biasa; cukup diekstrak | Pengguna biasa |
| Penyimpanan | Beberapa MB | Sekitar 100–200 MB |
| Cek versi | `sqlite3 --version` | `python --version` |

> **Catatan:** Di Windows, `python` dapat membuka pesan Microsoft Store: "Python was not found; run without arguments to install from the Microsoft Store…". Pakai `py` bila tersedia, tulis path lengkap, atau matikan alias di Settings → Apps → Advanced app settings → App execution aliases.

**Jalur tanpa instalasi:** pakai [penampil log](/blue-team/penampil-log). Penyaringan, pengurutan, dan ekspor tersedia; penggabungan dua tabel tidak.

**Pembersihan:** hapus folder kerja.

## 3. Pemeriksaan kesiapan

Buat folder baru. Unduh `events.csv` set contoh dari [BT-001](/blue-team/lab/bt-001), lalu buat `pemilik.csv`:

```text
service,owner,unit
portal,p_02,Unit TI Aplikasi
arsip,p_09,Perpustakaan
```

Jalankan `sqlite3 :memory: "SELECT 1+1;"`. Hasilnya harus `2`.

## 4. Impor dengan pemeriksaan tipe

Simpan sebagai `impor.sql`:

```sql
.bail on
CREATE TABLE events (
  event_id TEXT NOT NULL,
  timestamp_utc TEXT NOT NULL CHECK (timestamp_utc GLOB '????-??-??T??:??:??Z'),
  service TEXT NOT NULL,
  status TEXT,
  request_id TEXT,
  duration_ms TEXT
) STRICT;
CREATE TABLE pemilik (service TEXT PRIMARY KEY, owner TEXT, unit TEXT) STRICT;
.mode csv
.import --skip 1 events.csv events
.import --skip 1 pemilik.csv pemilik
```

```bash
sqlite3 kasus.db ".read impor.sql"
```

| Bagian | Alasan |
|---|---|
| `.bail on` | Berhenti pada kesalahan pertama, tidak melanjutkan dengan data setengah |
| `STRICT` | Menolak nilai yang tidak sesuai tipe kolom |
| `CHECK … GLOB` | Menolak waktu tanpa akhiran Z |
| `status TEXT` | CSV kosong menjadi teks kosong `''`, **bukan** NULL. Menyimpannya sebagai teks menjaga perbedaan kosong dan 0 |
| `--skip 1` | Lewati judul, karena tabel sudah dibuat |

Menjalankannya dua kali menghasilkan `table events already exists` dan berhenti. Itu perlindungan dari impor ganda. Hapus `kasus.db` bila ingin mengulang.

## 5. Bertanya

```sql
.mode box
SELECT count(*) AS baris, count(DISTINCT event_id) AS unik,
       sum(status = '') AS status_kosong,
       sum(status <> '' AND status NOT GLOB '[1-5][0-9][0-9]') AS status_aneh
FROM events;
```

```text
╭───────┬──────┬───────────────┬─────────────╮
│ baris │ unik │ status_kosong │ status_aneh │
╞═══════╪══════╪═══════════════╪═════════════╡
│     6 │    5 │             1 │           0 │
╰───────┴──────┴───────────────┴─────────────╯
```

Enam pengiriman mewakili lima kejadian. Satu kejadian tidak memiliki status. Tuliskan ketiga angka itu sebelum menghitung apa pun lainnya.

**Menggabungkan dua tabel:**

```sql
SELECT e.service, count(DISTINCT e.event_id) AS kejadian,
       count(DISTINCT CASE WHEN e.status LIKE '5%' THEN e.event_id END) AS gagal_server,
       coalesce(p.owner, '(tidak terdaftar)') AS pemilik
FROM events e LEFT JOIN pemilik p USING (service)
GROUP BY e.service ORDER BY e.service;
```

```text
╭─────────┬──────────┬──────────────┬───────────────────╮
│ service │ kejadian │ gagal_server │      pemilik      │
╞═════════╪══════════╪══════════════╪═══════════════════╡
│ api     │        1 │            0 │ (tidak terdaftar) │
│ portal  │        4 │            1 │ p_02              │
╰─────────┴──────────┴──────────────┴───────────────────╯
```

`LEFT JOIN` mempertahankan api walaupun pemiliknya tidak ada. Dengan `JOIN` biasa, api hilang dari laporan tanpa peringatan. `count(DISTINCT …)` mencegah pengiriman ganda dihitung sebagai dua kegagalan.

## 6. Hal yang sama dengan Python

```python
import csv
from collections import Counter
from datetime import datetime, timezone, timedelta

WIB = timezone(timedelta(hours=7))
with open("events.csv", encoding="utf-8-sig", newline="") as f:
    baris = list(csv.DictReader(f))
with open("pemilik.csv", encoding="utf-8-sig", newline="") as f:
    pemilik = {b["service"]: b["owner"] for b in csv.DictReader(f)}

unik = {}
for b in baris:
    unik.setdefault(b["event_id"], b)

masalah = []
for b in unik.values():
    try:
        waktu = datetime.fromisoformat(b["timestamp_utc"])
        assert waktu.tzinfo is not None, "tanpa zona waktu"
        b["wib"] = waktu.astimezone(WIB).strftime("%H.%M.%S")
        if b["status"]:
            int(b["status"])
    except (ValueError, AssertionError) as e:
        masalah.append((b["event_id"], str(e)))

print("baris:", len(baris), "| unik:", len(unik), "| masalah:", masalah)
print("status kosong:", [b["event_id"] for b in unik.values() if not b["status"]])
for layanan, n in sorted(Counter(b["service"] for b in unik.values()).items()):
    print(layanan, n, pemilik.get(layanan, "(tidak terdaftar)"))
```

```text
baris: 6 | unik: 5 | masalah: []
status kosong: ['E25']
api 1 (tidak terdaftar)
portal 4 p_02
```

- `utf-8-sig` membuang BOM yang sering ditambahkan Excel atau PowerShell.
- `newline=""` diminta dokumentasi modul csv agar baris di dalam tanda petik terbaca benar.
- `fromisoformat` menerima akhiran Z sejak Python 3.11.
- `setdefault` menyimpan kejadian pertama. Bila isi duplikat berbeda, Anda perlu membandingkannya dulu.

Dua alat menghasilkan angka sama. Itu cara murah memeriksa diri sendiri.

## 7. Ekspor yang dapat diulang

```bash
sqlite3 -header -csv kasus.db "SELECT DISTINCT * FROM events ORDER BY timestamp_utc, event_id;" > hasil.csv
sha256sum hasil.csv
```

`ORDER BY` wajib. Tanpanya urutan baris tidak dijamin, sehingga hash dapat berubah walaupun datanya sama. Pada uji ini dua kali ekspor menghasilkan hash identik. Di PowerShell, pakai `.output hasil.csv` di dalam SQLite; tanda `>` pada PowerShell 5.1 dapat mengubah encoding.

Simpan bersama: data asli, `impor.sql`, kueri, hasil, dan versi alat.

> **Peringatan:** Nilai yang diawali `=`, `+`, `-`, atau `@` dapat dianggap rumus oleh aplikasi spreadsheet. Penampil log situs ini menetralkannya saat ekspor. Hasil SQLite tidak, jadi buka CSV asing sebagai teks.

## 8. Masalah umum

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Judul ikut terhitung | `.import` ke tabel yang sudah ada tanpa `--skip 1` | Tambahkan `--skip 1` |
| `WHERE status IS NULL` kosong | Nilai kosong dari CSV adalah `''` | Pakai `status = ''` |
| "920" lebih besar dari "1000" | Perbandingan teks | `CAST(kolom AS INTEGER)` setelah memeriksa isinya |
| Jumlah membengkak setelah JOIN | Kunci tabel kedua tidak unik | Periksa `GROUP BY kunci HAVING count(*) > 1` |

## 9. Latihan mandiri

Tambahkan layanan `api` ke `pemilik.csv`, impor ulang ke basis data baru, dan hitung median `duration_ms` portal dengan Python.

<details><summary>Contoh hasil

Durasi portal unik: 118, 902, 133, 127. Median = (127 + 133) ÷ 2 = 130 ms. Rata-ratanya 320 ms karena tertarik satu nilai besar milik permintaan yang gagal. Laporan yang baik menyebut keduanya dan menjelaskan perbedaannya.

</details>

- [ ] Jumlah baris, unik, kosong, dan aneh dilaporkan lebih dulu.
- [ ] Baris tanpa pasangan tetap terlihat.
- [ ] Ekspor dua kali menghasilkan hash sama.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Semua SQL, impor ganda, ekspor, dan Python | LULUS | Windows 11, SQLite 3.53.4, Python 3.14.7 |
| Linux dan macOS | BELUM DIUJI | Tidak memakai fitur khusus Windows |

> **Referensi:** Diakses 24 Desember 2026: [SQLite CLI](https://sqlite.org/cli.html), [STRICT tables](https://sqlite.org/stricttables.html), [Python csv](https://docs.python.org/3/library/csv.html), [Python datetime](https://docs.python.org/3/library/datetime.html).
