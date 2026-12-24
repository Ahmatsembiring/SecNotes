---
description: "Pertanyaan yang sama ditulis dalam SQL, KQL untuk Microsoft Sentinel, dan SPL untuk Splunk, beserta kebutuhan akun, biaya, dan batasnya."
tools: ["Microsoft Sentinel", "Kusto Query Language", "Splunk", "SQLite"]
os: ["Browser", "Windows", "Linux"]
versions: "Dokumentasi Microsoft Sentinel dan Splunk Enterprise, Desember 2026; SQLite 3.53.4"
verified: 2026-12-24
evidence: "Tiga pertanyaan dengan kueri dan hasil lokal yang dapat diperiksa."
related: []
---

# Sentinel (KQL) dan Splunk (SPL) dengan padanan SQLite

> **Ringkasan:** Pelajari **pertanyaannya** dulu. Setelah itu, KQL dan SPL menjadi tiga cara menulis kalimat yang sama. SQLite memberi hasil nyata tanpa akun atau biaya.

## 1. Masalah yang diselesaikan dan batasnya

**Microsoft Sentinel** adalah SIEM berbasis cloud yang ditanyai dengan **KQL** (*Kusto Query Language*). **Splunk** adalah platform pencarian log yang memakai **SPL** (*Search Processing Language*).

Panduan ini melatih menerjemahkan pertanyaan. Menghubungkan sumber data, mengelola aturan, dan menangani insiden di produknya memerlukan akun dan pengalaman langsung. Hasil SQLite di bawah tidak membuktikan kemampuan itu.

## 2. Akun, biaya, dan pilihan gratis

| Pilihan | Kebutuhan | Batas (diakses Desember 2026) |
|---|---|---|
| Microsoft Sentinel | Langganan Azure dan ruang kerja Log Analytics | 10 GB per hari pertama gratis selama 31 hari pada ruang kerja baru yang memenuhi syarat; layanan Azure lain tetap dapat ditagih |
| Klaster Azure Data Explorer gratis | Akun Microsoft, tanpa langganan Azure atau kartu kredit | Satu tahun; tanpa perjanjian tingkat layanan. Hanya melatih KQL, bukan Sentinel |
| Splunk Enterprise | Akun splunk.com untuk mengunduh | Lisensi percobaan 60 hari, dapat beralih ke Splunk Free |
| Splunk Free | Sama | 500 MB per hari; **tanpa alert dan tanpa fitur berbasis autentikasi pengguna** |
| **SQLite** | Tidak ada | Tanpa batas waktu |

> **Peringatan:** Jangan mengunggah log nyata atau data pribadi ke akun percobaan. Buat batas anggaran dan pengingat sebelum mengaktifkan layanan cloud. Harga dapat berubah; baca halaman resmi pada hari Anda mendaftar.

Portal: Microsoft menyatakan setelah 31 Maret 2027 Sentinel hanya tersedia di portal Microsoft Defender. Tutorial yang memakai portal Azure akan segera usang.

Splunk Free tanpa autentikasi berarti siapa pun yang mencapai alamatnya dapat membukanya. Jalankan hanya pada komputer sendiri dan jangan membuka portnya ke jaringan.

## 3. Persiapan lokal

Unduh `ingest.csv` set contoh dari [BT-C2](/blue-team/lab/bt-c2).

```bash
sqlite3 siem.db ".import --csv ingest.csv ingest"
sqlite3 siem.db "SELECT count(*) FROM ingest;"
```

**Siap** bila hasilnya `249`. **Pembersihan:** hapus `siem.db`.

## 4. Pertanyaan 1: kapan setiap sumber terakhir mengirim?

**SQL (dijalankan)**

```sql
SELECT source, count(*) AS jumlah,
       sum(severity = 'error') AS error,
       max(event_time_utc) AS terakhir
FROM ingest GROUP BY source ORDER BY terakhir;
```

```text
╭───────────┬────────┬───────┬──────────────────────╮
│  source   │ jumlah │ error │       terakhir       │
╞═══════════╪════════╪═══════╪══════════════════════╡
│ api       │     49 │     2 │ 2026-05-07T03:19:54Z │
│ direktori │     59 │     0 │ 2026-05-07T03:58:25Z │
│ email     │     45 │     2 │ 2026-05-07T03:59:21Z │
│ portal    │     96 │     8 │ 2026-05-07T03:59:29Z │
╰───────────┴────────┴───────┴──────────────────────╯
```

**KQL (belum dijalankan)**

```text
ingest
| summarize jumlah = count(),
            error = countif(severity == "error"),
            terakhir = max(event_time_utc)
  by source
| order by terakhir asc
```

**SPL (belum dijalankan)**

```text
index=latihan sourcetype=ingest
| stats count AS jumlah count(eval(severity="error")) AS error max(_time) AS terakhir BY source_name
| sort terakhir
| convert ctime(terakhir)
```

Di Splunk, `source` adalah nama field bawaan yang berisi asal berkas. Karena itu kolom data dinamai `source_name` ketika dimasukkan. Bentrokan nama seperti ini sering menghasilkan angka yang rapi tetapi salah.

Membaca hasilnya: api berhenti sekitar 40 menit sebelum sumber lain. Itulah temuan pertama, sebelum membahas jumlah error.

## 5. Pertanyaan 2: bagaimana volume per jam?

| SQL | KQL | SPL |
|---|---|---|
| `GROUP BY substr(event_time_utc,1,13)` | `summarize count() by bin(event_time_utc, 1h)` | `timechart span=1h count` |

