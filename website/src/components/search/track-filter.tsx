"use client";

import { cn } from "@/lib/utils";
import type { TrackId } from "@/types/content";
import { useContent } from "@/components/layout/content-provider";

export function TrackFilter({ value, onChange, className }: { value: TrackId | "all"; onChange: (v: TrackId | "all") => void; className?: string }) {
  const { tracks } = useContent();
  const options: { id: TrackId | "all"; label: string }[] = [{ id: "all", label: "Semua" }, ...tracks.map((t) => ({ id: t.id, label: t.shortTitle }))];
  return (
    <div role="radiogroup" aria-label="Filter kategori" className={cn("flex flex-wrap gap-1.5", className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
            value === o.id ? "border-primary bg-primary/12 text-fg" : "border-border text-muted hover:bg-surface-2 hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
