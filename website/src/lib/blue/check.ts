import fs from "node:fs";
import path from "node:path";
import type { ContentIssue } from "@/types/content";
import { isSitePageLink } from "@/config/site";
import { getContentIndex, resolveDocLink } from "@/lib/content";
import { compute, parseFile, type Files } from "./engine";
import { MODULE_IDS } from "./levels";
import { DATA_SETS } from "./schema";
import { getLabs, getTemplates, LAB_DOCS, readLabDoc } from "./data";

/**
 * Validasi paket praktik Blue Team untuk `npm run content:check` dan test:
 * struktur, pemetaan modul–materi–lab, tautan di berkas lab, tautan artikel ke lab, dan kunci yang dapat dihitung.
 */
export function checkBlueTeam(): { issues: ContentIssue[]; counts: { labs: number; tasks: number; templates: number; links: number } } {
  const idx = getContentIndex();
  const { labs, issues: raw } = getLabs();
  const issues: ContentIssue[] = raw.map((message) => ({ level: "error", message: `Paket praktik: ${message}` }));
  const err = (docId: string, message: string) => issues.push({ level: "error", docId, message });
  const slugs = new Set(labs.map((l) => l.slug));
  let links = 0;
  let tasks = 0;

  for (const lab of labs) {
    if (!lab.article || !idx.byId.has(lab.article)) err(lab.dir, `materi "${lab.article ?? "(kosong)"}" tidak ditemukan`);
    for (const name of LAB_DOCS) {
      for (const m of readLabDoc(lab, name).matchAll(/\]\(([^)\s]+)\)/g)) {
        const url = m[1] ?? "";
        if (!url || /^(https?:|#)/.test(url)) continue;
        links++;
        if (url.startsWith("/")) {
          if (!isSitePageLink(url)) err(`${lab.dir}/${name}`, `tautan halaman tidak dikenal: ${url}`);
        } else if (!resolveDocLink(idx.byRelLower, lab.dir, url) && !fs.existsSync(path.join(idx.root, lab.dir, url.split("#")[0]!))) {
          err(`${lab.dir}/${name}`, `tautan rusak: ${url}`);
        }
      }
    }
    for (const set of DATA_SETS) {
      const files: Files = Object.fromEntries(
        lab.files.filter((f) => /\.(csv|jsonl)$/.test(f.name)).map((f) => [f.name, parseFile(f.name, fs.readFileSync(path.join(idx.root, lab.dir, "data", set, f.name), "utf8"))]),
      );
      for (const t of lab.tasks) {
        try {
          if (compute(t.calc, files) === null) err(lab.dir, `kunci ${t.id} set ${set} kosong`);
        } catch (e) {
          err(lab.dir, `kunci ${t.id} set ${set} gagal dihitung: ${(e as Error).message}`);
        }
      }
    }
    tasks += lab.tasks.length;
  }

  for (const m of MODULE_IDS) {
    const docs = idx.docs.filter((d) => d.track === "blue" && d.frontmatter.moduleId === m);
    if (docs.length !== 1) err(`modul ${m}`, `harus memiliki tepat satu materi, ditemukan ${docs.length}`);
    if (!labs.some((l) => l.kind === "lab" && l.module === m)) err(`modul ${m}`, "belum memiliki lab");
  }

  for (const d of idx.docs.filter((x) => x.track === "blue"))
    for (const [, slug] of d.body.matchAll(/\(\/blue-team\/lab\/([a-z0-9-]+)/g)) if (!slugs.has(slug!)) err(d.id, `lab "${slug}" tidak ada`);

  return { issues, counts: { labs: labs.length, tasks, templates: getTemplates().length, links } };
}
