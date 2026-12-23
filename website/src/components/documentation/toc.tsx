"use client";

import { useEffect, useMemo, useRef } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TocItem } from "@/types/content";
import { useScrollRatio, useScrollSpy } from "@/hooks/use-scroll-spy";

export function TableOfContents({ items, onNavigate, className }: { items: TocItem[]; onNavigate?: () => void; className?: string }) {
  const ids = useMemo(() => items.map((i) => i.id), [items]);
  const active = useScrollSpy(ids);
  const ratio = useScrollRatio();
  const listRef = useRef<HTMLUListElement>(null);
  const hasParts = items.some((i) => i.level === 1);

  // jaga item aktif tetap terlihat di panel TOC yang panjang
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(active ?? "")}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div className={cn("flex h-full min-h-0 flex-col", className)} data-testid="toc">
      <div className="flex items-center justify-between pb-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Di halaman ini</p>
        <span className="text-[11px] tabular-nums text-muted" aria-label="Progress membaca">
          {Math.round(ratio * 100)}%
        </span>
      </div>
      <div className="mb-3 h-0.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${ratio * 100}%` }} />
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-muted">Dokumen ini tidak memiliki sub-heading.</p>
      ) : (
        <ul ref={listRef} className="thin-scroll -mr-2 min-h-0 flex-1 space-y-px overflow-y-auto border-l border-border pr-2">
          {items.map((item) => {
            const isActive = item.id === active;
            const indent = hasParts ? item.level - 1 : item.level - 2;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  data-toc-id={item.id}
                  onClick={onNavigate}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "-ml-px block border-l-2 py-1 pr-1 text-[12.5px] leading-snug transition-colors",
                    isActive ? "border-primary font-medium text-fg" : "border-transparent text-muted hover:text-fg",
                    item.level === 1 && "mt-2 font-semibold text-fg/90",
                  )}
                  style={{ paddingLeft: `${0.75 + Math.max(0, indent) * 0.8}rem` }}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      )}
      <button
        type="button"
        onClick={() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
          history.replaceState(null, "", location.pathname + location.search);
          onNavigate?.();
        }}
        className="mt-3 flex items-center gap-1.5 self-start rounded-md px-1 py-1 text-xs text-muted hover:text-fg"
      >
        <ArrowUp className="size-3.5" /> Kembali ke atas
      </button>
    </div>
  );
}