Hasil SQL: 137 pada jam 02.00 UTC dan 112 pada jam 03.00 UTC. Penurunan 25 baris sebagian berasal dari berhentinya api.

- `bin` membulatkan waktu ke bawah.
- `timechart` menampilkan ember kosong sebagai nol. `GROUP BY` dan `summarize` **tidak membuat baris** untuk jam tanpa data, sehingga celah justru tidak terlihat.
- Portal kedua produk dapat menampilkan zona waktu pilihan pengguna. Data Sentinel disimpan dalam UTC. Tulis zona pada laporan.

## 6. Pertanyaan 3: kejadian terakhir setiap sumber

```sql
SELECT * FROM (
  SELECT *, row_number() OVER (PARTITION BY source ORDER BY event_time_utc DESC, event_id DESC) AS urut
  FROM ingest) WHERE urut = 1;
```

| KQL | SPL |
|---|---|
| `ingest \| summarize arg_max(event_time_utc, *) by source` | `\| sort 0 - _time \| dedup source_name` |

`arg_max(waktu, *)` mengembalikan seluruh baris dengan waktu terbesar. `dedup` menyimpan baris pertama yang ditemui, sehingga urutannya harus ditetapkan lebih dulu. `sort 0` menghapus batas jumlah baris bawaan perintah sort.

## 7. Kamus terjemahan kecil

| Maksud | SQL | KQL | SPL |
|---|---|---|---|
| Saring | `WHERE status = '503'` | `where status == "503"` | `search status=503` |
| Pilih kolom | `SELECT a, b` | `project a, b` | `table a b` |
| Kolom baru | `a*2 AS x` | `extend x = a*2` | `eval x=a*2` |
| Hitung unik | `count(DISTINCT id)` | `dcount(id)` | `dc(id)` |
| Gabung | `JOIN … USING (k)` | `join kind=leftouter (…) on k` | `lookup` atau `join` |

> **Penting:** `dcount` di KQL adalah **perkiraan**. Untuk hitungan tepat pada data kecil pakai `count_distinct`, atau hitung setelah `distinct`. Jangan melaporkan perkiraan sebagai angka pasti.

## 8. Langkah di produk (dari dokumentasi)

**Klaster KQL gratis:** masuk di [dataexplorer.azure.com/freecluster](https://dataexplorer.azure.com/freecluster), buat klaster dan basis data, pilih *Get data* untuk mengunggah CSV sintetis, lalu buka *Query*. Pastikan kolom waktu bertipe `datetime`, bukan `string`.

**Splunk lokal:** *Settings → Add Data → Upload*, pilih berkas, periksa pratinjau waktu, buat indeks `latihan`, lalu buka *Search & Reporting*. Atur rentang waktu ke Mei 2026; rentang bawaan membuat data lama tampak hilang.

| Masalah | Penyebab | Perbaikan |
|---|---|---|
| Hasil kosong di Splunk | Rentang waktu bawaan | Pilih *All time* atau Mei 2026 |
| KQL: perbandingan waktu gagal | Kolom bertipe string | `extend t = todatetime(event_time_utc)` |
| Angka berbeda dari SQL | Duplikat, zona waktu, atau `dcount` | Cocokkan jumlah baris mentah dulu |
| Nama field tidak dikenal | Huruf besar-kecil. KQL membedakannya | Lihat skema tabel |

**Ekspor bukti:** simpan teks kueri, rentang waktu, zona, jumlah baris, dan hasil CSV. Tautan ke kueri saja dapat rusak ketika akun percobaan berakhir.

## 9. Latihan mandiri

Tulis "persentase error per sumber" dalam tiga bahasa. Jalankan versi SQL, lalu jelaskan mengapa sumber dengan persentase tertinggi belum tentu paling mendesak.

<details><summary>Contoh jawaban

```sql
SELECT source, round(100.0 * sum(severity='error') / count(*), 1) AS persen
FROM ingest GROUP BY source ORDER BY persen DESC;
```

Hasil: portal 8,3; email 4,4; api 4,1; direktori 0. Portal tertinggi, tetapi api berhenti mengirim, sehingga angka 4,1% menggambarkan masa sebelum berhenti. KQL memakai `100.0 * countif(severity == "error") / count()`, SPL memakai `eval persen=round(100*error/jumlah,1)` setelah `stats`.

</details>

- [ ] Pertanyaan ditulis dalam kalimat sebelum kueri.
- [ ] Hasil lokal dibedakan dari kueri yang belum dijalankan.
- [ ] Zona waktu dan jumlah baris tertulis.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Kueri SQL | LULUS | SQLite 3.53.4 pada data BT-C2 |
| Kueri KQL | BELUM DIUJI | Sintaks diperiksa dari dokumentasi |
| Kueri SPL | BELUM DIUJI | Sintaks diperiksa dari dokumentasi |
| Sentinel dan Splunk | BELUM DIUJI | Memerlukan akun pengguna |

> **Referensi:** Diakses 24 Desember 2026: [Sentinel, biaya](https://learn.microsoft.com/en-us/azure/sentinel/billing), [KQL summarize](https://learn.microsoft.com/en-us/kusto/query/summarize-operator), [SQL ke KQL](https://learn.microsoft.com/en-us/kusto/query/sql-cheat-sheet), [Klaster gratis](https://learn.microsoft.com/en-us/azure/data-explorer/start-for-free), [About Splunk Free](https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/9.4/configure-splunk-licenses/about-splunk-free).
