"""Pembuat dashboard lokal BT-C2.

Jalankan dari folder berisi ingest.csv dan sumber.csv:  python dasbor.py
Hasilnya dasbor.html: satu berkas statis tanpa skrip dan tanpa koneksi luar.
"""
import csv
import html
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

WIB = timezone(timedelta(hours=7))


def baca(nama):
    with open(nama, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def waktu(teks):
    return datetime.fromisoformat(teks.replace("Z", "+00:00"))


def tabel(judul, kepala, baris):
    # html.escape: isi log selalu ditampilkan sebagai teks, tidak pernah sebagai HTML
    sel = lambda tag, nilai: "".join(f"<{tag}>{html.escape(str(n))}</{tag}>" for n in nilai)
    isi = "".join(f"<tr>{sel('td', b)}</tr>" for b in baris)
    return f"<h2>{html.escape(judul)}</h2><table><tr>{sel('th', kepala)}</tr>{isi}</table>"


kejadian, sumber = baca("ingest.csv"), baca("sumber.csv")
akhir = max(waktu(k["ingest_time_utc"]) for k in kejadian)
volume, tunda, status, terakhir = Counter(), defaultdict(list), Counter(), {}
for k in kejadian:
    t, masuk, asal = waktu(k["event_time_utc"]), waktu(k["ingest_time_utc"]), k["source"]
    menit = t.astimezone(WIB).minute // 15 * 15
    volume[f"{t.astimezone(WIB):%H}.{menit:02d}"] += 1
    tunda[asal].append((masuk - t).total_seconds())
    status[asal, k["status"]] += 1
    terakhir[asal] = max(terakhir.get(asal, t), t)

kesehatan = []
for s in sumber:
    asal = s["source"]
    if asal not in terakhir:
        kesehatan.append((asal, s["pemilik"], "tidak ada", "-", "TIDAK ADA DATA"))
        continue
    diam = (akhir - terakhir[asal]).total_seconds() / 60
    tanda = "BERHENTI MENGIRIM" if diam > float(s["jeda_wajar_menit"]) else "mengirim"
    kesehatan.append((asal, s["pemilik"], f"{terakhir[asal].astimezone(WIB):%H.%M.%S}", f"{diam:.1f}", tanda))

puncak = max(volume.values())
batang = "".join(
    f'<g transform="translate(0,{i * 26})"><text x="0" y="16">{jam}</text>'
    f'<rect x="60" y="4" width="{420 * n / puncak:.0f}" height="16" rx="3" fill="#0e7490"/>'
    f'<text x="{68 + 420 * n / puncak:.0f}" y="16">{n}</text></g>'
    for i, (jam, n) in enumerate(sorted(volume.items())))
bagian = [
    tabel("Kesehatan sumber", ["Sumber", "Pemilik", "Kejadian terakhir (WIB)", "Diam (menit)", "Keadaan"], kesehatan),
    f'<h2>Volume per 15 menit (WIB)</h2><svg role="img" aria-label="Volume kejadian per 15 menit, nilai tertulis pada tiap batang" width="560" height="{26 * len(volume)}">{batang}</svg>',
    tabel("Keterlambatan ingest (detik)", ["Sumber", "Median", "Terbesar"],
          [(a, sorted(v)[len(v) // 2], max(v)) for a, v in sorted(tunda.items())]),
    tabel("Distribusi status", ["Sumber", "Status", "Jumlah"], [(*k, n) for k, n in sorted(status.items())]),
]
gaya = "body{font:15px system-ui;margin:2rem;max-width:60rem}td,th{border:1px solid #bbb;padding:.3rem .6rem;text-align:left}table{border-collapse:collapse}text{font-size:13px}"
with open("dasbor.html", "w", encoding="utf-8") as f:
    f.write(f'<!doctype html><html lang="id"><meta charset="utf-8"><title>Dashboard latihan</title><style>{gaya}</style>'
            f"<h1>Dashboard latihan Kampus Arunika</h1><p>{len(kejadian)} kejadian sintetis. Data sampai {akhir.astimezone(WIB):%d-%m-%Y %H.%M.%S} WIB.</p>{''.join(bagian)}</html>")
for baris in kesehatan:
    print(" | ".join(baris))
print("dasbor.html selesai ditulis")
