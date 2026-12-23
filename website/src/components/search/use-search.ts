"use client";

import { useEffect, useMemo, useState } from "react";
import type { SearchEngine, SearchResult } from "@/lib/search/engine";
import { loadSearchEngine } from "@/lib/search/load";
import type { TrackId } from "@/types/content";

export type SearchStatus = "idle" | "loading" | "ready" | "error";

export function useSearchEngine(active: boolean) {
  const [engine, setEngine] = useState<SearchEngine | null>(null);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!active || engine) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- status muat indeks
    setStatus("loading");
    loadSearchEngine()
      .then((e) => {
        if (!cancelled) {
          setEngine(e);
          setStatus("ready");
        }
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [active, engine, attempt]);
  return { engine, status, retry: () => setAttempt((a) => a + 1) };
}

export function useSearchResults(engine: SearchEngine | null, query: string, track: TrackId | "all", limit = 50): SearchResult[] {
  const [debounced, setDebounced] = useState(query);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 120);
    return () => clearTimeout(t);
  }, [query]);
  return useMemo(() => (engine && debounced.trim() ? engine.search(debounced, { track, limit }) : []), [engine, debounced, track, limit]);
}

export function resultHref(r: SearchResult): string {
  return r.section.href + (r.section.anchor ? "#" + r.section.anchor : "");
}
