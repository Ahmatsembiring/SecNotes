#!/usr/bin/env python3
"""Pemeriksa lokal lab Blue Team Kampus Arunika (pustaka standar, tanpa jaringan).

Contoh, dijalankan dari folder blue-team/labs:

  python _alat/periksa.py BT-001 --templat jawaban.json   # buat berkas jawaban kosong
  python _alat/periksa.py BT-001 --jawaban jawaban.json   # periksa jawaban
  python _alat/periksa.py --semua                         # QA: cocokkan semua kunci acuan

Kunci dihitung ulang dari berkas di data/<set>/, bukan dibaca dari daftar jawaban.
"""
import argparse
import csv
import io
import json
import math
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

LABS = Path(__file__).resolve().parent.parent
SETS = ("utama", "varian", "contoh")
NUMERIC = re.compile(r"^-?\d+(\.\d+)?$")
ISO = re.compile(r"^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}")


def flatten(value, prefix="", out=None):
    out = {} if out is None else out
    if isinstance(value, dict):
        for k, v in value.items():
            flatten(v, f"{prefix}.{k}" if prefix else k, out)
        return out
    out[prefix] = text(value)
    return out


def text(v):
    if v is None:
        return ""
    if v is True or v is False:
        return "true" if v else "false"
    if isinstance(v, list):
        return ";".join(json.dumps(x, separators=(",", ":")) if isinstance(x, (dict, list)) else text(x) for x in v)
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def load(path):
    if path.suffix not in (".csv", ".jsonl"):
        return None  # berkas teks/biner lain dibaca peserta langsung, bukan oleh pemeriksa
    raw = path.read_text(encoding="utf-8-sig")
    if path.suffix == ".csv":
        return [{k.strip(): (v or "") for k, v in r.items()} for r in csv.DictReader(io.StringIO(raw, newline=""))]
    if path.suffix == ".jsonl":
        rows = []
        for line in raw.splitlines():
            if not line.strip():
                continue
            try:
                obj = json.loads(line)
            except json.JSONDecodeError:
                continue  # baris rusak dilewati; jumlahnya dibahas di lab terkait
            if isinstance(obj, dict):
                rows.append(flatten(obj))
        return rows
    return None


def num(v):
    s = str(v if v is not None else "").strip()
    if NUMERIC.match(s):
        return float(s)
    if ISO.match(s):
        d = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if d.tzinfo is None:  # tanpa zona: dianggap UTC di sini, tetapi laporkan sebagai cacat data
            d = d.replace(tzinfo=timezone.utc)
        return d.timestamp()
    return math.nan


def sort_key(v):
    n = num(v)
    return (1, 0.0, v) if math.isnan(n) else (0, n, "")


def check(row, cond, files):
    field, op, *rest = cond
    value = rest[0] if rest else ""
    v = row.get(field, "")
    s = "" if isinstance(value, list) else text(value)
    if op in ("eq", "ne"):
        return (v == s) == (op == "eq")
    if op in ("gt", "gte", "lt", "lte"):
        a, b = num(v), num(s)
        return {"gt": a > b, "gte": a >= b, "lt": a < b, "lte": a <= b}[op]
    if op in ("empty", "filled"):
        return (v == "") == (op == "empty")
    if op == "contains":
        return s.lower() in v.lower()
    if op == "startswith":
        return v.startswith(s)
    if op in ("in", "notin"):
        return (v in [text(x) for x in value]) == (op == "in")
    if op in ("eqfield", "nefield"):
        return (v == row.get(s, "")) == (op == "eqfield")
    if op == "gtfield":
        return num(v) > num(row.get(s))
    if op == "ltfield":
        return num(v) < num(row.get(s))
    if op == "eqmode":  # sama dengan nilai yang paling sering muncul pada kolom lain
        return v == compute({"file": value[0], "agg": "mode", "field": value[1]}, files)
    if op in ("infile", "notinfile"):
        # [berkas, kolom] atau [berkas, kolom, kolom_syarat, nilai_syarat]
        rows = files[value[0]]
        if len(value) == 4:
            rows = [r for r in rows if r.get(value[2]) == value[3]]
        hit = any(r.get(value[1]) == v for r in rows)
        return hit == (op == "infile")
    raise ValueError(f"operator tidak dikenal: {op}")


def every(row, conds, files):
    return all(check(row, c, files) for c in conds or [])


