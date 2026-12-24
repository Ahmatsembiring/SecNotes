"""Parser latihan BT-C1. Membaca mentah.log dan menulis hasil.csv di folder yang sama.

Jalankan dari folder berisi mentah.log:  python parser.py
Hanya memakai pustaka standar. Tidak mengirim data ke mana pun.
"""
import csv
import sys
from datetime import datetime, timezone

SUMBER = {"portal", "api", "direktori"}
KOLOM = ["line_no", "event_time_utc", "ingest_time_utc", "source", "user_ref",
         "action", "status", "hasil", "alasan"]


def utc(teks):
    waktu = datetime.fromisoformat(teks)
    if waktu.tzinfo is None:
        raise ValueError("zona waktu tidak ada")
    return waktu.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def urai(isi):
    """Kembalikan field yang sudah divalidasi, atau lempar ValueError berisi alasan."""
    waktu, sumber, *pasangan = isi.split(" ")
    field = dict(p.split("=", 1) for p in pasangan)
    try:
        waktu = utc(waktu)
    except ValueError:
        raise ValueError("waktu tidak sesuai ISO 8601") from None
    if sumber not in SUMBER:
        raise ValueError("sumber tidak dikenal")
    if "status" not in field:
        raise ValueError("field status tidak ada")
    if not field["status"].isdigit():
        raise ValueError("status bukan angka")
    return {"event_time_utc": waktu, "source": sumber, "user_ref": field.get("user", ""),
            "action": field.get("action", ""), "status": field["status"]}


def main():
    masuk = sys.argv[1] if len(sys.argv) > 1 else "mentah.log"
    keluar = sys.argv[2] if len(sys.argv) > 2 else "hasil.csv"
    baris, ditolak = [], 0
    with open(masuk, encoding="utf-8") as f:
        for nomor, teks in enumerate(f, start=1):
            terima, isi = teks.rstrip("\n").split(" | ", 1)
            catatan = {"line_no": nomor, "ingest_time_utc": terima}
            try:
                catatan |= urai(isi) | {"hasil": "diterima", "alasan": ""}
            except ValueError as salah:
                catatan |= {"hasil": "ditolak", "alasan": str(salah)}
                ditolak += 1
            baris.append(catatan)
    with open(keluar, "w", encoding="utf-8", newline="") as f:
        tulis = csv.DictWriter(f, KOLOM, restval="", lineterminator="\n")
        tulis.writeheader()
        tulis.writerows(baris)
    print(f"{len(baris)} baris dibaca, {len(baris) - ditolak} diterima, {ditolak} ditolak")


if __name__ == "__main__":
    main()
