"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock, Layers, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrackMeta } from "@/types/content";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { Button } from "@/components/ui/button";
import { useHistory, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { computeProgress, continueTarget, trackDocIds } from "@/lib/learning";
import { formatMinutes } from "@/lib/format";

export function PathCard({ track }: { track: TrackMeta }) {
  const { byId } = useContent();
  const progress = useProgress();
  const history = useHistory();
  const mounted = useMounted();
  const style = trackStyle[track.id];
  const ids = trackDocIds(track);
  const p = computeProgress(ids, mounted ? progress : {});
  const firstDoc = byId.get(ids[0]!);
  const target = mounted ? continueTarget(track, progress, history, byId) : undefined;
  const started = p.completed + p.inProgress > 0;

  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-border-strong")} data-testid={`path-card-${track.id}`}>
      <div className={cn("absolute inset-x-0 top-0 h-px", style.bg, "opacity-60")} />
      <div className="flex items-start gap-4">
        <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", style.soft, style.text)}>
          <style.icon className="size-6" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight">
            <Link href={`/${track.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {track.title}
            </Link>
          </h3>
          {track.standard && <p className={cn("text-xs font-medium", style.text)}>{track.standard}</p>}
        </div>
      </div>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{track.description}</p>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          { icon: Layers, label: "Modul", value: track.moduleCount },
          { icon: BookOpen, label: "Dokumen", value: track.docCount },
          { icon: Clock, label: "Waktu baca", value: formatMinutes(track.readingMinutes) },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-bg-2 px-2 py-2.5">
            <dt className="flex items-center justify-center gap-1 text-[11px] text-muted">
              <s.icon className="size-3" /> {s.label}
            </dt>
            <dd className="mt-0.5 text-sm font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5">
        <div className="mb-1.5 flex justify-between text-xs text-muted">
          <span>Progress</span>
          <span>
            {p.completed}/{p.total} selesai · {p.percent}%
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={p.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Progress ${track.title}`}>
          <motion.div className={cn("h-full rounded-full", style.bar)} initial={false} animate={{ width: `${p.percent}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
        </div>
      </div>
      <div className="relative z-10 mt-5 flex flex-wrap gap-2">
        {firstDoc && (
          <Button asChild variant={started ? "secondary" : "default"} size="sm">
            <Link href={firstDoc.href}>
              <PlayCircle /> Mulai belajar
            </Link>
          </Button>
        )}
        {target && (
          <Button asChild variant={started ? "default" : "secondary"} size="sm">
            <Link href={target.href} title={target.title}>
              Lanjutkan belajar <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}
