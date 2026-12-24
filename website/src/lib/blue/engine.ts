/**
 * Mesin perhitungan soal objektif lab Blue Team.
 * Semua kunci dihitung dari berkas data yang diunduh peserta — tidak ada angka
 * jawaban statis di halaman. Padanan Python-nya: blue-team/labs/_alat/periksa.py
 * (hasil keduanya dibandingkan oleh pengujian).
 */
export type Row = Record<string, string>;
export type Files = Record<string, Row[]>;
export type Cond = [field: string, op: string, value?: string | number | string[]];

export interface Derive {
  op: "diffsec" | "mul" | "div" | "add" | "hour" | "wib";
  a: string;
  b?: string;
}

export interface Calc {
  file: string;
  join?: { file: string; on: [string, string]; prefix: string };
  derive?: Record<string, Derive>;
  dedupe?: string;
  where?: Cond[];
  any?: Cond[];
  sort?: [string, "asc" | "desc"][];
  agg: string;
  field?: string;
  /** kolom waktu untuk stalest / stalesttime */
  by?: string;
  num?: Cond[];
  pred?: Cond[];
  truth?: Cond[];
  min?: number;
  n?: number;
  scale?: number;
  round?: number;
}

export type Value = number | string | string[] | null;
export type AnswerType = "number" | "set" | "order" | "text" | "choice" | "time";

/** Parser CSV RFC 4180 sederhana: kutip ganda, koma dan baris baru di dalam kutip. */
export function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [head, ...body] = rows.filter((r) => r.length > 1 || r[0] !== "");
  if (!head) return [];
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ""])));
}

/** Objek JSON bertingkat diratakan: {"a":{"b":1}} → {"a.b":"1"}; null → "". */
export function flatten(value: unknown, prefix = "", out: Row = {}): Row {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
    return out;
  }
  out[prefix] = value === null || value === undefined ? "" : Array.isArray(value) ? value.map((v) => (typeof v === "object" ? JSON.stringify(v) : String(v))).join(";") : String(value);
  return out;
}

export interface JsonlResult {
  rows: Row[];
  /** nomor baris (mulai 1) yang bukan objek JSON valid */
  rejected: number[];
}

export function parseJsonl(text: string): JsonlResult {
  const rows: Row[] = [];
  const rejected: number[] = [];
  text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (!line.trim()) return;
      try {
        const v: unknown = JSON.parse(line);
        if (v === null || typeof v !== "object" || Array.isArray(v)) throw new Error("bukan objek");
        rows.push(flatten(v));
      } catch {
        rejected.push(i + 1);
      }
    });
  return { rows, rejected };
}

export function parseFile(name: string, text: string): Row[] {
  if (/\.csv$/i.test(name)) return parseCsv(text);
  if (/\.jsonl$/i.test(name)) return parseJsonl(text).rows;
  return [];
}

const NUMERIC = /^-?\d+(\.\d+)?$/;
const ISO = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/;

/** Angka biasa, atau detik sejak epoch untuk teks waktu ISO 8601. NaN bila keduanya bukan. */
export function toNum(v: string | number | undefined): number {
  if (typeof v === "number") return v;
  const s = (v ?? "").trim();
  if (NUMERIC.test(s)) return Number(s);
  if (ISO.test(s)) return Date.parse(s.replace(" ", "T")) / 1000;
  return NaN;
}

/** Detik epoch → "HH:MM:SS". */
function clock(epoch: number): string {
  return new Date(Math.floor(epoch) * 1000).toISOString().slice(11, 19);
}

function compare(a: string, b: string): number {
  const x = toNum(a);
  const y = toNum(b);
  if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
  return a < b ? -1 : a > b ? 1 : 0;
}

