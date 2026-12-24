# BT-D2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `skor.csv` set contoh. Saring `label` = `positif`: ada 6 kasus dari 40 kejadian.
2. Urutkan `skor` menurun. Untuk ambang 70, hitung baris dengan skor ≥ 70, lalu pisahkan menurut label. Yang positif adalah TP, yang negatif FP. Kasus positif di bawah 70 adalah FN.
3. Precision = TP ÷ (TP + FP) = 62,5%. Pertanyaannya: "Dari semua alert, berapa bagian yang benar?"
4. Recall = TP ÷ (TP + FN) = 83,33%. Pertanyaannya: "Dari semua kasus, berapa bagian yang tertangkap?"
5. Ulangi untuk ambang 50: precision 37,5%, recall 100%.
6. F1 adalah rata-rata harmonik keduanya, 2TP ÷ (2TP + FP + FN) = 54,55%.
7. Jumlahkan `menit_triase` pada baris yang menjadi alert, bagi 60: 4,27 jam pada ambang 50, 2,7 jam pada ambang 70.

## Dengan Python

```python
import csv

with open("skor.csv", encoding="utf-8", newline="") as f:
    data = list(csv.DictReader(f))

for ambang in (70, 50):
    alert = [d for d in data if int(d["skor"]) >= ambang]
    tp = sum(d["label"] == "positif" for d in alert)
    fp = len(alert) - tp
    fn = sum(d["label"] == "positif" for d in data) - tp
    tn = len(data) - tp - fp - fn
    jam = sum(int(d["menit_triase"]) for d in alert) / 60
    print(f"ambang {ambang}: TP={tp} FP={fp} FN={fn} TN={tn} "
          f"precision={tp / (tp + fp):.2%} recall={tp / (tp + fn):.2%} jam={jam:.2f}")
```

Bila tidak ada alert, `tp + fp` bernilai nol dan precision tidak terdefinisi. Laporkan "tidak ada alert", bukan 0%.
