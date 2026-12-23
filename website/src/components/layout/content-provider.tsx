"use client";

import { createContext, useContext, useMemo } from "react";
import type { DocSummary, TrackId, TrackMeta } from "@/types/content";

interface ContentCtx {
  docs: DocSummary[];
  tracks: TrackMeta[];
  byId: Map<string, DocSummary>;
  docsOfTrack: (id: TrackId) => DocSummary[];
}

const Ctx = createContext<ContentCtx | null>(null);

export function ContentProvider({ docs, tracks, children }: { docs: DocSummary[]; tracks: TrackMeta[]; children: React.ReactNode }) {
  const value = useMemo<ContentCtx>(() => {
    const byId = new Map(docs.map((d) => [d.id, d]));
    return { docs, tracks, byId, docsOfTrack: (id) => docs.filter((d) => d.track === id) };
  }, [docs, tracks]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent(): ContentCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useContent harus dipakai di dalam <ContentProvider>");
  return v;
}
