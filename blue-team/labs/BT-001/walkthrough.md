# BT-001 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

## Situasi contoh

Pada 5 Mei 2026 ada laporan serupa pukul 10.15 WIB. Berkas contoh berisi 6 baris.

## Cara 1 — Tabel di halaman ini

1. Buka tab **Data**, pilih set **Data contoh walkthrough**, lalu berkas `events.csv`. **Hasil yang diharapkan:** tabel menampilkan 6 baris.
2. Klik judul kolom `event_id` untuk mengurutkan. Dua baris E22 tampil berdampingan dan semua kolomnya identik. **Tafsir:** satu kejadian terkirim dua kali. Bila kolom lain berbeda, jangan langsung dianggap duplikat; catat perbedaannya.
3. Nyalakan **Buang duplikat** dengan kunci `event_id`. Jumlah baris turun menjadi 5. Itulah jumlah kejadian unik.
4. Ganti zona waktu ke **WIB**. Kejadian E22 yang tertulis 03:15:04 UTC tampil sebagai 10:15:04. WIB adalah UTC+7, jadi hanya tampilannya yang berubah, bukan datanya.
5. Saring `service` = `portal`. Tersisa E21, E22, E24, E25. Satu dari empat berstatus 503, jadi proporsinya 25%.
6. Klik baris E25. Kolom `status` kosong. Tulis "tidak tercatat", bukan "sukses".

Bila tabel kosong setelah menyaring, periksa apakah pencarian lain masih aktif. Tekan **Hapus filter**.

## Cara 2 — Python dengan salinan lokal

Unduh `events.csv` set contoh, simpan di folder kerja, lalu buat `hitung.py`:

```python
import csv
from datetime import datetime, timedelta, timezone

WIB = timezone(timedelta(hours=7))

with open("events.csv", encoding="utf-8", newline="") as f:
    baris = list(csv.DictReader(f))

# dict menyimpan satu nilai per kunci, sehingga pengiriman ulang tertimpa oleh salinan yang sama
unik = {b["event_id"]: b for b in baris}
portal = sorted((b for b in unik.values() if b["service"] == "portal"), key=lambda b: b["timestamp_utc"])
gagal = [b for b in portal if b["status"] == "503"]

print("baris:", len(baris), "| unik:", len(unik))
print("status kosong:", [b["event_id"] for b in unik.values() if b["status"] == ""])
for b in portal:
    waktu = datetime.fromisoformat(b["timestamp_utc"].replace("Z", "+00:00")).astimezone(WIB)
    print(b["event_id"], waktu.strftime("%H:%M:%S WIB"), b["status"] or "(tidak tercatat)")
print(f"503 portal: {len(gagal)}/{len(portal)} = {len(gagal) / len(portal):.2%}")
```

Jalankan `python hitung.py` dari folder yang sama. Keluaran untuk set contoh:

```text
baris: 6 | unik: 5
status kosong: ['E25']
E21 10:14:50 WIB 200
E22 10:15:04 WIB 503
E24 10:16:02 WIB 200
E25 10:16:40 WIB (tidak tercatat)
503 portal: 1/4 = 25.00%
```

## Cara 3 — PowerShell

```powershell
$baris  = Import-Csv .\events.csv
$unik   = $baris | Sort-Object event_id -Unique
$portal = $unik | Where-Object service -eq 'portal'
$gagal  = @($portal | Where-Object status -eq '503')
"baris: $(@($baris).Count) | unik: $(@($unik).Count)"
"503 portal: $($gagal.Count)/$(@($portal).Count)"
```

`@(...)` memaksa hasil menjadi larik, sehingga `.Count` tetap benar saat isinya hanya satu baris.

## Mengapa duplikat dibuang sebelum menghitung proporsi

Tanpa deduplikasi, portal contoh terlihat memiliki 5 baris dengan 2 berstatus 503, yaitu 40%. Setelah dibuang, hasilnya 1 dari 4, yaitu 25%. Selisih itu berasal dari cara log dikirim, bukan dari kondisi portal. Penyebut maupun pembilang harus menghitung kejadian.

## Dari angka ke catatan

Contoh catatan untuk set ini:

> Pada 10.15.04 WIB portal mengembalikan satu respons 503 (E22). Permintaan 10.16.02 berhasil (E24). Status E25 tidak tercatat. API memiliki satu respons 200 (E23) dalam rentang ini. Sampel terlalu kecil untuk menilai durasi atau penyebab. Mohon metrik kesehatan dan log lengkap 10.10–10.25 WIB serta catatan perubahan.
