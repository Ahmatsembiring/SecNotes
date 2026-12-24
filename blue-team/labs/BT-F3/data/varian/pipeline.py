"""Pipeline triase offline BT-F3.

    python pipeline.py              membaca antrean.jsonl dan aset.csv
    python pipeline.py --uji        menjalankan uji bawaan

Hasil: draf-tiket.jsonl dan ditolak.jsonl. Tidak ada tiket yang dikirim dan tidak
ada tindakan pada akun atau host. Setiap draf berstatus "menunggu persetujuan".
"""
import csv
import json
import sys
from datetime import datetime

WAJIB = ("event_id", "time_utc", "asset_id", "rule", "severity", "summary")
TINGKAT = {"rendah": 1, "sedang": 2, "tinggi": 3, "kritis": 4}


def periksa(kejadian):
    """Kembalikan daftar kesalahan skema; kosong berarti sah."""
    if not isinstance(kejadian, dict):
        return ["bukan objek JSON"]
    salah = [f"field wajib kosong: {f}" for f in WAJIB if not kejadian.get(f)]
    if kejadian.get("severity") and kejadian["severity"] not in TINGKAT:
        salah.append(f"severity tidak dikenal: {kejadian['severity']}")
    if kejadian.get("time_utc"):
        try:
            if datetime.fromisoformat(kejadian["time_utc"]).tzinfo is None:
                salah.append("time_utc tanpa zona waktu")
        except (TypeError, ValueError):
            salah.append("time_utc bukan ISO 8601")
    return salah


def olah(baris, aset):
    draf, ditolak, dilihat, duplikat = [], [], set(), 0
    for nomor, teks in enumerate(baris, start=1):
        if not teks.strip():
            continue
        try:
            kejadian = json.loads(teks)
        except json.JSONDecodeError as salah:
            ditolak.append({"baris": nomor, "alasan": [f"JSON rusak: {salah.msg}"]})
            continue
        if salah := periksa(kejadian):
            ditolak.append({"baris": nomor, "event_id": kejadian.get("event_id") if isinstance(kejadian, dict) else None, "alasan": salah})
            continue
        if kejadian["event_id"] in dilihat:
            duplikat += 1
            continue
        dilihat.add(kejadian["event_id"])
        info = aset.get(kejadian["asset_id"])
        draf.append({
            "event_id": kejadian["event_id"], "time_utc": kejadian["time_utc"],
            "judul": f"[{kejadian['severity']}] {kejadian['rule']} pada {info['nama'] if info else kejadian['asset_id']}",
            "pemilik": info["pemilik"] if info else None,
            "skor_awal": TINGKAT[kejadian["severity"]] * int(info["kekritisan"]) if info else None,
            "perlu_dilengkapi": [] if info else ["aset tidak ada di inventaris"],
            "status": "menunggu persetujuan",
        })
    draf.sort(key=lambda d: (d["skor_awal"] is not None, -(d["skor_awal"] or 0), d["event_id"]))
    return draf, ditolak, duplikat


def uji():
    aset = {"AST-01": {"nama": "Portal", "pemilik": "Akademik", "kekritisan": "5"}}
    sah = {"event_id": "U1", "time_utc": "2026-05-01T00:00:00Z", "asset_id": "AST-01",
           "rule": "uji", "severity": "tinggi", "summary": "uji"}
    kasus = [sah, sah, sah | {"event_id": "U2", "severity": ""}, sah | {"event_id": "U3", "severity": "parah"},
             sah | {"event_id": "U4", "asset_id": "AST-0"}, sah | {"event_id": "U5", "time_utc": "2026-05-01T00:00:00"}]
    draf, ditolak, duplikat = olah([json.dumps(k) for k in kasus] + ["{rusak", "[1]", ""], aset)
    assert [d["event_id"] for d in draf] == ["U4", "U1"], "aset tak dikenal harus tampil paling atas"
    assert draf[1]["skor_awal"] == 15 and draf[0]["skor_awal"] is None
    assert len(ditolak) == 5 and duplikat == 1
    assert all(d["status"] == "menunggu persetujuan" for d in draf)
    print("uji lulus: 4 pernyataan")


def main():
    with open("aset.csv", encoding="utf-8", newline="") as f:
        aset = {a["asset_id"]: a for a in csv.DictReader(f)}
    with open("antrean.jsonl", encoding="utf-8") as f:
        draf, ditolak, duplikat = olah(f, aset)
    for nama, isi in (("draf-tiket.jsonl", draf), ("ditolak.jsonl", ditolak)):
        with open(nama, "w", encoding="utf-8", newline="\n") as f:
            f.writelines(json.dumps(b, ensure_ascii=False) + "\n" for b in isi)
    print(f"draf {len(draf)}, ditolak {len(ditolak)}, duplikat {duplikat}")


if __name__ == "__main__":
    uji() if "--uji" in sys.argv else main()
