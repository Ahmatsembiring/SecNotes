"use client";

import { Fragment, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Download, FilterX, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Row } from "@/lib/blue/engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { downloadText } from "./download";

export type Zone = "sumber" | "UTC" | "WIB";
const PAGE = 100;
const selectCls = "h-9 rounded-lg border border-border bg-surface px-2 text-sm text-fg focus-visible:outline-2 focus-visible:outline-ring";

/** Detik epoch dari ISO 8601 ber-zona, atau epoch detik/milidetik/mikrodetik. */
export function epochOf(v: string): number {
  const s = v.trim();
  if (/^\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    return n > 1e14 ? n / 1e6 : n > 1e11 ? n / 1e3 : n > 1e8 ? n : NaN;
  }
  // tanpa penanda zona, waktunya ambigu: jangan dikonversi diam-diam
  if (!/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}.*(Z|[+-]\d{2}:?\d{2})$/.test(s)) return NaN;
  return Date.parse(s.replace(" ", "T")) / 1000;
}

export function formatZone(epoch: number, zone: "UTC" | "WIB"): string {
  const iso = new Date(Math.round(epoch * 1000) + (zone === "WIB" ? 7 * 3600_000 : 0)).toISOString();
  const frac = iso.slice(19, 23);
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)}${frac === ".000" ? "" : frac} ${zone}`;
}

function cmp(a: string, b: string) {
  const x = /^-?\d+(\.\d+)?$/.test(a) ? Number(a) : epochOf(a);
  const y = /^-?\d+(\.\d+)?$/.test(b) ? Number(b) : epochOf(b);
  if (!Number.isNaN(x) && !Number.isNaN(y)) return x - y;
  return a.localeCompare(b, "id");
}

const toCsv = (cols: string[], rows: Row[]) => {
  // awalan ' mencegah spreadsheet mengeksekusi isi log sebagai rumus
  const q = (v: string) => {
    const s = /^[=+\-@\t]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v) ? `'${v}` : v;
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => q(r[c] ?? "")).join(","))].join("\n") + "\n";
};

