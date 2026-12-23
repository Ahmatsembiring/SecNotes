import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProgressEntry } from "@/lib/storage/schema";

export function DocStatusIcon({ entry, className }: { entry?: ProgressEntry; className?: string }) {
  if (entry?.status === "completed")
    return <CheckCircle2 className={cn("size-3.5 shrink-0 text-success", className)} aria-label="Selesai" />;
  if (entry) return <CircleDot className={cn("size-3.5 shrink-0 text-warning", className)} aria-label="Sedang dibaca" />;
  return <Circle className={cn("size-3.5 shrink-0 text-muted/50", className)} aria-label="Belum dibaca" />;
}
