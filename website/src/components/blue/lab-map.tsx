"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, FilterX, SearchX, Wrench } from "lucide-react";
import { labStatus, type LabStatus } from "@/lib/blue/schema";
import { useLabs } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "./status-badge";

export interface LabCard {
  id: string;
  href: string;
  title: string;
  question: string;
  kind: "lab" | "proyek" | "pendalaman";
  level: string;
  module?: string;
  practiceMinutes: number;
  tools: string[];
  os: string[];
  mode: string;
  install: string;
}

const selectCls = "h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring";
const STATUSES: LabStatus[] = ["belum", "dikerjakan", "praktik selesai", "lulus otomatis", "menunggu ulasan", "sudah diulas"];
const TIMES = [
  { id: "60", label: "Sampai 60 menit", ok: (m: number) => m <= 60 },
  { id: "120", label: "61–120 menit", ok: (m: number) => m > 60 && m <= 120 },
  { id: "lebih", label: "Lebih dari 120 menit", ok: (m: number) => m > 120 },
];
const KIND = { lab: "Lab modul", proyek: "Proyek akhir", pendalaman: "Pendalaman peran" } as const;

/** Peta praktik. Tampil sebagai daftar kartu satu kolom di layar kecil. */
export function LabMap({ labs }: { labs: LabCard[] }) {
  const progress = useLabs();
  const mounted = useMounted();
  const [f, setF] = useState({ level: "", os: "", time: "", tool: "", mode: "", install: "", status: "" });
  const uniq = (g: (l: LabCard) => string[]) => [...new Set(labs.flatMap(g))].sort((a, b) => a.localeCompare(b, "id"));
  const options = {
    level: uniq((l) => [l.level]),
    os: uniq((l) => l.os),
    tool: uniq((l) => l.tools),
    mode: uniq((l) => [l.mode]),
    install: uniq((l) => [l.install]),
  };
  const list = useMemo(
    () =>
      labs
        .map((l) => ({ ...l, status: labStatus(mounted ? progress[l.id] : undefined) }))
        .filter(
          (l) =>
            (!f.level || l.level === f.level) &&
            (!f.os || l.os.includes(f.os)) &&
            (!f.time || TIMES.find((t) => t.id === f.time)!.ok(l.practiceMinutes)) &&
            (!f.tool || l.tools.includes(f.tool)) &&
            (!f.mode || l.mode === f.mode) &&
            (!f.install || l.install === f.install) &&
            (!f.status || l.status === f.status),
        ),
    [labs, progress, mounted, f],
  );
  const pick = (k: keyof typeof f, name: string, opts: { id: string; label: string }[]) => (
    <label className="text-xs text-muted">
      {name}
      <select className={`${selectCls} mt-1 text-fg`} value={f[k]} onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))} data-testid={`map-${k}`}>
        <option value="">Semua</option>
        {opts.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  );
  const same = (a: string[]) => a.map((x) => ({ id: x, label: x }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-4 lg:grid-cols-7">
        {pick("level", "Tingkat", same(options.level))}
        {pick("os", "OS", same(options.os))}
        {pick("time", "Waktu praktik", TIMES)}
        {pick("tool", "Alat", same(options.tool))}
        {pick("mode", "Mode", same(options.mode))}
        {pick("install", "Instalasi", same(options.install))}
        {pick("status", "Status", same(STATUSES))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite" data-testid="map-count">{list.length} dari {labs.length} praktik</p>
        {Object.values(f).some(Boolean) && (
          <Button variant="ghost" size="sm" onClick={() => setF({ level: "", os: "", time: "", tool: "", mode: "", install: "", status: "" })}><FilterX /> Hapus filter</Button>
        )}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="Tidak ada praktik yang cocok" description="Longgarkan salah satu filter." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((l) => (
            <li key={l.id}>
              <Link href={l.href} className="flex h-full flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-track-blue/60" data-testid="map-item" data-lab={l.id}>
                <span className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="blue">{l.id}</Badge>
                  <Badge>{KIND[l.kind]}{l.module ? ` · ${l.module}` : ""}</Badge>
                  <StatusBadge status={l.status} />
                </span>
                <span className="mt-2 font-semibold leading-snug">{l.title}</span>
                <span className="mt-1 text-[13px] leading-relaxed text-muted">{l.question}</span>
                <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> ± {l.practiceMinutes} menit</span>
                  <span className="inline-flex items-center gap-1"><Wrench className="size-3.5" /> {l.tools.join(", ")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
