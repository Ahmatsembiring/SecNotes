import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { groupLabels, groupOrder, isSitePageLink, moduleLabels, rootFileAssignments, tracks, type DocGroup } from "@/config/site";
import type {
  ContentIssue,
  DocRecord,
  DocSummary,
  InternalLink,
  NavGroup,
  SearchSection,
  TrackId,
  TrackNav,
} from "@/types/content";
import { analyzeMarkdown, type SectionText } from "./analyze";
import { discoverMarkdownFiles, getContentRoot, IMAGE_EXTENSIONS, isInside, resolveRelative } from "./paths";
import { isIndexFile, slugFromRelPath, slugifySegment } from "./slug";
import { splitHash } from "./remark-plugins";
import { labSearchSections } from "@/lib/blue/data";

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
  /**
   * Keterkaitan dari metadata frontmatter (`related`, `crossLinks`), dua arah.
   * Dipakai untuk menautkan materi lama ke materi baru tanpa mengubah file lama.
   */
  metaRelations: Map<string, Set<string>>;
  /** aset gambar yang dirujuk & ada di disk: path relatif POSIX → path absolut */
  assets: Map<string, string>;
  /** referensi `file.md` dalam inline code yang tidak ada di repo */
  unresolvedCodeRefs: Map<string, Set<string>>;
  generatedAt: string;
}

const VALID_TRACKS: TrackId[] = ["web", "android", "api", "http", "os", "blue", "general"];
const VALID_GROUPS: DocGroup[] = ["intro", "roadmap", "module", "supporting"];
/** Kode standar di awal judul: "A01:2021", "M05:2024", "API1:2023". */
const CODE_PATTERN = /^((?:[A-Z]\d{2})|(?:API\d{1,2})):(\d{4})\b/;

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

