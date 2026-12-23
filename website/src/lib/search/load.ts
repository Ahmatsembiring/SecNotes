"use client";

import type { SearchSection } from "@/types/content";
import { withBasePath } from "@/lib/utils";
import { SearchEngine } from "./engine";

let enginePromise: Promise<SearchEngine> | null = null;

/** Muat indeks pencarian sekali (lazy, di-cache di memori & HTTP cache). */
export function loadSearchEngine(): Promise<SearchEngine> {
  enginePromise ??= fetch(withBasePath("/search-index.json"))
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<{ sections: SearchSection[] }>;
    })
    .then((d) => new SearchEngine(d.sections))
    .catch((err) => {
      enginePromise = null;
      throw err;
    });
  return enginePromise;
}
