---
description: "Menulis aturan Sigma, mengonversinya ke SQLite, dan menguji hasilnya terhadap fixture berlabel, dengan pemisahan jelas antara konversi dan deteksi."
tools: ["Sigma CLI", "SQLite", "Python"]
os: ["Windows 11", "Linux", "macOS"]
versions: "sigma-cli 4.2.0; pySigma 2.5.0; pysigma-backend-sqlite 2.3.0; SQLite 3.53.4"
verified: 2026-12-24
evidence: "Aturan, kueri hasil konversi, fixture, dan tabel hasil per event."
related: []
---

# Sigma dengan SQLite

> **Ringkasan:** Sigma adalah format aturan yang tidak terikat produk. Alat mengubahnya menjadi kueri. **Konversi berhasil** dan **deteksi benar** adalah dua hasil berbeda yang diuji terpisah.

## 1. Masalah yang diselesaikan dan batasnya

Tim yang berganti SIEM tidak ingin menulis ulang semua aturan. Sigma menyimpan maksud aturan dalam YAML, lalu *backend* menerjemahkannya ke bahasa kueri tujuan.

Sigma tidak mengetahui nama field Anda, tidak mengumpulkan log, dan tidak menjamin mutu deteksi. Manusia tetap menentukan hipotesis, pemetaan field, contoh uji, dan siapa yang menangani alert.

## 2. Sebelum memasang

