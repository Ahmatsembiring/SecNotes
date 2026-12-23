import { FileText, Hash } from "lucide-react";
import type { SearchResult } from "@/lib/search/engine";
import { cn } from "@/lib/utils";
import { trackStyle } from "@/components/layout/track-style";
import { Highlight } from "./highlight";

export function ResultItemBody({ r, compact }: { r: SearchResult; compact?: boolean }) {
  const isDocLevel = !r.section.anchor;
  const Icon = isDocLevel ? FileText : Hash;
  const style = trackStyle[r.section.track];
  return (
    <div className="flex min-w-0 gap-3">
      <Icon className={cn("mt-0.5 size-4 shrink-0", style.text)} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-fg">
          <Highlight segments={r.headingSegments} />
        </div>
        {!isDocLevel && (
          <div className="truncate text-xs text-muted">
            <Highlight segments={r.titleSegments} />
          </div>
        )}
        {r.snippet.length > 0 && (
          <p className={cn("mt-1 text-xs leading-relaxed text-muted", compact ? "line-clamp-2" : "line-clamp-3")}>
            <Highlight segments={r.snippet} />
          </p>
        )}
      </div>
      {r.kind === "fuzzy" && <span className="shrink-0 self-start rounded bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">mirip</span>}
    </div>
  );
}
