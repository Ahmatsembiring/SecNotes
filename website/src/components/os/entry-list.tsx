"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, SearchX } from "lucide-react";
import { useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { LEVEL_LABEL, matches, SearchBox, selectCls } from "./shared";

export interface Entry {
  id: string;
  href: string;
  code?: string;
  title: string;
  description?: string;
  os: string;
  level: string;
  minutes?: number;
  /** Badge tambahan, mis. peran atau status pengujian. */
  tag?: { label: string; tone: "success" | "warning" | "default" };
}

/** Daftar lab atau studi kasus dengan pencarian, filter, dan status selesai. */
export function EntryList({ entries, noun }: { entries: Entry[]; noun: string }) {
  const [q, setQ] = useState("");
  const [os, setOs] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const progress = useProgress();
  const mounted = useMounted();
  const isDone = (id: string) => mounted && progress[id]?.status === "completed";
  const uniq = (f: (e: Entry) => string) => [...new Set(entries.map(f))];
  const list = entries.filter((e) => (!os || e.os === os) && (!level || e.level === level) && (!status || (status === "selesai") === isDone(e.id)) && matches(q, `${e.code ?? ""} ${e.title} ${e.description ?? ""} ${e.os} ${e.tag?.label ?? ""}`));
  const levels = Object.keys(LEVEL_LABEL).filter((l) => entries.some((e) => e.level === l));
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row">
        <SearchBox value={q} onChange={setQ} label={`Cari ${noun}`} placeholder={`Cari ${noun}…`} testId="entry-search" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select aria-label="Sistem" className={selectCls} value={os} onChange={(e) => setOs(e.target.value)}>
            <option value="">Semua sistem</option>
            {uniq((e) => e.os).map((o) => <option key={o}>{o}</option>)}
          </select>
          <select aria-label="Tingkat" className={selectCls} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Semua tingkat</option>
            {levels.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
          </select>
          <select aria-label="Status" className={selectCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Semua status</option>
            <option value="belum">Belum selesai</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
      </div>
      <p className="text-sm text-muted" aria-live="polite">
        {list.length} dari {entries.length} {noun} · {entries.filter((e) => isDone(e.id)).length} selesai
      </p>
      {!list.length && <EmptyState icon={SearchX} title={`Tidak ada ${noun} yang cocok`} />}
      <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
        {list.map((e) => (
          <li key={e.id} data-testid="entry-item">
            <Link href={e.href} className="flex flex-col gap-2 p-4 transition-colors hover:bg-surface-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <span className="min-w-0">
                <span className="flex items-start gap-2 font-medium">
                  {isDone(e.id) && <CheckCircle2 className="mt-1 size-4 shrink-0 text-success" aria-label="Selesai" />}
                  <span>{e.code && <span className="mr-2 font-mono text-[13px] text-track-os">{e.code}</span>}{e.title}</span>
                </span>
                {e.description && <span className="mt-1 block text-[13px] leading-relaxed text-muted">{e.description}</span>}
              </span>
              <span className="flex shrink-0 flex-wrap items-center gap-1.5 sm:max-w-72 sm:justify-end">
                <Badge variant="os">{e.os}</Badge>
                <Badge>{LEVEL_LABEL[e.level] ?? e.level}</Badge>
                {e.minutes && <Badge><Clock className="size-3" /> {e.minutes} menit</Badge>}
                {e.tag && <Badge variant={e.tag.tone}>{e.tag.label}</Badge>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
