import Fuse, { type FuseResultMatch, type IFuseOptions } from "fuse.js";
import type { SearchSection, TrackId } from "@/types/content";

export interface Segment {
  text: string;
  hit: boolean;
}

export interface SearchResult {
  section: SearchSection;
  score: number;
  /** cara cocok: "exact" (semua kata ada) atau "fuzzy" */
  kind: "exact" | "fuzzy";
  titleSegments: Segment[];
  headingSegments: Segment[];
  snippet: Segment[];
}

export interface SearchOptions {
  track?: TrackId | "all";
  limit?: number;
}

const FUSE_OPTIONS: IFuseOptions<SearchSection> = {
  keys: [
    { name: "title", weight: 0.3 },
    { name: "heading", weight: 0.4 },
    { name: "text", weight: 0.3 },
  ],
  includeMatches: true,
  includeScore: true,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  threshold: 0.3,
  minMatchCharLength: 3,
};

export function normalize(s: string): string {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function tokenize(q: string): string[] {
  return [...new Set(normalize(q).split(/[\s,;]+/).map((t) => t.trim()).filter((t) => t.length >= 2))];
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Pecah teks menjadi segmen hit/non-hit berdasarkan daftar kata (case-insensitive). */
export function highlightTerms(text: string, terms: string[]): Segment[] {
  if (!terms.length || !text) return [{ text, hit: false }];
  // pencocokan pada versi ternormalisasi; panjang tetap sama untuk huruf latin umum
  const norm = normalize(text);
  if (norm.length !== text.length) {
    const re = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
    return text.split(re).filter(Boolean).map((part) => ({ text: part, hit: terms.some((t) => normalize(part) === t) }));
  }
  const ranges: [number, number][] = [];
  for (const t of terms) {
    let i = norm.indexOf(t);
    while (i !== -1) {
      ranges.push([i, i + t.length]);
      i = norm.indexOf(t, i + t.length);
    }
  }
  return segmentsFromRanges(text, ranges);
}

function segmentsFromRanges(text: string, ranges: [number, number][]): Segment[] {
  if (!ranges.length) return [{ text, hit: false }];
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  const out: Segment[] = [];
  let pos = 0;
  for (const [s, e] of merged) {
    if (s > pos) out.push({ text: text.slice(pos, s), hit: false });
    out.push({ text: text.slice(s, e), hit: true });
    pos = e;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), hit: false });
  return out;
}

/** Potongan teks ±radius karakter di sekitar kecocokan pertama. */
export function makeSnippet(text: string, terms: string[], radius = 90, fuzzyRanges?: readonly [number, number][]): Segment[] {
  if (!text) return [];
  const norm = normalize(text);
  let first = -1;
  for (const t of terms) {
    const i = norm.indexOf(t);
    if (i !== -1 && (first === -1 || i < first)) first = i;
  }
  if (first === -1 && fuzzyRanges?.length) first = fuzzyRanges[0]![0];
  if (first === -1) return [{ text: text.slice(0, radius * 2) + (text.length > radius * 2 ? "…" : ""), hit: false }];
  let start = Math.max(0, first - radius);
  let end = Math.min(text.length, first + radius * 1.4);
  if (start > 0) {
    const sp = text.indexOf(" ", start);
    if (sp !== -1 && sp < first) start = sp + 1;
  }
  if (end < text.length) {
    const sp = text.lastIndexOf(" ", end);
    if (sp > first) end = sp;
  }
  const slice = text.slice(start, end);
  let segs: Segment[];
  if (terms.some((t) => norm.includes(t))) segs = highlightTerms(slice, terms);
  else
    segs = segmentsFromRanges(
      slice,
      (fuzzyRanges ?? []).filter(([s, e]) => s >= start && e < end).map(([s, e]) => [s - start, e - start + 1]),
    );
  if (start > 0) segs.unshift({ text: "…", hit: false });
  if (end < text.length) segs.push({ text: "…", hit: false });
  return segs;
}

export class SearchEngine {
  private fuse: Fuse<SearchSection>;
  private normed: { title: string; heading: string; text: string }[];

  constructor(private sections: SearchSection[]) {
    this.fuse = new Fuse(sections, FUSE_OPTIONS);
    this.normed = sections.map((s) => ({ title: normalize(s.title), heading: normalize(s.heading), text: normalize(s.text) }));
  }

  search(query: string, opts: SearchOptions = {}): SearchResult[] {
    const q = query.trim();
    const terms = tokenize(q);
    if (!terms.length) return [];
    const limit = opts.limit ?? 50;
    const trackOk = (s: SearchSection) => !opts.track || opts.track === "all" || s.track === opts.track;
    const phrase = normalize(q);

    // 1) Full-text eksak: semua kata harus muncul di judul/heading/isi.
    const exact: SearchResult[] = [];
    this.sections.forEach((s, i) => {
      if (!trackOk(s)) return;
      const n = this.normed[i]!;
      const hay = n.title + " " + n.heading + " " + n.text;
      if (!terms.every((t) => hay.includes(t))) return;
      let score = 0;
      for (const t of terms) {
        if (n.heading.includes(t)) score += 12;
        if (n.title.includes(t)) score += 6;
        const occ = n.text.split(t).length - 1;
        score += Math.min(occ, 6);
      }
      if (terms.length > 1 && (n.heading.includes(phrase) || n.text.includes(phrase))) score += 15;
      if (n.heading === phrase) score += 25;
      exact.push({
        section: s,
        score,
        kind: "exact",
        titleSegments: highlightTerms(s.title, terms),
        headingSegments: highlightTerms(s.heading, terms),
        snippet: makeSnippet(s.text, terms),
      });
    });
    exact.sort((a, b) => b.score - a.score);

    // 2) Fuzzy (toleran salah ketik) sebagai pelengkap.
    const seen = new Set(exact.map((r) => r.section.i));
    const fuzzy: SearchResult[] = [];
    if (exact.length < limit) {
      for (const r of this.fuse.search(q, { limit: limit * 2 })) {
        if (seen.has(r.item.i) || !trackOk(r.item)) continue;
        const m = (key: string): FuseResultMatch | undefined => r.matches?.find((x) => x.key === key);
        const toSegs = (text: string, key: string) => {
          const match = m(key);
          return match ? segmentsFromRanges(text, match.indices.map(([s, e]) => [s, e + 1])) : [{ text, hit: false }];
        };
        fuzzy.push({
          section: r.item,
          score: 1 - (r.score ?? 1),
          kind: "fuzzy",
          titleSegments: toSegs(r.item.title, "title"),
          headingSegments: toSegs(r.item.heading, "heading"),
          snippet: makeSnippet(r.item.text, terms, 90, m("text")?.indices),
        });
        if (exact.length + fuzzy.length >= limit) break;
      }
    }
    return [...exact, ...fuzzy].slice(0, limit);
  }
}