def select(calc, files):
    rows = files[calc["file"]]
    if "join" in calc:
        j = calc["join"]
        left, right = j["on"]
        rows = [
            {**l, **{j["prefix"] + k: v for k, v in r.items()}}
            for l in rows for r in files[j["file"]] if r.get(right) == l.get(left)
        ]
    if "dedupe" in calc:
        seen, unique = set(), []
        for r in rows:
            k = r.get(calc["dedupe"], "")
            if k not in seen:
                seen.add(k)
                unique.append(r)
        rows = unique
    if "derive" in calc:
        derived = []
        for r in rows:
            r = dict(r)
            for name, d in calc["derive"].items():
                a = num(r.get(d["a"]))
                if d["op"] == "wib":
                    r[name] = "" if math.isnan(a) else datetime.fromtimestamp(a + 7 * 3600, timezone.utc).strftime("%H:%M:%S")
                    continue
                b = math.nan
                if "b" in d:
                    b = float(d["b"]) if NUMERIC.match(d["b"]) else num(r.get(d["b"]))
                v = {"diffsec": a - b, "mul": a * b, "add": a + b,
                     "div": a / b if b else math.nan,
                     "hour": math.nan if math.isnan(a) else (a % 86400) // 3600}[d["op"]]
                r[name] = "" if math.isnan(v) else text(round(v, 6))
            derived.append(r)
        rows = derived
    rows = [r for r in rows if every(r, calc.get("where"), files)
            and ("any" not in calc or any(check(r, c, files) for c in calc["any"]))]
    for field, direction in reversed(calc.get("sort", [])):
        rows = sorted(rows, key=lambda r: sort_key(r.get(field, "")), reverse=direction == "desc")
    return rows


def compute(calc, files):
    rows = select(calc, files)
    field, agg = calc.get("field", ""), calc["agg"]
    digits = calc.get("round", 2)

    def out(n):
        if n is None or math.isnan(n) or math.isinf(n):
            return None
        p = 10 ** digits
        r = math.floor(n * calc.get("scale", 1) * p + 0.5 + 1e-9) / p
        return int(r) if float(r).is_integer() else r

    values = [r.get(field, "") for r in rows if r.get(field, "") != ""]
    nums = sorted(n for n in map(num, values) if not math.isnan(n))
    if agg == "count":
        return out(len(rows))
    if agg == "distinct":
        return out(len(set(values)))
    if agg == "sum":
        return out(sum(nums))
    if agg == "avg":
        return out(sum(nums) / len(nums) if nums else math.nan)
    if agg == "min":
        return out(nums[0] if nums else math.nan)
    if agg == "max":
        return out(nums[-1] if nums else math.nan)
    if agg == "median":
        m = len(nums) // 2
        return out(nums[m] if len(nums) % 2 else (nums[m - 1] + nums[m]) / 2)
    if agg == "p95":
        return out(nums[max(0, math.ceil(0.95 * len(nums)) - 1)] if nums else math.nan)
    if agg == "span":
        return out(nums[-1] - nums[0] if nums else math.nan)
    if agg == "maxgap":
        return out(max(b - a for a, b in zip(nums, nums[1:])) if len(nums) > 1 else math.nan)
    if agg == "gapstart":
        s = sorted(values, key=sort_key)
        best = max(range(1, len(s)), key=lambda i: num(s[i]) - num(s[i - 1]))
        return s[best - 1]
    if agg == "list":
        return sorted(set(values), key=sort_key)
    if agg == "order":
        return values[: calc.get("n", len(values))]
    if agg == "first":
        return values[0] if values else ""
    if agg == "last":
        return values[-1] if values else ""
    if agg == "mode":
        return sorted(Counter(values).items(), key=lambda kv: (-kv[1], kv[0]))[0][0]
    if agg == "groupsover":
        return sorted(k for k, n in Counter(values).items() if n >= calc.get("min", 1))
    if agg in ("stalest", "stalesttime"):
        # kelompok yang catatan terakhirnya paling lama; stalesttime = jam WIB catatan itu
        last = {}
        for r in rows:
            t = num(r.get(calc.get("by", "")))
            if r.get(field) and not math.isnan(t):
                last[r[field]] = max(last.get(r[field], -math.inf), t)
        if not last:
            return None
        key, t = min(last.items(), key=lambda kv: (kv[1], kv[0]))
        if agg == "stalest":
            return key
        sec = int((math.floor(t) + 7 * 3600) % 86400)
        return f"{sec // 3600:02d}:{sec % 3600 // 60:02d}:{sec % 60:02d}"
    if agg == "ratio":
        return out(sum(every(r, calc.get("num"), files) for r in rows) / len(rows) * 100)
    if agg in ("precision", "recall", "f1"):
        pairs = [(every(r, calc["pred"], files), every(r, calc["truth"], files)) for r in rows]
        tp = sum(p and t for p, t in pairs)
        fp = sum(p and not t for p, t in pairs)
        fn = sum(t and not p for p, t in pairs)
        return out({"precision": tp / (tp + fp), "recall": tp / (tp + fn), "f1": 2 * tp / (2 * tp + fp + fn)}[agg] * 100)
    raise ValueError(f"agregasi tidak dikenal: {agg}")


def correct(task, answer, expected):
    answer = str(answer).strip()
    if expected is None or not answer:
        return False
    if task["type"] == "number":
        s = re.sub(r"[%\s]", "", answer).replace(",", ".")
        return bool(NUMERIC.match(s)) and abs(float(s) - float(expected)) <= task.get("tolerance", 0.05) + 1e-9
    if task["type"] in ("set", "order"):
        want = [str(x).upper() for x in (expected if isinstance(expected, list) else [expected])]
        empty = answer.lower() in ("-", "tidak ada", "kosong")
        got = [] if empty else [t.upper() for t in re.split(r"[\s,;]+", answer) if t]
        return got == want if task["type"] == "order" else set(got) == set(want)
    if task["type"] == "time":
        def norm(x):
            return re.sub(r"^(\d):", r"0\1:", re.sub(r"(?i)wib|utc", "", x).strip().replace(".", ":"))
        return norm(answer) == norm(str(expected))
    return answer.lower() == str(expected).strip().lower()


def read_set(folder, lab, name):
    base = folder / "data" / name
    return {f["name"]: rows for f in lab["files"] if (rows := load(base / f["name"])) is not None}


def qa():
    failed = total = 0
    for folder in sorted(p for p in LABS.iterdir() if (p / "lab.json").exists()):
        lab = json.loads((folder / "lab.json").read_text(encoding="utf-8"))
        golden = json.loads((folder / "checks" / "checks.json").read_text(encoding="utf-8"))["expected"]
        for name in SETS:
            files = read_set(folder, lab, name)
            for t in lab["tasks"]:
                total += 1
                got, want = compute(t["calc"], files), golden[name][t["id"]]
                same = got == want or (isinstance(got, (int, float)) and isinstance(want, (int, float)) and abs(got - want) < 1e-6)
                if not same:
                    failed += 1
                    print(f"BEDA {lab['id']} {name} {t['id']}: python={got!r} acuan={want!r}")
    print(f"{total} kunci diperiksa, {failed} berbeda")
    return 1 if failed else 0


def main():
    ap = argparse.ArgumentParser(description="Pemeriksa lokal lab Blue Team")
    ap.add_argument("lab", nargs="?", help="ID lab, misalnya BT-001")
    ap.add_argument("--set", default="utama", choices=SETS)
    ap.add_argument("--templat", metavar="BERKAS", help="tulis templat jawaban JSON kosong")
    ap.add_argument("--jawaban", metavar="BERKAS", help="berkas jawaban JSON untuk diperiksa")
    ap.add_argument("--semua", action="store_true", help="QA seluruh kunci acuan")
    a = ap.parse_args()
    if a.semua:
        return qa()
    if not a.lab:
        ap.error("sebutkan ID lab atau gunakan --semua")
    folder = LABS / a.lab.upper()
    if not (folder / "lab.json").exists():
        ap.error(f"lab tidak ditemukan: {folder}")
    lab = json.loads((folder / "lab.json").read_text(encoding="utf-8"))
    if a.templat:
        target = Path(a.templat)
        if target.exists():
            ap.error(f"{target} sudah ada; tidak ditimpa")
        target.write_text(json.dumps({t["id"]: "" for t in lab["tasks"]}, indent=2), encoding="utf-8")
        for t in lab["tasks"]:
            print(f"{t['id']}: {t['label']}")
        print(f"\nTemplat ditulis ke {target}")
        return 0
    if not a.jawaban:
        ap.error("gunakan --templat atau --jawaban")
    answers = json.loads(Path(a.jawaban).read_text(encoding="utf-8-sig"))
    files = read_set(folder, lab, a.set)
    ok = 0
    for t in lab["tasks"]:
        good = correct(t, answers.get(t["id"], ""), compute(t["calc"], files))
        ok += good
        print(f"[{'BENAR' if good else 'PERIKSA LAGI'}] {t['id']} {t['label']}")
    print(f"\n{ok}/{len(lab['tasks'])} soal objektif benar. Argumentasi dinilai manusia dengan rubric.md.")
    return 0 if ok == len(lab["tasks"]) else 1


if __name__ == "__main__":
    sys.exit(main())
