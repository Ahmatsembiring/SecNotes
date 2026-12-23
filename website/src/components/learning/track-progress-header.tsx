"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrackId } from "@/types/content";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { Button } from "@/components/ui/button";
import { useHistory, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { computeProgress, continueTarget, trackDocIds } from "@/lib/learning";

export function TrackProgressHeader({ trackId }: { trackId: TrackId }) {
  const { tracks, byId } = useContent();
  const progress = useProgress();
  const history = useHistory();
  const mounted = useMounted();
  const track = tracks.find((t) => t.id === trackId)!;
  const style = trackStyle[trackId];
  const p = computeProgress(trackDocIds(track), mounted ? progress : {});
  const target = mounted ? continueTarget(track, progress, history, byId) : byId.get(trackDocIds(track)[0]!);
  const started = p.completed + p.inProgress > 0;
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-muted">Progress jalur</p>
          <p className="text-2xl font-semibold tabular-nums">{p.percent}%</p>
        </div>
        <p className="text-right text-xs text-muted">
          {p.completed} selesai · {p.inProgress} dibaca · {p.unread} belum
        </p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className={cn("h-full rounded-full transition-[width] duration-500", style.bar)} style={{ width: `${p.percent}%` }} />
      </div>
      {target && (
        <Button asChild className="mt-4 w-full" data-testid="track-continue">
          <Link href={target.href}>
            {started ? "Lanjutkan belajar" : "Mulai belajar"} <ArrowRight />
          </Link>
        </Button>
      )}
      {mounted && !target && p.total > 0 && <p className="mt-4 text-sm text-success">Semua dokumen di jalur ini sudah selesai. 🎉</p>}
    </div>
  );
}