/** "01-fundamentals" → "01 · Fundamentals" (cadangan bila modul tidak dikonfigurasi). */
function humanizeFolder(moduleKey: string): string {
  const name = moduleKey.split("/").pop() ?? moduleKey;
  const m = name.match(/^(\d+)[-_](.*)$/);
  const words = (m ? m[2]! : name).split(/[-_]+/).filter(Boolean);
  const label = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  return m ? `${m[1]} · ${label}` : label;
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

    // ----- Kategori (track), grup & modul -----
    let track: TrackId = "general";
    let group: DocGroup = isIndexFile(relPath) ? "intro" : "supporting";
    let moduleKey: string | undefined;
    const folderTrack = tracks.find((t) => t.folders.includes(topFolder));
    if (folderTrack) {
      track = folderTrack.id;
      group = isIndexFile(relPath) && segments.length === 2 ? "intro" : "module";
      // sub-folder di dalam folder jalur = satu modul (kedalaman per jalur: moduleDepth, default 2)
      if (segments.length >= 3) moduleKey = segments.slice(0, Math.min(folderTrack.moduleDepth ?? 2, segments.length - 1)).join("/");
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
    if (group !== "module") moduleKey = undefined;

    const title = str(fm.title) ?? analysis.title ?? relPath.split("/").pop()!.replace(/\.md$/i, "");
    if (!analysis.title && !str(fm.title)) {
      issues.push({ level: "warning", docId: relPath, message: "Tidak ada H1 di awal dokumen; judul diambil dari nama file." });
    }
    const codeMatch = title.match(CODE_PATTERN);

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
      module: moduleKey,
      stats: analysis.stats,
      sections: analysis.sections,
      parts: analysis.parts,
      quizIds: analysis.quizIds.length ? analysis.quizIds : undefined,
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

  // ----- ID soal kuis harus unik di seluruh konten -----
  const quizOwner = new Map<string, string>();
  for (const doc of docs) {
    for (const q of doc.quizIds ?? []) {
      if (quizOwner.has(q)) issues.push({ level: "error", docId: doc.relPath, message: `ID soal kuis duplikat "${q}" (juga di ${quizOwner.get(q)})` });
      else quizOwner.set(q, doc.relPath);
    }
    if ((doc.quizIds?.length ?? 0) !== doc.stats.quizzes) {
      issues.push({ level: "error", docId: doc.relPath, message: "Setiap blok ```quiz wajib memiliki baris `id:` yang unik." });
    }
  }

  // ----- Resolusi tautan internal & backlinks -----
  const backlinks = new Map<string, Set<string>>();
  const assets = new Map<string, string>();
  const unresolvedCodeRefs = new Map<string, Set<string>>();
  for (const doc of docs) {
    const dir = path.posix.dirname(doc.relPath) === "." ? "" : path.posix.dirname(doc.relPath);
    const parsed = parseCache.get(doc.absPath)!;
    const links: InternalLink[] = [];
    for (const raw of parsed.analysis.rawLinks) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//") || raw.startsWith("#") || isSitePageLink(raw)) continue;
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

  // ----- Keterkaitan dari metadata (frontmatter related / crossLinks) -----
  const metaRelations = new Map<string, Set<string>>();
  const relate = (a: string, b: string) => {
    if (a === b) return;
    if (!metaRelations.has(a)) metaRelations.set(a, new Set());
    if (!metaRelations.has(b)) metaRelations.set(b, new Set());
    metaRelations.get(a)!.add(b);
    metaRelations.get(b)!.add(a);
  };
  const resolveMetaTarget = (doc: DocRecord, value: string): DocRecord | undefined => {
    const clean = splitHash(value.trim())[0];
    const dir = path.posix.dirname(doc.relPath) === "." ? "" : path.posix.dirname(doc.relPath);
    return byRelLower.get(clean.toLowerCase()) ?? byId.get(clean) ?? resolveDocLink(byRelLower, dir, clean)?.doc;
  };
  for (const doc of docs) {
    const fm = doc.frontmatter;
    const related = Array.isArray(fm.related) ? fm.related : fm.related === undefined ? [] : null;
    if (related === null) issues.push({ level: "error", docId: doc.relPath, message: "Frontmatter `related` harus berupa daftar path dokumen." });
    for (const r of related ?? []) {
      // `related` di dokumen status code berisi angka (status terkait) — bukan path dokumen
      if (typeof r !== "string") continue;
      const target = resolveMetaTarget(doc, r);
      if (target) relate(doc.id, target.id);
      else issues.push({ level: "error", docId: doc.relPath, message: `Metadata related menunjuk dokumen yang tidak ada: "${r}"` });
    }
    const cross = fm.crossLinks;
    if (cross !== undefined) {
      if (!cross || typeof cross !== "object" || Array.isArray(cross)) {
        issues.push({ level: "error", docId: doc.relPath, message: "Frontmatter `crossLinks` harus berupa peta path → daftar path." });
        continue;
      }
      for (const [from, list] of Object.entries(cross as Record<string, unknown>)) {
        const source = resolveMetaTarget(doc, from);
        if (!source) {
          issues.push({ level: "error", docId: doc.relPath, message: `crossLinks: dokumen sumber tidak ada: "${from}"` });
          continue;
        }
        for (const to of Array.isArray(list) ? list : []) {
          const target = typeof to === "string" ? resolveMetaTarget(doc, to) : undefined;
          if (target) relate(source.id, target.id);
          else issues.push({ level: "error", docId: doc.relPath, message: `crossLinks: dokumen tujuan tidak ada: "${String(to)}"` });
        }
      }
    }
  }

  // ----- Urutan: telusuri tautan INDEX.md jalur secara mendalam (DFS) -----
  // INDEX.md jalur menentukan urutan; bila tautannya menunjuk INDEX.md sub-folder,
  // tautan di dalam INDEX tersebut ikut ditelusuri sehingga isi modul tetap berurutan.
  const indexOrder = new Map<string, number>();
  let counter = 0;
  const visitIndex = (indexDoc: DocRecord, seen: Set<string>) => {
    for (const l of indexDoc.links) {
      const target = l.targetId ? byId.get(l.targetId) : undefined;
      if (!target || target.track !== indexDoc.track || target.id === indexDoc.id || indexOrder.has(target.id)) continue;
      indexOrder.set(target.id, counter++);
      if (isIndexFile(target.relPath) && !seen.has(target.id)) {
        seen.add(target.id);
        visitIndex(target, seen);
      }
    }
  };
  for (const doc of docs) {
    if (doc.group !== "intro" || !doc.relPath.includes("/")) continue;
    visitIndex(doc, new Set([doc.id]));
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
    if (doc.group === "module" && !indexOrder.has(doc.id) && doc.order === Number.MAX_SAFE_INTEGER) {
      issues.push({ level: "warning", docId: doc.relPath, message: "Modul belum tercantum di INDEX.md jalurnya (diurutkan di akhir secara abjad)." });
    }
  }

  // ----- Navigasi per jalur -----
  const trackNavs: TrackNav[] = tracks.map((t) => {
    const trackDocs = docs.filter((d) => d.track === t.id);
    const groups: NavGroup[] = [];
    for (const g of groupOrder) {
      const inGroup = trackDocs.filter((d) => d.group === g);
      if (!inGroup.length) continue;
      if (g !== "module") {
        groups.push({ key: g, group: g, label: groupLabels[g], docs: inGroup.map(toSummary) });
        continue;
      }
      const loose = inGroup.filter((d) => !d.module);
      if (loose.length) groups.push({ key: "module", group: g, label: groupLabels.module, docs: loose.map(toSummary) });
      const moduleOrder: string[] = [];
      for (const d of inGroup) if (d.module && !moduleOrder.includes(d.module)) moduleOrder.push(d.module);
      for (const m of moduleOrder) {
        const mdocs = inGroup.filter((d) => d.module === m);
        const indexDoc = mdocs.find((d) => isIndexFile(d.relPath) && d.relPath.split("/").length === m.split("/").length + 1);
        const cfg = moduleLabels[m];
        groups.push({
          key: "mod:" + m,
          group: g,
          label: cfg?.title ?? indexDoc?.title ?? humanizeFolder(m),
          description: cfg?.description ?? indexDoc?.description,
          docs: mdocs.map(toSummary),
        });
      }
    }
    const moduleKeys = new Set(trackDocs.map((d) => d.module).filter((m): m is string => !!m));
    return {
      id: t.id,
      slug: t.slug,
      title: t.title,
      shortTitle: t.shortTitle,
      description: t.description,
      standard: t.standard,
      groups,
      docCount: trackDocs.length,
      moduleCount: moduleKeys.size > 0 ? moduleKeys.size : trackDocs.filter((d) => d.group === "module").length,
      readingMinutes: trackDocs.reduce((s, d) => s + d.stats.readingMinutes, 0),
      hasModules: moduleKeys.size > 0,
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
    metaRelations,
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
    module: doc.module,
    stats: doc.stats,
    sections: doc.sections,
    parts: doc.parts,
    quizIds: doc.quizIds,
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

/**
 * Dokumen terkait: tautan keluar + backlinks (data nyata dari isi dokumen)
 * + keterkaitan lintas jalur dari metadata frontmatter.
 */
export function getRelated(doc: DocRecord): { outgoing: DocSummary[]; incoming: DocSummary[]; meta: DocSummary[] } {
  const idx = getContentIndex();
  const metaIds = [...(idx.metaRelations.get(doc.id) ?? [])];
  const outIds = [...new Set(doc.links.map((l) => l.targetId).filter((x): x is string => !!x && x !== doc.id))].filter((x) => !metaIds.includes(x));
  const inIds = [...(idx.backlinks.get(doc.id) ?? [])].filter((x) => !outIds.includes(x) && !metaIds.includes(x));
  const pick = (ids: string[]) => ids.map((i) => idx.byId.get(i)).filter((d): d is DocRecord => !!d).map(toSummary);
  const trackRank = (d: DocSummary) => ["os", "blue", "api", "http", "web", "android", "general"].indexOf(d.track);
  const meta = pick(metaIds).sort((a, b) => trackRank(a) - trackRank(b) || a.order - b.order);
  return { outgoing: pick(outIds), incoming: pick(inIds), meta };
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
  // Paket praktik Blue Team: hanya brief yang diindeks; petunjuk, solusi, dan rubrik tidak pernah masuk.
  for (const s of labSearchSections(idx.root)) out.push({ i: i++, ...s });
  return out;
}

export function getAllSummaries(): DocSummary[] {
  return getContentIndex().docs.map(toSummary);
}
