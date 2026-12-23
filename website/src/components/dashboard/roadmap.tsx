"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { TrackMeta } from "@/types/content";
import { useContent } from "@/components/layout/content-provider";
import { stripCodePrefix, trackStyle } from "@/components/layout/track-style";
import { useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { DocStatusIcon } from "@/components/documentation/doc-status-icon";

/** Urutan belajar per jalur, diturunkan dari INDEX.md & penempatan roadmap. */
export function LearningRoadmap({ track }: { track: TrackMeta }) {
  const { byId } = useContent();
  const progress = useProgress();
  const mounted = useMounted();
  const style = trackStyle[track.id];

  // Jalur bertingkat (modul = sub-folder): tampilkan per modul agar ringkas.
  if (track.hasModules) {
    return (
      <ol className="relative space-y-2 border-l border-border pl-6">
        {track.groups.map((g, i) => {
          const docs = g.docIds.map((id) => byId.get(id)).filter((d) => !!d);
          const done = mounted ? docs.filter((d) => progress[d!.id]?.status === "completed").length : 0;
          const target = (mounted ? docs.find((d) => progress[d!.id]?.status !== "completed") : undefined) ?? docs[0];
          const pct = docs.length ? Math.round((done / docs.length) * 100) : 0;
          if (!target) return null;
          return (
            <li key={g.key} className="min-w-0">
              <span className={cn("absolute -left-[5px] mt-2.5 size-2.5 rounded-full ring-4 ring-bg", pct === 100 ? "bg-success" : style.bg)} aria-hidden />
              <Link href={target.href} className="block rounded-md px-2 py-1.5 transition-colors hover:bg-surface-2">
                <span className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-[13px] font-medium">
                    <span className="mr-1.5 text-[11px] tabular-nums text-muted">{i + 1}</span>
                    {g.label}
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted">
                    {done}/{docs.length}
                  </span>
                </span>
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <span className={cn("block h-full rounded-full", pct === 100 ? "bg-success" : style.bar)} style={{ width: `${pct}%` }} />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    );
  }

  let step = 0;
  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {track.groups.map((g) => (
        <li key={g.key} className="min-w-0">
          <span className={cn("absolute -left-[5px] mt-1.5 size-2.5 rounded-full ring-4 ring-bg", style.bg)} aria-hidden />
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{g.label}</p>
          <ul className={cn("mt-2 grid grid-cols-1 gap-1.5", g.group === "module" && "sm:grid-cols-2")}>
            {g.docIds.map((id) => {
              const d = byId.get(id);
              if (!d) return null;
              step++;
              return (
                <li key={id} className="min-w-0">
                  <Link href={d.href} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors hover:bg-surface-2">
                    <span className="w-5 shrink-0 text-right text-[11px] tabular-nums text-muted">{step}</span>
                    {mounted ? <DocStatusIcon entry={progress[id]} /> : <DocStatusIcon />}
                    <span className="min-w-0 truncate">
                      {d.code && <span className={cn("mr-1.5 font-mono text-[11px] font-semibold", style.text)}>{d.code}</span>}
                      {d.code ? stripCodePrefix(d.title) : d.title}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}
