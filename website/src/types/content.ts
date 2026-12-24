import type { DocGroup } from "@/config/site";

export type TrackId = "web" | "android" | "api" | "http" | "os" | "blue" | "general";

export type CalloutType =
  | "note"
  | "info"
  | "important"
  | "warning"
  | "caution"
  | "tip"
  | "definition"
  | "reference";

export interface TocItem {
  id: string;
  text: string;
  /** 1 = bagian (H1 sekunder), 2–4 = H2–H4 */
  level: number;
}

export interface DocStats {
  words: number;
  readingMinutes: number;
  headings: number;
  tables: number;
  codeBlocks: number;
  diagrams: number;
  images: number;
  lines: number;
  /** Jumlah blok ```quiz (soal interaktif). */
  quizzes: number;
}

/** Ringkasan dokumen yang aman dikirim ke client (tanpa isi penuh). */
export interface DocSummary {
  /** Identifier stabil = path relatif file sumber, mis. "owasp-top10/A01-broken-access-control.md" */
  id: string;
  /** URL relatif terhadap base path, mis. "/docs/owasp-top10/a01-broken-access-control" */
  href: string;
  slug: string[];
  title: string;
  description: string;
  track: TrackId;
  group: DocGroup;
  order: number;
  /** Kode kelas, mis. "A01" / "M05" / "API1" bila terdeteksi dari judul. */
  code?: string;
  /** Edisi standar yang tertulis di judul, mis. "2021" dari "A01:2021". */
  edition?: string;
  /** Kunci modul (sub-folder), mis. "api-security/01-fundamentals". */
  module?: string;
  stats: DocStats;
  /** Bagian pembelajaran yang terdeteksi dari heading (lihat config learningSections). */
  sections: string[];
  /** Judul bagian (H1 sekunder) bila dokumen dipecah per BAGIAN. */
  parts: string[];
  /** ID soal kuis di dokumen ini (bila ada). */
  quizIds?: string[];
}

export interface InternalLink {
  /** Teks href asli di sumber. */
  raw: string;
  /** ID dokumen tujuan bila berhasil di-resolve. */
  targetId?: string;
  anchor?: string;
}

export interface DocRecord extends DocSummary {
  absPath: string;
  relPath: string;
  source: string;
  /** Isi Markdown tanpa frontmatter. */
  body: string;
  frontmatter: Record<string, unknown>;
  toc: TocItem[];
  links: InternalLink[];
  mtimeMs: number;
}

export interface NavGroup {
  /** Kunci unik grup di dalam jalur, mis. "intro" atau "mod:api-security/01-fundamentals". */
  key: string;
  group: DocGroup;
  label: string;
  description?: string;
  docs: DocSummary[];
}

export interface TrackNav {
  id: TrackId;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  standard?: string;
  groups: NavGroup[];
  docCount: number;
  moduleCount: number;
  readingMinutes: number;
  /** true bila modul jalur ini berupa sub-folder (bukan satu file per modul). */
  hasModules: boolean;
}

export interface ContentIssue {
  level: "error" | "warning" | "info";
  docId?: string;
  message: string;
}

export interface SearchSection {
  /** id unik baris indeks */
  i: number;
  docId: string;
  href: string;
  title: string;
  track: TrackId;
  heading: string;
  anchor: string;
  text: string;
}

/** Metadata jalur yang dikirim ke client (dokumen dirujuk lewat id). */
export interface TrackMeta {
  id: TrackId;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  standard?: string;
  groups: { key: string; group: NavGroup["group"]; label: string; description?: string; docIds: string[] }[];
  docCount: number;
  moduleCount: number;
  readingMinutes: number;
  hasModules: boolean;
}
