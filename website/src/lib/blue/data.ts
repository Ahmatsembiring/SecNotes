import fs from "node:fs";
import path from "node:path";
import type { SearchSection } from "@/types/content";
import { getContentRoot, isInside, toPosix } from "@/lib/content/paths";
import { DATA_SETS, labSchema, type LabDef } from "./schema";

/**
 * Pembaca paket praktik (blue-team/labs/<ID>) dan templat (blue-team/templat).
 * Tidak mengimpor lib/content/index agar tidak terjadi impor melingkar.
 */
export const LABS_DIR = "blue-team/labs";
export const TEMPLATES_DIR = "blue-team/templat";
export const LAB_DOCS = ["brief.md", "worksheet.md", "walkthrough.md", "hints.md", "solution.md", "rubric.md"] as const;
export type LabDocName = (typeof LAB_DOCS)[number];

export interface LabPackage extends LabDef {
  slug: string;
  href: string;
  /** path relatif paket terhadap root konten */
  dir: string;
}

const read = (abs: string) => fs.readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
let cache: { signature: string; labs: LabPackage[]; issues: string[] } | null = null;

export function getLabs(root = getContentRoot()): { labs: LabPackage[]; issues: string[] } {
  const base = path.join(/*turbopackIgnore: true*/ root, LABS_DIR);
  const dirs = fs.existsSync(base) ? fs.readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name) : [];
  const files = dirs.map((d) => path.join(base, d, "lab.json"));
  const signature = files.map((f) => (fs.existsSync(f) ? `${f}:${fs.statSync(f).mtimeMs}` : `${f}:-`)).join("|");
  if (cache?.signature === signature) return cache;
  const labs: LabPackage[] = [];
  const issues: string[] = [];
  dirs.forEach((name, i) => {
    try {
      const parsed = labSchema.safeParse(JSON.parse(read(files[i]!)));
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        issues.push(`${name}/lab.json: ${issue?.path.join(".")} ${issue?.message}`);
        return;
      }
      if (parsed.data.id !== name) issues.push(`${name}/lab.json: id "${parsed.data.id}" tidak sama dengan nama folder`);
      const slug = name.toLowerCase();
      labs.push({ ...parsed.data, slug, href: `/blue-team/lab/${slug}`, dir: `${LABS_DIR}/${name}` });
      for (const d of LAB_DOCS) if (!fs.existsSync(path.join(/*turbopackIgnore: true*/ base, name, d))) issues.push(`${name}: berkas ${d} tidak ada`);
      for (const s of DATA_SETS)
        for (const f of parsed.data.files) if (!fs.existsSync(path.join(/*turbopackIgnore: true*/ base, name, "data", s, f.name))) issues.push(`${name}: data/${s}/${f.name} tidak ada`);
    } catch (err) {
      issues.push(`${name}/lab.json gagal dibaca: ${(err as Error).message}`);
    }
  });
  labs.sort((a, b) => a.order - b.order);
  cache = { signature, labs, issues };
  return cache;
}

export function getLab(slug: string): LabPackage | undefined {
  return getLabs().labs.find((l) => l.slug === slug.toLowerCase());
}

export function readLabDoc(lab: LabPackage, name: LabDocName): string {
  return read(path.join(/*turbopackIgnore: true*/ getContentRoot(), lab.dir, name));
}

// ------------------------------------------------------------------ templat
export interface TemplateEntry {
  slug: string;
  title: string;
  description: string;
  /** nama berkas; kronologi berupa CSV, lainnya Markdown */
  file: string;
  blank: string;
  filled: string;
}

export function getTemplates(root = getContentRoot()): TemplateEntry[] {
  const base = path.join(/*turbopackIgnore: true*/ root, TEMPLATES_DIR);
  const manifest = path.join(base, "daftar.json");
  if (!fs.existsSync(manifest)) return [];
  const list = JSON.parse(read(manifest)) as { file: string; title: string; description: string }[];
  return list.map((t) => ({
    ...t,
    slug: t.file.replace(/\.\w+$/, ""),
    blank: read(path.join(base, "kosong", t.file)),
    filled: read(path.join(base, "terisi", t.file)),
  }));
}

// --------------------------------------------------------- berkas unduhan
const DOWNLOAD_TYPES: Record<string, string> = {
  ".csv": "text/csv; charset=utf-8",
  ".jsonl": "application/x-ndjson; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".log": "text/plain; charset=utf-8",
  ".yml": "text/yaml; charset=utf-8",
  ".eml": "text/plain; charset=utf-8",
  ".py": "text/x-python; charset=utf-8",
  ".pcap": "application/vnd.tcpdump.pcap",
};

/** Peta allowlist: path URL → path absolut. Berkas di luar daftar ini selalu 404. */
export function getDownloads(root = getContentRoot()): Map<string, { abs: string; type: string }> {
  const out = new Map<string, { abs: string; type: string }>();
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, e.name);
      if (e.isSymbolicLink() || !isInside(root, abs)) continue;
      if (e.isDirectory()) {
        if (e.name !== "__pycache__") walk(abs);
        continue;
      }
      const type = DOWNLOAD_TYPES[path.extname(e.name).toLowerCase()];
      if (type) out.set(toPosix(path.relative(path.join(root, "blue-team"), abs)), { abs, type });
    }
  };
  walk(path.join(/*turbopackIgnore: true*/ root, LABS_DIR));
  walk(path.join(/*turbopackIgnore: true*/ root, TEMPLATES_DIR));
  return out;
}

// --------------------------------------------------------------- pencarian
/** Hanya judul, pertanyaan, alat, dan situasi pada brief yang diindeks. */
export function labSearchSections(root: string): Omit<SearchSection, "i">[] {
  return getLabs(root).labs.map((l) => {
    const situation = readLabDoc(l, "brief.md").match(/## Peran dan situasi\n([\s\S]*?)\n## /)?.[1] ?? "";
    const text = `${l.question} ${situation} Alat: ${l.tools.join(", ")}.`.replace(/[`*>#_]/g, "").replace(/\s+/g, " ").trim();
    return { docId: `lab:${l.id}`, href: l.href, title: `${l.id} — ${l.title}`, track: "blue" as const, heading: `${l.id} — ${l.title}`, anchor: "", text };
  });
}
