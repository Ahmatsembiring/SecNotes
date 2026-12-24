"use client";

import { useState } from "react";
import { FolderOpen } from "lucide-react";
import { parseCsv, parseJsonl, type Row } from "@/lib/blue/engine";
import { epochOf, LogTable } from "./log-table";

const MAX = 10 * 1024 * 1024;

/** Penampil berkas lokal. Berkas dibaca lewat File API dan tidak meninggalkan browser. */
export function LogViewerClient() {
  const [data, setData] = useState<{ name: string; rows: Row[]; rejected: number[]; times: string[]; key: number } | null>(null);
  const [error, setError] = useState("");
  const open = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    if (!/\.(csv|jsonl|ndjson)$/i.test(file.name)) return setError("Gunakan berkas .csv, .jsonl, atau .ndjson.");
    if (file.size > MAX) return setError("Berkas lebih dari 10 MB. Potong rentang waktunya dulu dengan Python atau jq.");
    const text = await file.text();
    const res = /\.csv$/i.test(file.name) ? { rows: parseCsv(text), rejected: [] as number[] } : parseJsonl(text);
    if (!res.rows.length) return setError("Tidak ada baris data yang dapat dibaca. Pastikan baris pertama CSV berisi nama kolom.");
    const cols = [...new Set(res.rows.slice(0, 50).flatMap((r) => Object.keys(r)))];
    const times = cols.filter((c) => {
      const sample = res.rows.slice(0, 50).map((r) => r[c] ?? "").filter(Boolean);
      return sample.length > 0 && (/time|waktu|timestamp|^ts$/i.test(c) || /^\d{4}-/.test(sample[0]!)) && sample.every((v) => !Number.isNaN(epochOf(v)));
    });
    setData({ name: file.name, ...res, times, key: Date.now() });
  };
  return (
    <div className="space-y-6">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-surface p-8 text-center focus-within:outline-2 focus-within:outline-ring hover:border-track-blue/60">
        <FolderOpen className="size-6 text-track-blue" />
        <span className="font-semibold">Pilih berkas CSV atau JSONL</span>
        <span className="text-sm text-muted">Dibaca langsung di browser, maksimal 10 MB. Jangan membuka data produksi di perangkat bersama.</span>
        <input type="file" accept=".csv,.jsonl,.ndjson" className="sr-only" onChange={(e) => void open(e.target.files?.[0])} data-testid="viewer-file" />
      </label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {data && (
        <section aria-label={`Isi ${data.name}`} className="space-y-3">
          <h2 className="font-mono text-sm font-semibold">{data.name}</h2>
          {data.rejected.length > 0 && <p className="text-sm text-warning">{data.rejected.length} baris bukan JSON valid: {data.rejected.slice(0, 20).join(", ")}</p>}
          <p className="text-xs text-muted">Kolom waktu yang dikenali: {data.times.join(", ") || "tidak ada. Waktu tanpa penanda zona sengaja tidak dikonversi."}</p>
          <LogTable key={data.key} rows={data.rows} timeFields={data.times} name={data.name} />
        </section>
      )}
    </div>
  );
}