/** Tabel log interaktif. Semua isi ditampilkan sebagai teks; tidak ada yang dieksekusi. */
export function LogTable({ rows, timeFields, fields = {}, name }: { rows: Row[]; timeFields: string[]; fields?: Record<string, string>; name: string }) {
  const cols = useMemo(() => [...new Set(rows.flatMap((r) => Object.keys(r)))], [rows]);
  const times = useMemo(() => timeFields.filter((t) => cols.includes(t)), [cols, timeFields]);
  const [query, setQuery] = useState("");
  const [zone, setZone] = useState<Zone>("sumber");
  const [timeField, setTimeField] = useState(times[0] ?? "");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [dedupe, setDedupe] = useState("");
  const [field, setField] = useState("");
  const [value, setValue] = useState("");
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const filterZone = zone === "WIB" ? "WIB" : "UTC";

  const values = useMemo(() => (field ? [...new Set(rows.map((r) => r[field] ?? ""))].sort(cmp).slice(0, 300) : []), [rows, field]);

  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const bound = (s: string) => (s ? Date.parse(`${s}${s.length === 16 ? ":00" : ""}${filterZone === "WIB" ? "+07:00" : "Z"}`) / 1000 : NaN);
    const lo = bound(from);
    const hi = bound(to);
    const seen = new Set<string>();
    let out = rows.map((r, i) => ({ r, i }));
    if (dedupe) out = out.filter(({ r }) => !seen.has(r[dedupe] ?? "") && !!seen.add(r[dedupe] ?? ""));
    out = out.filter(({ r }) => {
      if (field && value !== "" && (r[field] ?? "") !== (value === "(kosong)" ? "" : value)) return false;
      if (timeField && (!Number.isNaN(lo) || !Number.isNaN(hi))) {
        const t = epochOf(r[timeField] ?? "");
        if (Number.isNaN(t) || t < lo || t > hi) return false;
      }
      if (!words.length) return true;
      const hay = Object.values(r).join(" ").toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    if (sort) out = [...out].sort((a, b) => cmp(a.r[sort.col] ?? "", b.r[sort.col] ?? "") * sort.dir);
    return out;
  }, [rows, query, from, to, dedupe, field, value, sort, timeField, filterZone]);

  const active = !!(query || from || to || dedupe || value);
  const clear = () => {
    setQuery("");
    setFrom("");
    setTo("");
    setDedupe("");
    setField("");
    setValue("");
  };
  const show = (c: string, v: string) => {
    if (zone === "sumber" || !times.includes(c)) return v;
    const t = epochOf(v);
    return Number.isNaN(t) ? v : formatZone(t, zone);
  };

  return (
    <div className="space-y-3" data-testid="log-table">
      <div className="flex flex-wrap items-end gap-2">
        <label className="relative min-w-52 flex-1">
          <span className="mb-1 block text-xs text-muted">Cari di semua kolom</span>
          <Search className="pointer-events-none absolute bottom-2.5 left-3 size-4 text-muted" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" data-testid="log-search" />
        </label>
        <label>
          <span className="mb-1 block text-xs text-muted">Kolom</span>
          <select className={selectCls} value={field} onChange={(e) => { setField(e.target.value); setValue(""); }} data-testid="log-field">
            <option value="">Pilih kolom…</option>
            {cols.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-xs text-muted">Nilai</span>
          <select className={cn(selectCls, "max-w-44")} value={value} onChange={(e) => setValue(e.target.value)} disabled={!field} data-testid="log-value">
            <option value="">Semua</option>
            {values.map((v) => <option key={v || "(kosong)"} value={v || "(kosong)"}>{v || "(kosong)"}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-xs text-muted">Buang duplikat</span>
          <select className={selectCls} value={dedupe} onChange={(e) => setDedupe(e.target.value)} data-testid="log-dedupe">
            <option value="">Tidak</option>
            {cols.map((c) => <option key={c} value={c}>menurut {c}</option>)}
          </select>
        </label>
        {times.length > 0 && (
          <label>
            <span className="mb-1 block text-xs text-muted">Zona waktu tampilan</span>
            <select className={selectCls} value={zone} onChange={(e) => setZone(e.target.value as Zone)} data-testid="log-zone">
              <option value="sumber">Apa adanya</option>
              <option value="UTC">UTC</option>
              <option value="WIB">WIB (UTC+7)</option>
            </select>
          </label>
        )}
      </div>
      {times.length > 0 && (
        <div className="flex flex-wrap items-end gap-2">
          {times.length > 1 && (
            <label>
              <span className="mb-1 block text-xs text-muted">Kolom waktu</span>
              <select className={selectCls} value={timeField} onChange={(e) => setTimeField(e.target.value)}>
                {times.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          )}
          <label>
            <span className="mb-1 block text-xs text-muted">Dari ({filterZone})</span>
            <Input type="datetime-local" step={1} value={from} onChange={(e) => setFrom(e.target.value)} data-testid="log-from" />
          </label>
          <label>
            <span className="mb-1 block text-xs text-muted">Sampai ({filterZone})</span>
            <Input type="datetime-local" step={1} value={to} onChange={(e) => setTo(e.target.value)} data-testid="log-to" />
          </label>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite" data-testid="log-count">
          {shown.length} dari {rows.length} baris
        </p>
        <div className="flex flex-wrap gap-2">
          {active && (
            <Button variant="ghost" size="sm" onClick={clear}>
              <FilterX /> Hapus filter
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => downloadText(name.replace(/\.\w+$/, "") + "-tersaring.csv", toCsv(cols, shown.map((x) => x.r)), "text/csv")}>
            <Download /> Unduh hasil saring
          </Button>
        </div>
      </div>

      {timeField && shown.length > 0 && <VolumeChart times={shown.map((x) => epochOf(x.r[timeField] ?? "")).filter((t) => !Number.isNaN(t))} zone={filterZone} />}

      <div className="max-h-[34rem] overflow-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label={`Isi ${name}`}>
        <table className="w-full border-collapse text-left font-mono text-[12.5px]">
          <thead className="sticky top-0 z-10 bg-surface-2">
            <tr>
              <th className="w-8 px-2 py-2"><span className="sr-only">Detail</span></th>
              {cols.map((c) => (
                <th key={c} className="whitespace-nowrap px-2 py-1" aria-sort={sort?.col === c ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded px-1 py-1 font-semibold hover:bg-surface focus-visible:outline-2 focus-visible:outline-ring"
                    title={fields[c]}
                    onClick={() => setSort((s) => (s?.col === c ? (s.dir === 1 ? { col: c, dir: -1 } : null) : { col: c, dir: 1 }))}
                    data-testid={`sort-${c}`}
                  >
                    {c}
                    {sort?.col === c && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, limit).map(({ r, i }) => (
              <Fragment key={i}>
                <tr className="border-t border-border hover:bg-surface-2" data-testid="log-row">
                  <td className="px-2 py-1">
                    <button type="button" aria-expanded={open === i} aria-label={`Detail baris ${i + 1}`} onClick={() => setOpen(open === i ? null : i)} className="rounded p-1 text-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring">
                      <ChevronRight className={cn("size-3.5 transition-transform", open === i && "rotate-90")} />
                    </button>
                  </td>
                  {cols.map((c) => (
                    <td key={c} className="max-w-80 truncate whitespace-nowrap px-3 py-1.5">
                      {r[c] ? show(c, r[c]) : <span className="italic text-muted">kosong</span>}
                    </td>
                  ))}
                </tr>
                {open === i && (
                  <tr className="border-t border-border bg-surface-2">
                    <td colSpan={cols.length + 1} className="px-4 py-3">
                      <p className="mb-2 font-sans text-xs text-muted">Baris data ke-{i + 1} pada berkas sumber</p>
                      <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(8rem,auto)_1fr]">
                        {cols.map((c) => (
                          <Fragment key={c}>
                            <dt className="font-semibold">{c}</dt>
                            <dd className="min-w-0 whitespace-pre-wrap break-words">
                              {r[c] || <span className="italic text-muted">kosong (tidak tercatat)</span>}
                              {r[c] && times.includes(c) && !Number.isNaN(epochOf(r[c])) && <span className="text-muted"> = {formatZone(epochOf(r[c]), "UTC")} = {formatZone(epochOf(r[c]), "WIB")}</span>}
                              {fields[c] && <span className="block font-sans text-xs text-muted">{fields[c]}</span>}
                            </dd>
                          </Fragment>
                        ))}
                      </dl>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-6 text-center text-sm text-muted">Tidak ada baris yang cocok. Periksa filter yang masih aktif.</p>}
      </div>
      {shown.length > limit && (
        <Button variant="secondary" size="sm" onClick={() => setLimit((l) => l + PAGE * 5)}>
          Tampilkan lebih banyak ({shown.length - limit} tersisa)
        </Button>
      )}
    </div>
  );
}

const STEPS = [1, 5, 10, 30, 60, 300, 600, 900, 1800, 3600, 10800, 21600, 86400, 604800];
const label = (s: number) => (s < 60 ? `${s} detik` : s < 3600 ? `${s / 60} menit` : s < 86400 ? `${s / 3600} jam` : `${s / 86400} hari`);

/** Volume per selang waktu. Selang kosong sengaja digambar agar jeda data terlihat. */
function VolumeChart({ times, zone }: { times: number[]; zone: "UTC" | "WIB" }) {
  const [hover, setHover] = useState<number | null>(null);
  const { buckets, step } = useMemo(() => {
    if (times.length < 2) return { buckets: [], step: 0 };
    const lo = times.reduce((a, b) => Math.min(a, b));
    const hi = times.reduce((a, b) => Math.max(a, b));
    const step = STEPS.find((s) => (hi - lo) / s <= 40) ?? 604800 * Math.ceil((hi - lo) / 604800 / 40);
    const start = Math.floor(lo / step) * step;
    const out = Array.from({ length: Math.floor((hi - start) / step) + 1 }, (_, i) => ({ at: start + i * step, n: 0 }));
    for (const t of times) out[Math.floor((t - start) / step)]!.n++;
    return { buckets: out, step };
  }, [times]);
  if (buckets.length < 2) return null;
  const max = Math.max(...buckets.map((b) => b.n));
  const h = hover === null ? null : buckets[hover];
  return (
    <figure className="rounded-xl border border-border bg-surface p-3">
      <figcaption className="flex flex-wrap justify-between gap-2 text-xs text-muted">
        <span>Jumlah baris per {label(step)} ({zone})</span>
        <span className="tabular-nums">{h ? `${formatZone(h.at, zone)}: ${h.n} baris` : `tertinggi ${max} baris`}</span>
      </figcaption>
      <div className="mt-2 flex h-20 items-end gap-[2px] border-b border-border" aria-hidden onMouseLeave={() => setHover(null)}>
        {buckets.map((b, i) => (
          <div key={b.at} className="flex h-full min-w-0 flex-1 items-end" onMouseEnter={() => setHover(i)}>
            <div className={cn("w-full max-w-6 rounded-t bg-track-blue", hover === i && "opacity-70")} style={{ height: b.n ? `max(2px, ${(b.n / max) * 100}%)` : 0 }} />
          </div>
        ))}
      </div>
      <details className="mt-2 text-xs">
        <summary className="cursor-pointer text-muted">Lihat grafik sebagai tabel</summary>
        <div className="mt-2 max-h-48 overflow-auto">
          <table className="font-mono">
            <thead><tr><th className="pr-6 text-left">Mulai</th><th className="text-right">Baris</th></tr></thead>
            <tbody>{buckets.map((b) => <tr key={b.at}><td className="pr-6">{formatZone(b.at, zone)}</td><td className="text-right">{b.n}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