function test(row: Row, [field, op, value]: Cond, files: Files): boolean {
  const v = row[field] ?? "";
  const s = Array.isArray(value) ? "" : String(value ?? "");
  switch (op) {
    case "eq": return v === s;
    case "ne": return v !== s;
    case "gt": return toNum(v) > toNum(s);
    case "gte": return toNum(v) >= toNum(s);
    case "lt": return toNum(v) < toNum(s);
    case "lte": return toNum(v) <= toNum(s);
    case "empty": return v === "";
    case "filled": return v !== "";
    case "contains": return v.toLowerCase().includes(s.toLowerCase());
    case "startswith": return v.startsWith(s);
    case "in": return (value as string[]).map(String).includes(v);
    case "notin": return !(value as string[]).map(String).includes(v);
    case "eqfield": return v === (row[s] ?? "");
    case "nefield": return v !== (row[s] ?? "");
    case "gtfield": return toNum(v) > toNum(row[s]);
    case "ltfield": return toNum(v) < toNum(row[s]);
    case "eqmode": {
      // sama dengan nilai yang paling sering muncul pada kolom lain
      const [file, col] = value as string[];
      return v === compute({ file: file!, agg: "mode", field: col! }, files);
    }
    case "infile":
    case "notinfile": {
      // [berkas, kolom] atau [berkas, kolom, kolomSyarat, nilaiSyarat]
      const [file, col, only, want] = value as string[];
      const hit = (files[file!] ?? []).some((r) => r[col!] === v && (only === undefined || r[only] === want));
      return op === "infile" ? hit : !hit;
    }
    default: throw new Error(`Operator tidak dikenal: ${op}`);
  }
}

const all = (row: Row, conds: Cond[] | undefined, files: Files) => (conds ?? []).every((c) => test(row, c, files));

function quantile(sorted: number[], q: number): number {
  // nearest-rank: nilai ke-⌈q·n⌉ (untuk median genap dipakai rata-rata dua nilai tengah)
  return sorted[Math.max(0, Math.ceil(q * sorted.length) - 1)]!;
}

