"use client";

import { useScrollRatio } from "@/hooks/use-scroll-spy";

export function ReadingProgressBar({ colorClass }: { colorClass: string }) {
  const ratio = useScrollRatio();
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5" aria-hidden>
      <div className={`h-full ${colorClass} transition-[width] duration-150`} style={{ width: `${ratio * 100}%` }} />
    </div>
  );
}
