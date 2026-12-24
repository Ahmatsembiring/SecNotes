import fs from "node:fs";
import path from "node:path";
import { getContentIndex } from "@/lib/content";
import type { DocRecord } from "@/types/content";
import type { Dataset } from "./sim/scenario";
import type { ShellId } from "./sim/core";

/** Data jalur OS Security. Semua diambil dari Markdown; tidak ada salinan kedua yang harus dijaga. */
export const OS_ROOT = "operating-system-security";
export const OS_GLOSSARY_DOC = `${OS_ROOT}/references/glosarium.md`;
export const OS_INTERVIEW_DOC = `${OS_ROOT}/references/wawancara.md`;

export type OsKey = "linux" | "cmd" | "powershell";
export const OS_LABEL: Record<OsKey, string> = { linux: "Linux", cmd: "Command Prompt", powershell: "PowerShell" };
export const SHELL_TO_OS: Record<ShellId, OsKey> = { bash: "linux", cmd: "cmd", powershell: "powershell" };

const str = (v: unknown): string => (typeof v === "string" || typeof v === "number" ? String(v) : "");
const osDocs = () => getContentIndex().docs.filter((d) => d.track === "os");
const under = (p: string) => osDocs().filter((d) => d.relPath.startsWith(`${OS_ROOT}/${p}/`));

export interface CommandEntry {
  id: string;
  href: string;
  name: string;
  os: OsKey;
  category: string;
  description: string;
  synopsis: string;
  params: string[];
  privilege: string;
  verified: "tested" | "docs";
}

