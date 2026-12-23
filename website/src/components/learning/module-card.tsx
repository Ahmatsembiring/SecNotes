"use client";

import Link from "next/link";
import { Clock, Hash, Table2, Code2, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";
import { learningSections } from "@/config/site";
import type { DocSummary } from "@/types/content";
import { stripCodePrefix, trackStyle } from "@/components/layout/track-style";
import { useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { DocStatusIcon } from "@/components/documentation/doc-status-icon";

const sectionLabel = Object.fromEntries(learningSections.map((s) => [s.id, s.label]));

export function ModuleCard({ doc, step, outline }: { doc: DocSummary; step: number; outline?: string[] }) {
  const progress = useProgress();
  const mounted = useMounted();
  const entry = mounted ? progress[doc.id] : undefined;
  const style = trackStyle[doc.track];
  const pct = entry?.status === "completed" ? 100 : Math.round((entry?.scrollRatio ?? 0) * 100);
  const statusLabel = entry?.status === "completed" ? "Selesai" : entry ? `Sedang dibaca · ${pct}%` : "Belum dibaca";
  const title = doc.code ? stripCodePrefix(doc.title) : doc.title;

  return (
    <li className="relative">
      <Link
        href={doc.href}
        className="group flex gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong sm:p-5"
        data-testid="module-card"
      >
        <div className="flex flex-col items-center gap-2">
          <span className={cn("flex h-9 min-w-9 items-center justify-center rounded-lg px-1.5 text-xs font-semibold tabular-nums", style.soft, style.text)}>
            {doc.code ?? step}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <h3 className="font-semibold leading-snug tracking-tight group-hover:underline group-hover:decoration-border-strong group-hover:underline-offset-4">{title}</h3>
            <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
              <DocStatusIcon entry={entry} /> {statusLabel}
            </span>
          </div>
          {doc.description && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{doc.description}</p>}
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <li className="flex items-center gap-1">
              <Clock className="size-3" /> {doc.stats.readingMinutes} menit
            </li>
            <li className="flex items-center gap-1">
              <Hash className="size-3" /> {doc.stats.headings} heading
            </li>
            {doc.stats.tables > 0 && (
              <li className="flex items-center gap-1">
                <Table2 className="size-3" /> {doc.stats.tables} tabel
              </li>
            )}
            {doc.stats.quizzes > 0 && (
              <li className="flex items-center gap-1">
                <ListChecks className="size-3" /> {doc.stats.quizzes} soal
              </li>
            )}
            {doc.stats.codeBlocks > 0 && (
              <li className="flex items-center gap-1">
                <Code2 className="size-3" /> {doc.stats.codeBlocks} code
              </li>
            )}
          </ul>
          {(outline?.length ?? 0) > 0 && (
            <ol className="mt-3 grid gap-x-4 gap-y-0.5 text-xs text-muted sm:grid-cols-2">
              {outline!.map((o) => (
                <li key={o} className="truncate">
                  • {o}
                </li>
              ))}
            </ol>
          )}
          {doc.sections.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {doc.sections.map((s) => (
                <span key={s} className="rounded border border-border px-1.5 py-0.5 text-[10.5px] text-muted">
                  {sectionLabel[s] ?? s}
                </span>
              ))}
            </div>
          )}
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <div className={cn("h-full rounded-full transition-[width]", entry?.status === "completed" ? "bg-success" : style.bar)} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </Link>
    </li>
  );
}
