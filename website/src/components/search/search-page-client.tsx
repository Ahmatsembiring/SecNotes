"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Loader2, Search, SearchX, X } from "lucide-react";
import type { TrackId } from "@/types/content";
import type { SearchResult } from "@/lib/search/engine";
import { useRecentSearches } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { clearRecentSearches, pushRecentSearch } from "@/lib/storage/actions";
import { cn } from "@/lib/utils";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { EmptyState } from "@/components/ui/empty-state";
import { ResultItemBody } from "./result-item";
import { TrackFilter } from "./track-filter";
import { resultHref, useSearchEngine, useSearchResults } from "./use-search";

const VALID: (TrackId | "all")[] = ["all", "web", "android", "api", "http", "os", "blue", "general"];

export function SearchPageClient() {
  const params = useSearchParams();
  const router = useRouter();
  const { byId } = useContent();
  const mounted = useMounted();
  const recent = useRecentSearches();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const initialTrack = params.get("kategori") as TrackId | "all" | null;
  const [track, setTrack] = useState<TrackId | "all">(initialTrack && VALID.includes(initialTrack) ? initialTrack : "all");
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const { engine, status, retry } = useSearchEngine(true);
  const results = useSearchResults(engine, query, track, 100);

  // sinkronkan URL (bisa dibagikan/bookmark-able), tanpa menambah history
  useEffect(() => {
    const t = setTimeout(() => {
      const sp = new URLSearchParams();
      if (query.trim()) sp.set("q", query.trim());
      if (track !== "all") sp.set("kategori", track);
      const qs = sp.toString();
      router.replace(`/search${qs ? `?${qs}` : ""}`, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [query, track, router]);

  // kelompokkan per dokumen
  const grouped = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    for (const r of results) {
      const list = map.get(r.section.docId) ?? [];
      list.push(r);
      map.set(r.section.docId, list);
    }
    return [...map.entries()];
  }, [results]);
  const flat = grouped.flatMap(([, rs]) => rs);

  const go = (r: SearchResult) => {
    pushRecentSearch(query);
    router.push(resultHref(r));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Enter" && flat[active]) {
      e.preventDefault();
      go(flat[active]);
    } else if (e.key === "Enter") {
      pushRecentSearch(query);
    }
  };

  useEffect(() => {
    document.querySelector(`[data-flat-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div>
      <div className="sticky top-[var(--header-h)] z-10 -mx-4 bg-bg/90 px-4 pb-4 pt-2 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(-1);
            }}
            onKeyDown={onKeyDown}
            placeholder="Cari judul, heading, atau isi dokumentasi…"
            aria-label="Kata kunci pencarian"
            className="h-13 w-full rounded-xl border border-border bg-surface pl-12 pr-11 text-base outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
            data-testid="search-page-input"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-fg" aria-label="Hapus">
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <TrackFilter value={track} onChange={setTrack} />
          {query.trim() && status === "ready" && (
            <p className="text-xs text-muted" aria-live="polite">
              {results.length} bagian di {grouped.length} dokumen
            </p>
          )}
        </div>
      </div>

      {status === "loading" && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
          <Loader2 className="size-4 animate-spin" /> Memuat indeks pencarian…
        </div>
      )}
      {status === "error" && (
        <EmptyState
          icon={SearchX}
          title="Indeks pencarian gagal dimuat"
          action={
            <button type="button" onClick={retry} className="text-sm text-link underline">
              Coba lagi
            </button>
          }
        />
      )}

      {status === "ready" && !query.trim() && (
        <div className="mt-4">
          {mounted && recent.length > 0 ? (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium">Pencarian terakhir</p>
                <button type="button" onClick={clearRecentSearches} className="text-xs text-muted hover:text-fg">
                  Hapus riwayat
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recent.map((r) => (
                  <button key={r} type="button" onClick={() => setQuery(r)} className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm hover:bg-surface-2">
                    <Clock className="size-3.5 text-muted" /> {r}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState icon={Search} title="Mulai mengetik untuk mencari" description="Pencarian full-text mencakup judul, heading H1–H6, dan isi seluruh dokumen. Salah ketik ringan tetap ditemukan (fuzzy)." />
          )}
        </div>
      )}

      {status === "ready" && query.trim().length > 0 && results.length === 0 && (
        <EmptyState icon={SearchX} title={`Tidak ada hasil untuk “${query}”`} description="Coba kata kunci lain, kurangi jumlah kata, atau ubah filter kategori." className="mt-4" />
      )}

      <div className="mt-2 space-y-6">
        {grouped.map(([docId, rs]) => {
          const first = rs[0]!.section;
          // paket praktik Blue Team bukan dokumen; judul dan tautannya diambil dari indeks
          const doc = byId.get(docId) ?? (docId.startsWith("lab:") ? { href: first.href, title: first.title, track: first.track } : undefined);
          if (!doc) return null;
          const st = trackStyle[doc.track];
          return (
            <section key={docId} className="rounded-xl border border-border bg-surface" data-testid="search-group">
              <Link href={doc.href} className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold hover:underline">
                <st.icon className={cn("size-4", st.text)} />
                {doc.title}
              </Link>
              <ul className="divide-y divide-border">
                {rs.map((r) => {
                  const fi = flat.indexOf(r);
                  return (
                    <li key={r.section.i}>
                      <a
                        href={resultHref(r)}
                        data-flat-index={fi}
                        onClick={(e) => {
                          e.preventDefault();
                          go(r);
                        }}
                        className={cn("block px-4 py-3 transition-colors hover:bg-surface-2", fi === active && "bg-surface-2")}
                      >
                        <ResultItemBody r={r} />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