export function getCommands(): CommandEntry[] {
  return under("command-reference")
    .filter((d) => d.frontmatter.command)
    .map((d) => {
      const f = d.frontmatter;
      return {
        id: d.id,
        href: d.href,
        name: str(f.command),
        os: str(f.os) as OsKey,
        category: str(f.category),
        description: d.description,
        synopsis: str(f.synopsis),
        params: Array.isArray(f.params) ? f.params.map(str) : [],
        privilege: str(f.privilege),
        verified: f.verified === "tested" ? ("tested" as const) : ("docs" as const),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.os.localeCompare(b.os));
}

export interface Cell {
  text: string;
  href?: string;
}
export interface TableGroup {
  title: string;
  rows: Cell[][];
}

/** Baca tabel Markdown per H2. Sel berisi satu tautan menjadi `{ text, href }`. */
export function readTables(rel: string): TableGroup[] {
  const idx = getContentIndex();
  const doc = idx.byId.get(`${OS_ROOT}/${rel}`);
  if (!doc) return [];
  const dir = path.posix.dirname(doc.relPath);
  const cell = (raw: string): Cell => {
    const s = raw.trim().replace(/\\\|/g, "|");
    const m = s.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return { text: s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") };
    const target = idx.byId.get(path.posix.normalize(path.posix.join(dir, m[2]!)));
    return { text: m[1]!, href: target?.href };
  };
  const out: TableGroup[] = [];
  let cur: TableGroup | null = null;
  let header = false;
  for (const line of doc.body.split(/\r?\n/)) {
    const h = line.match(/^## (.+)$/);
    if (h) {
      cur = { title: h[1]!, rows: [] };
      out.push(cur);
      header = false;
    } else if (cur && line.startsWith("|")) {
      if (!header) header = true;
      else if (!/^\|[\s:|-]+\|$/.test(line)) cur.rows.push(line.slice(1, -1).split(/(?<!\\)\|/).map(cell));
    }
  }
  return out.filter((g) => g.rows.length);
}

export const getComparison = () => readTables("command-comparison/INDEX.md");
export const getTroubleshooting = () => readTables("references/troubleshooting.md");
export const getCheatSheets = () => (Object.keys(OS_LABEL) as OsKey[]).map((os) => ({ os, title: OS_LABEL[os], href: getContentIndex().byId.get(`${OS_ROOT}/cheat-sheets/${os}.md`)?.href, groups: readTables(`cheat-sheets/${os}.md`) }));

export interface LabEntry {
  id: string;
  href: string;
  labId: string;
  title: string;
  os: string;
  level: string;
  minutes: number;
  verified: "tested" | "docs";
  module: string;
}
export function getOsLabs(): LabEntry[] {
  return under("laboratories")
    .filter((d) => d.frontmatter.labId)
    .map((d) => ({ id: d.id, href: d.href, labId: str(d.frontmatter.labId), title: d.title.replace(/^LAB-\d+ — /, ""), os: str(d.frontmatter.labOs), level: str(d.frontmatter.labLevel), minutes: Number(d.frontmatter.minutes), verified: d.frontmatter.verified === "tested" ? ("tested" as const) : ("docs" as const), module: str(d.frontmatter.moduleRef) }))
    .sort((a, b) => a.labId.localeCompare(b.labId));
}

export interface CaseEntry {
  id: string;
  href: string;
  title: string;
  description: string;
  os: string;
  role: string;
  level: string;
}
export function getCases(): CaseEntry[] {
  return under("case-studies")
    .filter((d) => d.frontmatter.caseId)
    .map((d) => ({ id: d.id, href: d.href, title: d.title.replace(/^Kasus \d+ — /, ""), description: d.description, os: str(d.frontmatter.caseOs), role: str(d.frontmatter.caseRole), level: str(d.frontmatter.caseLevel) }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export interface PathModule {
  id: string;
  href: string;
  code: string;
  title: string;
  description: string;
  docIds: string[];
  articles: { id: string; href: string; title: string }[];
  lab?: { href: string; labId: string; minutes: number };
  quiz?: { href: string; id: string; quizIds: string[] };
}
export interface OsPath {
  slug: string;
  title: string;
  description: string;
  modules: PathModule[];
}

const PATHS: { slug: string; title: string; description: string; dirs: string[] }[] = [
  { slug: "linux", title: "Jalur Linux", description: "Dari mengenal kernel sampai menulis skrip dan mengelola layanan sendiri.", dirs: ["fundamentals", "filesystem", "essential-commands", "text-processing", "permissions", "processes", "package-management", "service-management", "networking", "storage", "bash-scripting"].map((x) => `linux/${x}`) },
  { slug: "linux-server", title: "Jalur Linux Server", description: "Mengoperasikan SSH, web server, database, firewall, dan mencari sumber gangguan.", dirs: ["fundamentals", "ssh", "web-server", "database", "firewall", "monitoring", "troubleshooting"].map((x) => `linux-server/${x}`) },
  { slug: "windows", title: "Jalur Windows", description: "Arsitektur Windows, Command Prompt, PowerShell, permission, proses, dan Event Log.", dirs: ["fundamentals", "cmd", "powershell", "permissions", "processes", "event-logs"].map((x) => `windows/${x}`) },
  { slug: "windows-server", title: "Jalur Windows Server", description: "Role server, Group Policy, dan Active Directory dari sisi administrasi dan pertahanan.", dirs: ["administration", "group-policy", "active-directory"].map((x) => `windows-server/${x}`) },
  { slug: "security", title: "Keamanan Sistem Operasi", description: "Batas keamanan, isolasi, pengerasan, integritas, dan respons insiden di kedua platform.", dirs: ["security"] },
];

export function getOsPaths(): OsPath[] {
  const idx = getContentIndex();
  const labs = getOsLabs();
  return PATHS.map(({ dirs, ...p }) => ({
    ...p,
    modules: dirs.flatMap((dir) => {
      const index = idx.byId.get(`${OS_ROOT}/${dir}/INDEX.md`);
      if (!index) return [];
      const code = str(index.frontmatter.moduleId);
      const n = code.match(/\d+/)?.[0] ?? "";
      // urutan artikel mengikuti daftar pada INDEX.md modul
      const arts = [...new Set(index.links.map((l) => l.targetId))].map((id) => (id ? idx.byId.get(id) : undefined)).filter((d): d is DocRecord => !!d && path.posix.dirname(d.relPath) === `${OS_ROOT}/${dir}` && d.id !== index.id);
      const lab = labs.find((l) => l.labId === `LAB-${n}`);
      const quiz = idx.byId.get(`${OS_ROOT}/assessments/uji-${n}.md`);
      return [{
        id: index.id,
        href: index.href,
        code,
        title: index.title.replace(/^\S+ · /, ""),
        description: index.description,
        docIds: [index.id, ...arts.map((a) => a.id)],
        articles: arts.map((a) => ({ id: a.id, href: a.href, title: a.title })),
        lab: lab && { href: lab.href, labId: lab.labId, minutes: lab.minutes },
        quiz: quiz && { href: quiz.href, id: quiz.id, quizIds: quiz.quizIds ?? [] },
      }];
    }),
  }));
}

export interface InterviewQuestion {
  topic: string;
  question: string;
  level: string;
  answer: string;
  link?: { text: string; href: string };
}
export function getInterview(): InterviewQuestion[] {
  const idx = getContentIndex();
  const doc = idx.byId.get(OS_INTERVIEW_DOC);
  if (!doc) return [];
  const out: InterviewQuestion[] = [];
  for (const part of doc.body.split(/^## /m).slice(1)) {
    const topic = part.split("\n")[0]!.trim();
    for (const q of part.split(/^### /m).slice(1)) {
      const answer = q.match(/<\/summary>\s*([\s\S]*?)\s*Pelajari:/)?.[1] ?? "";
      const l = q.match(/Pelajari: \[([^\]]+)\]\(([^)]+)\)/);
      const target = l && idx.byId.get(path.posix.normalize(path.posix.join(path.posix.dirname(doc.relPath), l[2]!)));
      out.push({ topic, question: q.split("\n")[0]!.trim(), level: q.match(/\*Tingkat: (\w+)\*/)?.[1] ?? "", answer, link: l && target ? { text: l[1]!, href: target.href } : undefined });
    }
  }
  return out;
}

/** Isi dataset latihan untuk filesystem virtual simulator (file teks sintetis di repo). */
export function getDataset(): Dataset {
  const root = path.join(getContentIndex().root, OS_ROOT, "laboratories", "dataset");
  const out: Dataset = {};
  const walk = (rel: string) => {
    for (const e of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const p = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && !/^(siapkan-latihan\.|\.gitattributes)/.test(e.name)) out[p] = fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n");
    }
  };
  walk("");
  return out;
}

export function getOsQuizDocs() {
  return osDocs()
    .filter((d) => (d.quizIds?.length ?? 0) > 0)
    .map((d) => ({ id: d.id, title: d.title, href: d.href, description: d.description, quizIds: d.quizIds ?? [], command: !!d.frontmatter.command }));
}
