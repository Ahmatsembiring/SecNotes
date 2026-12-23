import "server-only";
import type { DocSummary, TrackMeta } from "@/types/content";
import { getContentIndex, toSummary } from "./index";

/** Data ringan untuk ContentProvider (dipakai semua komponen client). */
export function getClientContent(): { docs: DocSummary[]; tracks: TrackMeta[] } {
  const idx = getContentIndex();
  return {
    docs: idx.docs.map(toSummary),
    tracks: idx.tracks.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.title,
      shortTitle: t.shortTitle,
      description: t.description,
      standard: t.standard,
      groups: t.groups.map((g) => ({ key: g.key, group: g.group, label: g.label, description: g.description, docIds: g.docs.map((d) => d.id) })),
      docCount: t.docCount,
      moduleCount: t.moduleCount,
      readingMinutes: t.readingMinutes,
      hasModules: t.hasModules,
    })),
  };
}