export function selectRows(calc: Calc, files: Files): Row[] {
  let rows = files[calc.file];
  if (!rows) throw new Error(`Berkas tidak ada: ${calc.file}`);
  if (calc.join) {
    const { file, on, prefix } = calc.join;
    const right = files[file] ?? [];
    rows = rows.flatMap((l) =>
      right.filter((r) => r[on[1]] === l[on[0]]).map((r) => ({ ...l, ...Object.fromEntries(Object.entries(r).map(([k, v]) => [prefix + k, v])) })),
    );
  }
  if (calc.dedupe) {
    const seen = new Set<string>();
    rows = rows.filter((r) => {
      const k = r[calc.dedupe!] ?? "";
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  if (calc.derive) {
    rows = rows.map((r) => {
      const out = { ...r };
      for (const [name, d] of Object.entries(calc.derive!)) {
        const a = toNum(out[d.a]);
        if (d.op === "wib") {
          out[name] = Number.isNaN(a) ? "" : clock(a + 7 * 3600);
          continue;
        }
        const b = d.b === undefined ? NaN : NUMERIC.test(d.b) ? Number(d.b) : toNum(out[d.b]);
        const v = d.op === "diffsec" ? a - b : d.op === "mul" ? a * b : d.op === "div" ? (b ? a / b : NaN) : d.op === "add" ? a + b : Math.floor((((a % 86400) + 86400) % 86400) / 3600);
        out[name] = Number.isNaN(v) ? "" : String(Math.round(v * 1e6) / 1e6);
      }
      return out;
    });
  }
  rows = rows.filter((r) => all(r, calc.where, files) && (!calc.any || calc.any.some((c) => test(r, c, files))));
  if (calc.sort) {
    const keys = calc.sort;
    rows = [...rows].sort((x, y) => {
      for (const [f, dir] of keys) {
        const c = compare(x[f] ?? "", y[f] ?? "");
        if (c) return dir === "asc" ? c : -c;
      }
      return 0;
    });
  }
  return rows;
}

export function compute(calc: Calc, files: Files): Value {
  const rows = selectRows(calc, files);
  const f = calc.field ?? "";
  const digits = calc.round ?? 2;
  const out = (n: number): number | null => {
    if (!Number.isFinite(n)) return null;
    const p = 10 ** digits;
    const x = n * (calc.scale ?? 1) * p;
    return Math.floor(x + 0.5 + 1e-9) / p;
  };
  const values = rows.map((r) => r[f] ?? "").filter((v) => v !== "");
  const nums = values.map(toNum).filter((n) => !Number.isNaN(n)).sort((a, b) => a - b);
  switch (calc.agg) {
    case "count": return out(rows.length);
    case "distinct": return out(new Set(values).size);
    case "sum": return out(nums.reduce((a, b) => a + b, 0));
    case "avg": return out(nums.reduce((a, b) => a + b, 0) / nums.length);
    case "min": return out(nums[0] ?? NaN);
    case "max": return out(nums[nums.length - 1] ?? NaN);
    case "median": {
      const m = nums.length / 2;
      return out(nums.length % 2 ? nums[Math.floor(m)]! : (nums[m - 1]! + nums[m]!) / 2);
    }
    case "p95": return out(nums.length ? quantile(nums, 0.95) : NaN);
    case "span": return out(nums.length ? nums[nums.length - 1]! - nums[0]! : NaN);
    case "maxgap": return out(nums.length > 1 ? Math.max(...nums.slice(1).map((n, i) => n - nums[i]!)) : NaN);
    case "gapstart": {
      const s = [...values].sort(compare);
      let best = -1;
      let at = "";
      for (let i = 1; i < s.length; i++) {
        const g = toNum(s[i]) - toNum(s[i - 1]);
        if (g > best) {
          best = g;
          at = s[i - 1]!;
        }
      }
      return at;
    }
    case "list": return [...new Set(values)].sort(compare);
    case "order": return values.slice(0, calc.n ?? values.length);
    case "first": return values[0] ?? "";
    case "last": return values[values.length - 1] ?? "";
    case "mode": {
      const c = new Map<string, number>();
      for (const v of values) c.set(v, (c.get(v) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0] ?? "";
    }
    case "groupsover": {
      const c = new Map<string, number>();
      for (const v of values) c.set(v, (c.get(v) ?? 0) + 1);
      return [...c.entries()].filter(([, n]) => n >= (calc.min ?? 1)).map(([k]) => k).sort();
    }
    case "stalest":
    case "stalesttime": {
      // kelompok yang catatan terakhirnya paling lama; stalesttime = jam WIB catatan itu
      const last = new Map<string, number>();
      for (const r of rows) {
        const k = r[f] ?? "";
        const t = toNum(r[calc.by ?? ""]);
        if (k && !Number.isNaN(t)) last.set(k, Math.max(last.get(k) ?? -Infinity, t));
      }
      const hit = [...last.entries()].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1))[0];
      if (!hit) return null;
      return calc.agg === "stalest" ? hit[0] : clock(hit[1] + 7 * 3600);
    }
    case "ratio": return out((rows.filter((r) => all(r, calc.num, files)).length / rows.length) * 100);
    case "precision":
    case "recall":
    case "f1": {
      const p = rows.map((r) => all(r, calc.pred, files));
      const t = rows.map((r) => all(r, calc.truth, files));
      const tp = p.filter((x, i) => x && t[i]).length;
      const fp = p.filter((x, i) => x && !t[i]).length;
      const fn = p.filter((x, i) => !x && t[i]).length;
      const v = calc.agg === "precision" ? tp / (tp + fp) : calc.agg === "recall" ? tp / (tp + fn) : (2 * tp) / (2 * tp + fp + fn);
      return out(v * 100);
    }
    default: throw new Error(`Agregasi tidak dikenal: ${calc.agg}`);
  }
}

const tokens = (s: string) => s.split(/[\s,;]+/).map((x) => x.trim().toUpperCase()).filter(Boolean);

/** Angka dari jawaban peserta: "50%", "50,5", "50.5" → 50.5 */
export function parseNumber(s: string): number {
  const t = s.replace(/[%\s]/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

export function isCorrect(type: AnswerType, answer: string, expected: Value, tolerance = 0.05): boolean {
  if (expected === null || !answer.trim()) return false;
  if (type === "number") {
    const n = parseNumber(answer);
    return !Number.isNaN(n) && Math.abs(n - Number(expected)) <= tolerance + 1e-9;
  }
  if (type === "set" || type === "order") {
    const want = (Array.isArray(expected) ? expected : [String(expected)]).map((x) => x.toUpperCase());
    // jawaban "-" / "tidak ada" menyatakan himpunan kosong
    const got = /^(-|tidak ada|kosong)$/i.test(answer.trim()) ? [] : tokens(answer);
    if (type === "order") return got.length === want.length && got.every((g, i) => g === want[i]);
    const a = [...new Set(got)].sort();
    const b = [...new Set(want)].sort();
    return a.length === b.length && a.every((g, i) => g === b[i]);
  }
  if (type === "time") {
    const norm = (x: string) => x.replace(/wib|utc/gi, "").trim().replace(/\./g, ":").replace(/^(\d):/, "0$1:");
    return norm(answer) === norm(String(expected));
  }
  return answer.trim().toLowerCase() === String(expected).trim().toLowerCase();
}

export function formatValue(v: Value): string {
  if (v === null) return "—";
  if (Array.isArray(v)) return v.length ? v.join(", ") : "tidak ada";
  return String(v);
}
