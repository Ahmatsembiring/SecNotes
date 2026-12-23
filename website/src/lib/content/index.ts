import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { groupLabels, groupOrder, rootFileAssignments, tracks, type DocGroup } from "@/config/site";
import type {
  ContentIssue,
  DocRecord,
  DocSummary,
  InternalLink,
  SearchSection,
  TrackId,
  TrackNav,
} from "@/types/content";
import { analyzeMarkdown, type SectionText } from "./analyze";
import { discoverMarkdownFiles, getContentRoot, IMAGE_EXTENSIONS, isInside, resolveRelative } from "./paths";
import { isIndexFile, slugFromRelPath, slugifySegment } from "./slug";
import { splitHash } from "./remark-plugins";

export interface ContentIndex {
  root: string;
  docs: DocRecord[];
  byId: Map<string, DocRecord>;
  bySlug: Map<string, DocRecord>;
  /** relPath huruf kecil → doc (resolusi tautan tidak peka huruf besar/kecil) */
  byRelLower: Map<string, DocRecord>;
  tracks: TrackNav[];
  issues: ContentIssue[];
  searchSections: Map<string, SectionText[]>;
  /** backlinks: docId → docId yang menautkannya */
  backlinks: Map<string, Set<string>>;
  /** aset gambar yang dirujuk & ada di disk: path relatif POSIX → path absolut */
  assets: Map<string, string>;
  /** referensi `file.md` dalam inline code yang tidak ada di repo */
  unresolvedCodeRefs: Map<string, Set<string>>;
  generatedAt: string;
}

const VALID_TRACKS: TrackId[] = ["web", "android", "general"];
const VALID_GROUPS: DocGroup[] = ["intro", "roadmap", "module", "supporting"];

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

// ---------------------------------------------------------------------------
// Cache: hanya parse ulang file yang mtime-nya berubah; daftar file dibaca
// ulang setiap kali sehingga file baru langsung terdeteksi (dev & build).
// ---------------------------------------------------------------------------
type Parsed = { mtimeMs: number; size: number; source: string; fm: Record<string, unknown>; body: string; analysis: ReturnType<typeof analyzeMarkdown> };
const parseCache = new Map<string, Parsed>();
let indexCache: { signature: string; index: ContentIndex } | null = null;

export function getContentIndex(): ContentIndex {
  const root = getContentRoot();
  const files = discoverMarkdownFiles(root);
  const signature = root + "|" + files.map((f) => `${f.relPath}:${f.mtimeMs}:${f.size}`).join("|");
  if (indexCache && indexCache.signature === signature) return indexCache.index;
  const index = buildIndex(root, files);
  indexCache = { signature, index };
  return index;
}

