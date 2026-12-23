import type { DocSummary, TrackMeta } from "@/types/content";
import type { HistoryEntry, ProgressMap } from "@/lib/storage/schema";

export interface TrackProgress {
  total: number;
  completed: number;
  inProgress: number;
  unread: number;
  percent: number;
}

export function computeProgress(docIds: string[], progress: ProgressMap): TrackProgress {
  let completed = 0;
  let inProgress = 0;
  for (const id of docIds) {
    const e = progress[id];
    if (e?.status === "completed") completed++;
    else if (e) inProgress++;
  }
  const total = docIds.length;
  return { total, completed, inProgress, unread: total - completed - inProgress, percent: total ? Math.round((completed / total) * 100) : 0 };
}

export function trackDocIds(track: TrackMeta): string[] {
  return track.groups.flatMap((g) => g.docIds);
}

/** Dokumen terakhir dibuka (unik, terbaru dulu) dan masih ada di konten. */
export function recentDocs(history: HistoryEntry[], byId: Map<string, DocSummary>, limit = 5): { doc: DocSummary; openedAt: string }[] {
  const seen = new Set<string>();
  const out: { doc: DocSummary; openedAt: string }[] = [];
  for (const h of history) {
    if (seen.has(h.docId)) continue;
    seen.add(h.docId);
    const doc = byId.get(h.docId);
    if (doc) out.push({ doc, openedAt: h.openedAt });
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Target "lanjutkan belajar" untuk sebuah jalur: dokumen terakhir dibuka yang
 * belum selesai; bila tidak ada, dokumen pertama yang belum selesai.
 */
export function continueTarget(track: TrackMeta, progress: ProgressMap, history: HistoryEntry[], byId: Map<string, DocSummary>): DocSummary | undefined {
  const ids = trackDocIds(track);
  const set = new Set(ids);
  const last = history.find((h) => set.has(h.docId) && progress[h.docId]?.status !== "completed");
  if (last) return byId.get(last.docId);
  const firstOpen = ids.find((id) => progress[id]?.status !== "completed");
  return firstOpen ? byId.get(firstOpen) : undefined;
}
