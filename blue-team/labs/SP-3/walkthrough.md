# SP-3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Baca definisi `selisih_detik`: **ditambahkan** ke waktu tercatat. Jam PC-A lebih cepat 300 detik, maka koreksinya −300.
2. Hitung waktu terkoreksi set contoh. Tiga pertama: X301, X302, X303.
3. Containment pertama pukul 09:08:20 WIB: akun dinonaktifkan.
4. Akses terakhir adalah X305, terjadi 60 detik **setelah** akun dinonaktifkan. Menonaktifkan akun mencegah login baru, tetapi sesi yang sudah terbuka dapat bertahan sampai diputus.
5. Status bukti: SRV-B bermasalah pada penguasaan. Temuan dari host itu tetap dipakai dengan catatan.

```python
import csv
from datetime import datetime, timedelta, timezone

WIB = timezone(timedelta(hours=7))
with open("artefak.csv", encoding="utf-8", newline="") as f:
    baris = list(csv.DictReader(f))
for b in baris:
    tercatat = datetime.fromisoformat(b["waktu_tercatat"].replace("Z", "+00:00"))
    b["benar"] = tercatat + timedelta(seconds=int(b["selisih_detik"]))
for b in sorted(baris, key=lambda b: b["benar"]):
    print(b["benar"].astimezone(WIB).strftime("%H.%M.%S"), b["artefak_id"], b["host"], b["isi"], sep=" | ")
```
