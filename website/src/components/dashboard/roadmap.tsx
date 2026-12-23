"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { TrackMeta } from "@/types/content";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { DocStatusIcon } from "@/components/documentation/doc-status-icon";

/** Urutan belajar per jalur, diturunkan dari INDEX.md & penempatan roadmap. */
export function LearningRoadmap({ track }: { track: TrackMeta }) {
  const { byId } = useContent();
  const progress = useProgress();
  const mounted = useMounted();
  const style = trackStyle[track.id];
  let step = 0;
  return (
    <ol className="relative space-y-4 border-l border-border pl-6">
      {track.groups.map((g) => (
        <li key={g.group} className="min-w-0">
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
                      {d.code ? d.title.replace(/^[A-Z]\d{2}:\d{4}\s*[—-]\s*/, "") : d.title}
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