function buildIndex(root: string, files: ReturnType<typeof discoverMarkdownFiles>): ContentIndex {
  const issues: ContentIssue[] = [];
  const docs: DocRecord[] = [];

  for (const f of files) {
    let parsed = parseCache.get(f.absPath);
    if (!parsed || parsed.mtimeMs !== f.mtimeMs || parsed.size !== f.size) {
      try {
        const source = fs.readFileSync(f.absPath, "utf8");
        const fmResult = matter(source);
        parsed = {
          mtimeMs: f.mtimeMs,
          size: f.size,
          source,
          fm: (fmResult.data ?? {}) as Record<string, unknown>,
          body: fmResult.content,
          analysis: analyzeMarkdown(fmResult.content),
        };
        parseCache.set(f.absPath, parsed);
      } catch (err) {
        issues.push({ level: "error", docId: f.relPath, message: `Gagal diproses: ${(err as Error).message}` });
        continue;
      }
    }
    const { fm, analysis } = parsed;
    const relPath = f.relPath;
    const segments = relPath.split("/");
    const topFolder = segments.length > 1 ? segments[0]! : "";

    // ----- Kategori (track) & grup -----
    let track: TrackId = "general";
    let group: DocGroup = isIndexFile(relPath) ? "intro" : "supporting";
    const folderTrack = tracks.find((t) => t.folders.includes(topFolder));
    if (folderTrack) {
      track = folderTrack.id;
      group = isIndexFile(relPath) && segments.length === 2 ? "intro" : "module";
    } else if (segments.length === 1 && rootFileAssignments[relPath]) {
      track = rootFileAssignments[relPath]!.track;
      group = rootFileAssignments[relPath]!.group;
    }
    const fmTrack = str(fm.track) as TrackId | undefined;
    if (fmTrack) {
      if (VALID_TRACKS.includes(fmTrack)) track = fmTrack;
      else issues.push({ level: "warning", docId: relPath, message: `Frontmatter track tidak valid: "${fmTrack}"` });
    }
    const fmGroup = str(fm.group) as DocGroup | undefined;
    if (fmGroup && VALID_GROUPS.includes(fmGroup)) group = fmGroup;

    const title = str(fm.title) ?? analysis.title ?? relPath.split("/").pop()!.replace(/\.md$/i, "");
    if (!analysis.title && !str(fm.title)) {
      issues.push({ level: "warning", docId: relPath, message: "Tidak ada H1 di awal dokumen; judul diambil dari nama file." });
    }
    const codeMatch = title.match(/^([A-Z]\d{2}):(\d{4})\b/);

    const id = str(fm.id) ?? relPath;
    const slug = Array.isArray(fm.slug)
      ? (fm.slug as unknown[]).map((x) => slugifySegment(String(x)))
      : str(fm.slug)
        ? str(fm.slug)!.split("/").filter(Boolean).map(slugifySegment)
        : slugFromRelPath(relPath);

    docs.push({
      id,
      relPath,
      absPath: f.absPath,
      href: "/docs/" + slug.join("/"),
      slug,
      title,
      description: str(fm.description) ?? parsed.analysis.description,
      track,
      group,
      order: typeof fm.order === "number" ? fm.order : Number.MAX_SAFE_INTEGER,
      code: codeMatch?.[1],
      edition: codeMatch?.[2],
      stats: analysis.stats,
      sections: analysis.sections,
      parts: analysis.parts,
      source: parsed.source,
      body: parsed.body,
      frontmatter: fm,
      toc: analysis.toc,
      links: [],
      mtimeMs: f.mtimeMs,
    });
  }

  // ----- Deteksi slug/id duplikat -----
  const bySlug = new Map<string, DocRecord>();
  const byId = new Map<string, DocRecord>();
  for (const doc of docs) {
    let key = doc.slug.join("/");
    if (bySlug.has(key)) {
      issues.push({ level: "error", docId: doc.relPath, message: `Slug duplikat "/${key}" dengan ${bySlug.get(key)!.relPath}; diberi sufiks.` });
      let n = 2;
      while (bySlug.has(`${key}-${n}`)) n++;
      key = `${key}-${n}`;
      doc.slug = key.split("/");
      doc.href = "/docs/" + key;
    }
    bySlug.set(key, doc);
    if (byId.has(doc.id)) {
      issues.push({ level: "error", docId: doc.relPath, message: `ID duplikat "${doc.id}"; memakai path file.` });
      doc.id = doc.relPath;
    }
    byId.set(doc.id, doc);
  }
  const byRelLower = new Map(docs.map((d) => [d.relPath.toLowerCase(), d]));

  // ----- Resolusi tautan internal & backlinks -----
  const backlinks = new Map<string, Set<string>>();
  const assets = new Map<string, string>();
  const unresolvedCodeRefs = new Map<string, Set<string>>();
  for (const doc of docs) {
    const dir = path.posix.dirname(doc.relPath) === "." ? "" : path.posix.dirname(doc.relPath);
    const parsed = parseCache.get(doc.absPath)!;
    const links: InternalLink[] = [];
    for (const raw of parsed.analysis.rawLinks) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//") || raw.startsWith("#")) continue;
      const target = resolveDocLink(byRelLower, dir, raw);
      links.push({ raw, targetId: target?.doc.id, anchor: target?.anchor });
      if (target) {
        if (target.doc.id !== doc.id) {
          if (!backlinks.has(target.doc.id)) backlinks.set(target.doc.id, new Set());
          backlinks.get(target.doc.id)!.add(doc.id);
        }
      } else {
        issues.push({ level: "error", docId: doc.relPath, message: `Tautan internal rusak: "${raw}"` });
      }
    }
    doc.links = links;

    // gambar relatif
    for (const m of doc.body.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
      const src = m[1]!;
      if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith("//")) continue;
      const rel = resolveRelative(dir, decodeURIComponent(splitHash(src)[0]));
      const ext = rel ? path.posix.extname(rel).toLowerCase() : "";
      if (!rel || !IMAGE_EXTENSIONS[ext]) {
        issues.push({ level: "warning", docId: doc.relPath, message: `Gambar tidak didukung/di luar root: "${src}"` });
        continue;
      }
      const abs = path.join(/*turbopackIgnore: true*/ root, rel);
      if (isInside(root, abs) && fs.existsSync(abs) && !fs.lstatSync(abs).isSymbolicLink()) assets.set(rel, abs);
      else issues.push({ level: "error", docId: doc.relPath, message: `Gambar tidak ditemukan: "${src}"` });
    }

    // referensi `file.md` di inline code (informasi saja)
    for (const m of doc.body.matchAll(/`([^`\s]+\.md)`/g)) {
      if (!resolveCodeRef(byRelLower, dir, m[1]!)) {
        if (!unresolvedCodeRefs.has(m[1]!)) unresolvedCodeRefs.set(m[1]!, new Set());
        unresolvedCodeRefs.get(m[1]!)!.add(doc.relPath);
      }
    }
  }

  // ----- Urutan: ikuti urutan tautan di INDEX.md folder, lalu config, lalu abjad -----
  // Hanya INDEX.md di dalam folder jalur yang menentukan urutan modul jalurnya.
  const indexOrder = new Map<string, number>();
  for (const doc of docs) {
    if (doc.group !== "intro" || !doc.relPath.includes("/")) continue;
    doc.links.forEach((l, i) => {
      const target = l.targetId ? byId.get(l.targetId) : undefined;
      if (target && target.track === doc.track && target.id !== doc.id && !indexOrder.has(target.id)) indexOrder.set(target.id, i);
    });
  }
  const rootOrder = Object.keys(rootFileAssignments);
  for (const doc of docs) {
    if (doc.order !== Number.MAX_SAFE_INTEGER) continue;
    if (indexOrder.has(doc.id)) doc.order = indexOrder.get(doc.id)!;
    else if (rootOrder.includes(doc.relPath)) doc.order = 1000 + rootOrder.indexOf(doc.relPath);
  }
  docs.sort(
    (a, b) =>
      groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || a.order - b.order || a.relPath.localeCompare(b.relPath),
  );

  // Modul yang tidak tercantum di INDEX.md jalurnya
  for (const doc of docs) {
    if (doc.group === "module" && !indexOrder.has(doc.id)) {
      issues.push({ level: "warning", docId: doc.relPath, message: "Modul belum tercantum di INDEX.md jalurnya (diurutkan di akhir secara abjad)." });
    }
  }

  // ----- Navigasi per jalur -----
  const trackNavs: TrackNav[] = tracks.map((t) => {
    const trackDocs = docs.filter((d) => d.track === t.id);
    const groups = groupOrder
      .map((g) => ({ group: g, label: groupLabels[g], docs: trackDocs.filter((d) => d.group === g).map(toSummary) }))
      .filter((g) => g.docs.length > 0);
    return {
      id: t.id,
      slug: t.slug,
      title: t.title,
      shortTitle: t.shortTitle,
      description: t.description,
      standard: t.standard,
      groups,
      docCount: trackDocs.length,
      moduleCount: trackDocs.filter((d) => d.group === "module").length,
      readingMinutes: trackDocs.reduce((s, d) => s + d.stats.readingMinutes, 0),
    };
  });

  const searchSections = new Map<string, SectionText[]>();
  for (const doc of docs) searchSections.set(doc.id, parseCache.get(doc.absPath)!.analysis.searchSections);

  // buang cache file yang sudah dihapus
  const live = new Set(files.map((f) => f.absPath));
  for (const key of parseCache.keys()) if (!live.has(key)) parseCache.delete(key);

  return {
    root,
    docs,
    byId,
    bySlug,
    byRelLower,
    tracks: trackNavs,
    issues,
    searchSections,
    backlinks,
    assets,
    unresolvedCodeRefs,
    generatedAt: new Date().toISOString(),
  };
}

export function resolveDocLink(
  byRelLower: Map<string, DocRecord>,
  fromDir: string,
  raw: string,
): { doc: DocRecord; anchor?: string } | null {
  const [p, hash] = splitHash(raw.trim());
  let decoded: string;
  try {
    decoded = decodeURIComponent(p);
  } catch {
    return null;
  }
  const rel = resolveRelative(fromDir, decoded || ".");
  if (rel === null) return null;
  const anchor = hash ? hash.slice(1) : undefined;
  const direct = byRelLower.get(rel.toLowerCase());
  if (direct) return { doc: direct, anchor };
  // tautan ke folder → INDEX.md / README.md di folder tsb
  const folder = rel.replace(/\/+$/, "");
  for (const name of ["INDEX.md", "index.md", "README.md"]) {
    const hit = byRelLower.get((folder ? folder + "/" : "") + name.toLowerCase());
    if (hit) return { doc: hit, anchor };
  }
  return null;
}

/**
 * Referensi nama file di inline code. Dicoba: relatif terhadap dokumen,
 * relatif terhadap root, lalu kecocokan akhiran path yang unik
 * (mis. `_catatan-belajar/owasp-top10/A01-….md` → `owasp-top10/A01-….md`).
 */
export function resolveCodeRef(byRelLower: Map<string, DocRecord>, fromDir: string, value: string) {
  const [p, hash] = splitHash(value);
  if (p.startsWith("/")) return null;
  const anchor = hash ? hash.slice(1) : undefined;
  const lower = p.toLowerCase();
  const rel = resolveRelative(fromDir, lower);
  if (rel && byRelLower.has(rel)) return { doc: byRelLower.get(rel)!, anchor };
  if (byRelLower.has(lower)) return { doc: byRelLower.get(lower)!, anchor };
  const matches = [...byRelLower.entries()].filter(([k]) => lower.endsWith("/" + k));
  if (matches.length === 1) return { doc: matches[0]![1], anchor };
  return null;
}

export function toSummary(doc: DocRecord): DocSummary {
  return {
    id: doc.id,
    href: doc.href,
    slug: doc.slug,
    title: doc.title,
    description: doc.description,
    track: doc.track,
    group: doc.group,
    order: doc.order,
    code: doc.code,
    edition: doc.edition,
    stats: doc.stats,
    sections: doc.sections,
    parts: doc.parts,
  };
}

export function getDocBySlug(slug: string[]): DocRecord | undefined {
  return getContentIndex().bySlug.get(slug.map((s) => decodeURIComponent(s).toLowerCase()).join("/"));
}

export function getTrack(id: TrackId): TrackNav {
  return getContentIndex().tracks.find((t) => t.id === id)!;
}

/** Dokumen sebelum/sesudah dalam urutan jalur belajar yang sama. */
export function getPrevNext(doc: DocRecord): { prev?: DocSummary; next?: DocSummary } {
  const list = getContentIndex().docs.filter((d) => d.track === doc.track);
  const i = list.findIndex((d) => d.id === doc.id);
  return {
    prev: i > 0 ? toSummary(list[i - 1]!) : undefined,
    next: i >= 0 && i < list.length - 1 ? toSummary(list[i + 1]!) : undefined,
  };
}

/** Dokumen terkait: tautan keluar + backlinks (data nyata dari isi dokumen). */
export function getRelated(doc: DocRecord): { outgoing: DocSummary[]; incoming: DocSummary[] } {
  const idx = getContentIndex();
  const outIds = [...new Set(doc.links.map((l) => l.targetId).filter((x): x is string => !!x && x !== doc.id))];
  const inIds = [...(idx.backlinks.get(doc.id) ?? [])].filter((x) => !outIds.includes(x));
  const pick = (ids: string[]) => ids.map((i) => idx.byId.get(i)).filter((d): d is DocRecord => !!d).map(toSummary);
  return { outgoing: pick(outIds), incoming: pick(inIds) };
}

export function buildSearchSections(): SearchSection[] {
  const idx = getContentIndex();
  const out: SearchSection[] = [];
  let i = 0;
  for (const doc of idx.docs) {
    for (const s of idx.searchSections.get(doc.id) ?? []) {
      out.push({
        i: i++,
        docId: doc.id,
        href: doc.href,
        title: doc.title,
        track: doc.track,
        heading: s.heading || doc.title,
        anchor: s.anchor,
        text: s.text,
      });
    }
  }
  return out;
}

export function getAllSummaries(): DocSummary[] {
  return getContentIndex().docs.map(toSummary);
}