| Hal | Keterangan |
|---|---|
| OS | Windows, Linux, macOS |
| Kebutuhan | Python; versi sigma-cli terbaru tercantum mendukung 3.11–3.15 |
| Lisensi | sigma-cli dan pySigma: LGPL. Aturan komunitas SigmaHQ memakai Detection Rule License |
| Sumber resmi | [sigmahq.io](https://sigmahq.io/docs/guide/getting-started.html) dan [PyPI](https://pypi.org/project/sigma-cli/) |
| Hak | Pengguna biasa, di lingkungan virtual |
| Penyimpanan | Di bawah 200 MB |
| Cek versi | `sigma version` |

**Jalur tanpa instalasi:** [BT-D1](/blue-team/lab/bt-d1) dapat dikerjakan dengan menyaring tabel di browser. Dokumentasi Sigma juga menyediakan konverter yang berjalan di browser; jangan menempelkan aturan rahasia organisasi ke halaman mana pun tanpa izin.

## 3. Pemasangan dan kesiapan

```powershell
py -m venv sigenv
.\sigenv\Scripts\python -m pip install sigma-cli
.\sigenv\Scripts\sigma plugin install sqlite
.\sigenv\Scripts\sigma version
.\sigenv\Scripts\sigma list targets
```

Di Linux gantilah `.\sigenv\Scripts\` dengan `./sigenv/bin/`. **Siap** bila `sqlite` muncul pada daftar target.

> **Catatan:** Kombinasi versi dapat bentrok. Pada 24 Desember 2026, memasang `pysigma-backend-kusto 0.4.5` bersama pySigma 2.5.0 membuat sigma-cli 4.2.0 gagal dimulai dengan `ImportError` untuk `SigmaTransformationError`. Pakai lingkungan virtual terpisah per backend, dan catat versinya.

**Pembersihan:** hapus folder `sigenv`.

## 4. Membaca aturan

Dari `aturan-v2.yml` BT-D1 (sebagian):

```yaml
title: Penambahan anggota grup istimewa tanpa nomor perubahan
id: 7f3c2b1e-5a40-4c86-9d17-2b8e6f0a4d32
status: experimental
logsource:
  product: arunika
  service: direktori
detection:
  selection:
    action: group_add
    group_name:
      - Domain Admins
      - Administrators
      - sudo
  tanpa_perubahan:
    change_id: ''
  condition: selection and tanpa_perubahan
falsepositives:
  - Perubahan sah yang lupa mencantumkan nomor
level: high
```

| Bagian | Arti |
|---|---|
| `id` | UUID tetap selama maksud aturan sama |
| `logsource` | Jenis log. SQLite mengabaikannya; backend lain memakainya untuk memilih indeks |
| Beberapa field dalam satu kelompok | **DAN** |
| Beberapa nilai dalam satu field | **ATAU** |
| `condition` | Menggabungkan kelompok |
| `falsepositives` | Derau yang sudah diperkirakan |
| `level` | Tingkat, bukan kepastian |

| Opsi CLI | Arti |
|---|---|
| `sigma check berkas` | Periksa bentuk aturan |
| `convert -t sqlite` | Pilih bahasa tujuan |
| `--without-pipeline` | Jangan memetakan nama field |
| `-o berkas` | Simpan hasil |

## 5. Uji pertama: konversi

```bash
sigma check aturan-v2.yml
sigma convert -t sqlite --without-pipeline -o v2.sql aturan-v2.yml
```

```text
Found 0 errors, 0 condition errors and 0 issues.
```

Isi `v2.sql`:

```sql
SELECT * FROM logs WHERE (`action` LIKE 'group\_add' ESCAPE '\' AND (group_name='Domain Admins' OR group_name='Administrators' OR group_name='sudo')) AND change_id=''
```

Dua hal yang perlu dibaca. Tabelnya bernama `logs`. `LIKE … ESCAPE` muncul karena garis bawah berarti "satu karakter apa pun" pada LIKE, sehingga backend melindunginya.

**Kesimpulan uji ini:** aturan sah dan dapat diterjemahkan. Belum ada yang diketahui tentang deteksinya.

## 6. Uji kedua: deteksi pada fixture

```bash
sqlite3 uji.db ".import --csv fixture.csv logs"
sqlite3 -box uji.db "SELECT event_id, label FROM ($(cat v2.sql))"
```

| Versi 1 | Versi 2 |
|---|---|
| F301 perlu ditinjau | F301 perlu ditinjau |
| F302 wajar | — |
| F303 perlu ditinjau | — |
| F305 wajar | F305 wajar |
| F306 wajar | — |

Angka pada set contoh: versi 1 menemukan 2 dari 2 kasus dengan 3 positif palsu. Versi 2 menemukan 1 dari 2 dengan 1 positif palsu. **F303 hilang**: nomor perubahannya terisi, tetapi berasal dari tahun lalu. Itu regresi, dan konversi yang mulus tidak akan pernah menunjukkannya.

Di PowerShell, bagian `$(cat v2.sql)` ditulis `$(Get-Content v2.sql -Raw)`; karena petik balik pada kueri mudah salah tafsir, lebih aman memakai Python:

```python
import sqlite3
kueri = open("v2.sql", encoding="utf-8").read().strip().rstrip(";")
db = sqlite3.connect("uji.db")
for event_id, label in db.execute(f"SELECT event_id, label FROM ({kueri})"):
    print(event_id, label)
```

## 7. Aturan yang sama untuk Splunk

```bash
sigma plugin install splunk
sigma convert -t splunk --without-pipeline aturan-v2.yml
```

```text
action="group_add" (group_name IN ("Domain Admins", "Administrators", "sudo")) change_id=""
```

Hasil ini **hanya konversi**. Pada Splunk, field yang tidak ada berbeda dari field yang berisi teks kosong, sehingga `change_id=""` dapat gagal menemukan kasus yang ditemukan SQLite. Setiap backend memerlukan uji deteksinya sendiri.

## 8. Masalah umum dan ekspor bukti

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| `no such table: logs` | Nama tabel berbeda | Impor ke `logs` atau ganti pada kueri |
| Konversi berhasil, hasil kosong | Nama field atau huruf besar berbeda | Bandingkan dengan judul kolom |
| `ImportError` saat menjalankan sigma | Versi backend bentrok | Buat lingkungan virtual baru |
| "Processing pipeline required" | Backend mengharapkan pemetaan field | Berikan pipeline, atau pakai `--without-pipeline` untuk latihan |

Simpan bersama: aturan, `v2.sql`, fixture, tabel hasil, dan `sigma version`.

## 9. Latihan mandiri

Tambahkan satu kejadian fixture yang seharusnya **tidak** berbunyi tetapi berbunyi pada versi 2. Jelaskan perbaikannya tanpa membuat F301 hilang.

<details><summary>Contoh hasil

Contoh: penambahan ke `sudo` pada host latihan (seperti F305) tanpa nomor perubahan. Perbaikan yang masuk akal memakai daftar host latihan yang dikelola, bukan mengecualikan grup `sudo`. Setelah perubahan, F301 tetap berbunyi, F305 diam, dan F303 dicatat sebagai celah yang masih terbuka.

</details>

- [ ] Hasil `sigma check` dan hasil fixture dilaporkan terpisah.
- [ ] Semua kasus lama dijalankan ulang.
- [ ] Versi alat dicatat.

## Status pengujian

| Bagian | Status | Keterangan |
|---|---|---|
| Pemasangan, check, convert, uji fixture | LULUS | Windows 11, versi pada kepala halaman |
| Konversi Splunk | LULUS | Hanya konversi |
| Deteksi di Splunk | BELUM DIUJI | Tidak ada instance Splunk |
| Backend Kusto | GAGAL | Bentrok versi seperti dijelaskan di atas |

> **Referensi:** Diakses 24 Desember 2026: [Rules](https://sigmahq.io/docs/basics/rules.html), [Conditions](https://sigmahq.io/docs/basics/conditions.html), [Backends](https://sigmahq.io/docs/digging-deeper/backends.html). Modul terkait: [D1](../04-deteksi/d1-rekayasa-deteksi.md).
