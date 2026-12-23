"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ArrowRight, Clock, CornerDownLeft, Loader2, Search, SearchX, X } from "lucide-react";
import { useRecentSearches } from "@/hooks/use-learning";
import { clearRecentSearches, pushRecentSearch } from "@/lib/storage/actions";
import { cn } from "@/lib/utils";
import type { TrackId } from "@/types/content";
import { Kbd } from "@/components/ui/kbd";
import { ResultItemBody } from "./result-item";
import { TrackFilter } from "./track-filter";
import { resultHref, useSearchEngine, useSearchResults } from "./use-search";

export function SearchDialog({ open, onOpenChange, initialQuery }: { open: boolean; onOpenChange: (o: boolean) => void; initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [track, setTrack] = useState<TrackId | "all">("all");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const { engine, status, retry } = useSearchEngine(open);
  const results = useSearchResults(engine, query, track, 30);
  const recent = useRecentSearches();

  // reset saat dialog dibuka
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setQuery(initialQuery);
      setActive(0);
    }
  }
  const [prevResults, setPrevResults] = useState(results);
  if (results !== prevResults) {
    setPrevResults(results);
    setActive(0);
  }

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (href: string) => {
    pushRecentSearch(query);
    onOpenChange(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      const r = results[active];
      if (r) {
        e.preventDefault();
        go(resultHref(r));
      } else if (query.trim()) {
        go(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          data-testid="search-dialog"
          className="fixed left-1/2 top-[8vh] z-50 flex max-h-[min(40rem,84dvh)] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
        >
          <DialogPrimitive.Title className="sr-only">Cari dokumentasi</DialogPrimitive.Title>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search className="size-4 shrink-0 text-muted" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Cari judul, heading, atau isi dokumen…"
              aria-label="Kata kunci pencarian"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls="search-results"
              aria-activedescendant={results[active] ? `sr-${results[active].section.i}` : undefined}
              className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted"
              data-testid="search-input"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="rounded p-1 text-muted hover:text-fg" aria-label="Hapus kata kunci">
                <X className="size-4" />
              </button>
            )}
            <Kbd className="hidden sm:inline-flex">Esc</Kbd>
          </div>
          <div className="border-b border-border px-4 py-2">
            <TrackFilter value={track} onChange={setTrack} />
          </div>

          <div ref={listRef} id="search-results" role="listbox" className="thin-scroll min-h-0 flex-1 overflow-y-auto p-2">
            {status === "loading" && (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted">
                <Loader2 className="size-4 animate-spin" /> Memuat indeks pencarian…
              </div>
            )}
            {status === "error" && (
              <div className="py-10 text-center text-sm text-muted">
                Indeks pencarian gagal dimuat.{" "}
                <button type="button" className="text-link underline" onClick={retry}>
                  Coba lagi
                </button>
              </div>
            )}
            {status === "ready" && !query.trim() && (
              <div className="p-2">
                {recent.length > 0 ? (
                  <>
                    <div className="mb-1 flex items-center justify-between px-1 text-xs font-medium text-muted">
                      <span>Pencarian terakhir</span>
                      <button type="button" onClick={clearRecentSearches} className="hover:text-fg">
                        Hapus
                      </button>
                    </div>
                    {recent.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setQuery(r)}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-fg hover:bg-surface-2"
                      >
                        <Clock className="size-4 text-muted" /> {r}
                      </button>
                    ))}
                  </>
                ) : (
                  <p className="px-2 py-8 text-center text-sm text-muted">Ketik minimal 2 huruf. Pencarian mencakup judul, heading, dan seluruh isi dokumen.</p>
                )}
              </div>
            )}
            {status === "ready" && query.trim().length > 0 && results.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted">
                <SearchX className="size-6" />
                Tidak ada hasil untuk “{query}”{track !== "all" ? " pada kategori ini" : ""}.
              </div>
            )}
            {results.map((r, i) => (
              <a
                key={r.section.i}
                id={`sr-${r.section.i}`}
                data-index={i}
                role="option"
                aria-selected={i === active}
                href={resultHref(r)}
                onMouseMove={() => setActive(i)}
                onClick={(e) => {
                  e.preventDefault();
                  go(resultHref(r));
                }}
                className={cn("block rounded-lg px-3 py-2.5", i === active ? "bg-surface-2" : "")}
                data-testid="search-result"
              >
                <ResultItemBody r={r} compact />
              </a>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2 text-[11px] text-muted">
            <div className="hidden items-center gap-3 sm:flex">
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> pilih
              </span>
              <span className="flex items-center gap-1">
                <Kbd>
                  <CornerDownLeft className="size-3" />
                </Kbd>{" "}
                buka
              </span>
            </div>
            <button
              type="button"
              onClick={() => go(`/search${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`)}
              className="flex items-center gap-1 hover:text-fg"
            >
              Halaman pencarian lengkap <ArrowRight className="size-3" />
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
