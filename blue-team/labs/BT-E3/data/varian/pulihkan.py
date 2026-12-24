"""Pemulihan latihan BT-E3.

Jalankan dari folder berisi sumber.csv dan cadangan.csv:  python pulihkan.py
Skrip hanya menulis ke folder baru hasil-pulih-1, hasil-pulih-2, dan seterusnya.
Data asal tidak pernah diubah.
"""
import csv
import hashlib
import shutil
from pathlib import Path


def baca(path):
    with open(path, encoding="utf-8", newline="") as f:
        return {b["krs_id"]: b for b in csv.DictReader(f)}


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


nomor = 1
while Path(f"hasil-pulih-{nomor}").exists():
    nomor += 1
tujuan = Path(f"hasil-pulih-{nomor}")
tujuan.mkdir()
hasil = tujuan / "krs.csv"
shutil.copyfile("cadangan.csv", hasil)
assert sha256(Path("cadangan.csv")) == sha256(hasil), "salinan tidak identik dengan cadangan"

sumber, pulih = baca("sumber.csv"), baca(hasil)
hilang = sorted(sumber.keys() - pulih.keys())
tambahan = sorted(pulih.keys() - sumber.keys())
beda = sorted(k for k in sumber.keys() & pulih.keys() if sumber[k] != pulih[k])
print(f"dipulihkan ke {tujuan}: {len(pulih)} dari {len(sumber)} data")
print("hilang  :", ", ".join(hilang) or "tidak ada")
print("berbeda :", ", ".join(beda) or "tidak ada")
print("tambahan:", ", ".join(tambahan) or "tidak ada")
