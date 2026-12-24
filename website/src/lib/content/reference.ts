import type { Root, RootContent, PhrasingContent, Heading } from "mdast";
import { toString } from "mdast-util-to-string";
import { z } from "zod";
import type { ContentIssue, DocRecord } from "@/types/content";
import {
  HEADER_KINDS,
  RELEVANCE_LEVELS,
  type GlossaryTerm,
  type HeaderEntry,
  type LabeledField,
  type MessageExample,
  type MethodEntry,
  type RegistryEntry,
  type StatusEntry,
} from "@/lib/reference-shared";

export type { GlossaryTerm, HeaderEntry, LabeledField, MessageExample, MethodEntry, RegistryEntry, StatusEntry } from "@/lib/reference-shared";
import { parseMarkdown } from "./analyze";
import { getHeadingId } from "./remark-plugins";
import { getContentIndex, resolveDocLink } from "./index";
import { isSitePageLink } from "@/config/site";

/**
 * Data untuk alat interaktif HTTP Reference, diturunkan dari Markdown:
 *  - status code  → frontmatter `status` di http-reference/status-codes/*.md
 *  - header       → frontmatter `header` di http-reference/**.md
 *  - glosarium    → H2 per istilah di http-reference/glossary/INDEX.md
 *  - method       → H2 per method di http-reference/http-methods/INDEX.md
 *  - contoh pesan → H2 + blok ```http di http-reference/http-messages/galeri-contoh-pesan-http.md
 * Paragraf berlabel tebal (mis. **Definisi:** …) menjadi field terstruktur.
 */

export const GLOSSARY_DOC = "http-reference/glossary/INDEX.md";
export const METHODS_DOC = "http-reference/http-methods/INDEX.md";
export const MESSAGES_DOC = "http-reference/http-messages/galeri-contoh-pesan-http.md";

const specRef = z.object({ label: z.string().min(1), url: z.string().url() });

const statusFrontmatter = z.object({
  status: z.number().int().min(100).max(599),
  name: z.string().min(1),
  description: z.string().min(20),
  analogy: z.string().min(10),
  client: z.string().min(10),
  compare: z.array(z.object({ code: z.number().int().min(100).max(599), note: z.string().min(10) })).default([]),
  spec: z.array(specRef).min(1),
});

const relevance = z.enum(RELEVANCE_LEVELS);
const headerFrontmatter = z.object({
  header: z.string().min(1),
  description: z.string().min(20),
  kinds: z.array(z.enum(HEADER_KINDS)).min(1),
  example: z.string().min(1),
  relevance: z.object({ web: relevance, android: relevance, webview: relevance }),
  lifecycle: z.enum(["standard", "legacy", "deprecated", "experimental"]).default("standard"),
  spec: z.array(specRef).min(1),
});

export interface ReferenceData {
  statuses: StatusEntry[];
  registry: RegistryEntry[];
  headers: HeaderEntry[];
  glossary: GlossaryTerm[];
  methods: MethodEntry[];
  messages: MessageExample[];
  issues: ContentIssue[];
}

// ---------------------------------------------------------------------------
// Helper: teks inline mdast → string dengan `code` dan **tebal** dipertahankan
// (dirender aman oleh komponen RichText/InlineText).
// ---------------------------------------------------------------------------
function inlineToText(nodes: PhrasingContent[]): string {
  return nodes
    .map((n) => {
      switch (n.type) {
        case "text":
          return n.value;
        case "inlineCode":
          return "`" + n.value + "`";
        case "strong":
          return "**" + inlineToText(n.children) + "**";
        case "emphasis":
        case "delete":
        case "link":
          return inlineToText(n.children as PhrasingContent[]);
        case "break":
          return " ";
        default:
          return toString(n);
      }
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

function blockToText(node: RootContent): string {
  if (node.type === "paragraph") return inlineToText(node.children);
  if (node.type === "list") return node.children.map((li) => "- " + li.children.map((c) => blockToText(c as RootContent)).join(" ")).join("\n");
  if (node.type === "blockquote") return node.children.map((c) => blockToText(c as RootContent)).join("\n\n");
  if (node.type === "code") return "`" + node.value.split("\n")[0] + "`";
  return toString(node);
}

/** Paragraf yang diawali **Label:** → { label, text }. */
function labeledField(node: RootContent): LabeledField | null {
  if (node.type !== "paragraph") return null;
  const [head, ...rest] = node.children;
  if (!head || head.type !== "strong") return null;
  let label = toString(head).trim();
  let restText = inlineToText(rest);
  if (label.endsWith(":")) label = label.slice(0, -1).trim();
  else if (restText.startsWith(":")) restText = restText.slice(1).trim();
  else return null;
  if (!label || label.length > 40 || !restText) return null;
  return { label, text: restText };
}

interface H2Section {
  heading: string;
  anchor: string;
  nodes: RootContent[];
}

function splitByH2(tree: Root): H2Section[] {
  const out: H2Section[] = [];
  let cur: H2Section | null = null;
  for (const node of tree.children) {
    if (node.type === "heading" && node.depth <= 2) {
      if (node.depth === 2) {
        cur = { heading: toString(node).trim(), anchor: getHeadingId(node as Heading) ?? "", nodes: [] };
        out.push(cur);
      } else cur = null;
      continue;
    }
    cur?.nodes.push(node);
  }
  return out;
}

/** Semua tautan (label + url mentah) di dalam konten inline. */
function collectLinks(nodes: PhrasingContent[], out: { label: string; url: string }[] = []) {
  for (const n of nodes) {
    if (n.type === "link") out.push({ label: toString(n).trim(), url: n.url });
    else if ("children" in n) collectLinks(n.children as PhrasingContent[], out);
  }
  return out;
}

function firstHttpBlock(doc: DocRecord): string | undefined {
  const m = doc.body.match(/^```http[^\n]*\n([\s\S]*?)^```\s*$/m);
  return m?.[1]?.replace(/\n$/, "");
}

let cache: { key: string; data: ReferenceData } | null = null;

export function getReferenceData(): ReferenceData {
  const idx = getContentIndex();
  if (cache && cache.key === idx.generatedAt) return cache.data;
  const issues: ContentIssue[] = [];

  // ----- Status codes -----
  const statuses: StatusEntry[] = [];
  for (const doc of idx.docs) {
    if (doc.track !== "http" || doc.frontmatter.status === undefined) continue;
    const parsed = statusFrontmatter.safeParse(doc.frontmatter);
    if (!parsed.success) {
      const i = parsed.error.issues[0];
      issues.push({ level: "error", docId: doc.relPath, message: `Frontmatter status code tidak valid (${i?.path.join(".")}): ${i?.message}` });
      continue;
    }
    const fm = parsed.data;
    statuses.push({
      code: fm.status,
      name: fm.name,
      cls: `${String(fm.status)[0]}xx`,
      description: fm.description,
      analogy: fm.analogy,
      client: fm.client,
      compare: fm.compare.map((c) => ({ ...c })),
      spec: fm.spec,
      example: firstHttpBlock(doc),
      href: doc.href,
      docId: doc.id,
    });
  }
  statuses.sort((a, b) => a.code - b.code);
  const statusHref = new Map(statuses.map((s) => [s.code, s.href]));
  for (const s of statuses) for (const c of s.compare) c.href = statusHref.get(c.code);
  const seenCodes = new Set<number>();
  for (const s of statuses) {
    if (seenCodes.has(s.code)) issues.push({ level: "error", docId: s.docId, message: `Status code ${s.code} didefinisikan lebih dari sekali` });
    seenCodes.add(s.code);
    if (!s.example) issues.push({ level: "warning", docId: s.docId, message: "Dokumen status code belum memiliki contoh ```http" });
  }

  // ----- Registry status code (tabel "Kode" di dokumen ikhtisar kelas, frontmatter statusClass) -----
  const registry: RegistryEntry[] = [];
  for (const doc of idx.docs) {
    if (doc.track !== "http" || typeof doc.frontmatter.statusClass !== "string") continue;
    const tree = parseMarkdown(doc.body);
    for (const node of tree.children) {
      if (node.type !== "table") continue;
      const [head, ...rows] = node.children;
      if (!head || !/^kode$/i.test(toString(head.children[0] ?? { type: "text", value: "" }).trim())) continue;
      for (const row of rows) {
        const cells = row.children.map((c) => inlineToText(c.children));
        const code = Number(cells[0]?.replace(/[^\d]/g, ""));
        if (!Number.isInteger(code) || code < 100 || code > 599) continue;
        if (registry.some((r) => r.code === code)) continue;
        const focused = statusHref.get(code);
        registry.push({
          code,
          name: (cells[1] ?? "").replace(/\*\*/g, ""),
          cls: `${String(code)[0]}xx`,
          spec: (cells[2] ?? "").replace(/`/g, ""),
          summary: cells[3] ?? "",
          focused: !!focused,
          href: focused ?? doc.href,
        });
      }
    }
  }
  registry.sort((a, b) => a.code - b.code);
  for (const s of statuses) {
    if (!registry.some((r) => r.code === s.code)) issues.push({ level: "warning", docId: s.docId, message: `Status ${s.code} belum tercantum di tabel registry kelasnya` });
  }

  // ----- Headers -----
  const headers: HeaderEntry[] = [];
  for (const doc of idx.docs) {
    if (doc.track !== "http" || doc.frontmatter.header === undefined) continue;
    const parsed = headerFrontmatter.safeParse(doc.frontmatter);
    if (!parsed.success) {
      const i = parsed.error.issues[0];
      issues.push({ level: "error", docId: doc.relPath, message: `Frontmatter header tidak valid (${i?.path.join(".")}): ${i?.message}` });
      continue;
    }
    const fm = parsed.data;
    headers.push({
      name: fm.header,
      description: fm.description,
      kinds: fm.kinds,
      example: fm.example,
      relevance: fm.relevance,
      lifecycle: fm.lifecycle,
      spec: fm.spec,
      href: doc.href,
      docId: doc.id,
    });
  }
  headers.sort((a, b) => a.name.localeCompare(b.name));
  const seenHeaders = new Set<string>();
  for (const h of headers) {
    const k = h.name.toLowerCase();
    if (seenHeaders.has(k)) issues.push({ level: "error", docId: h.docId, message: `Header ${h.name} didefinisikan lebih dari sekali` });
    seenHeaders.add(k);
  }

  // ----- Glosarium -----
  const glossary = parseGlossary(idx, GLOSSARY_DOC);

  // ----- Methods -----
  const methods: MethodEntry[] = [];
  const methodsDoc = idx.byId.get(METHODS_DOC);
  if (methodsDoc) {
    for (const sec of splitByH2(parseMarkdown(methodsDoc.body))) {
      const m = sec.heading.match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE)\b/);
      if (!m) continue;
      const fields = sec.nodes.map(labeledField).filter((f): f is LabeledField => !!f);
      const def = fields.find((f) => /^definisi$/i.test(f.label));
      methods.push({ method: m[1]!, anchor: sec.anchor, summary: def?.text ?? "", fields, href: `${methodsDoc.href}#${sec.anchor}` });
    }
  }

  // ----- Contoh pesan HTTP (sumber Explorer) -----
  const messages: MessageExample[] = [];
  const messagesDoc = idx.byId.get(MESSAGES_DOC);
  if (messagesDoc) {
    for (const sec of splitByH2(parseMarkdown(messagesDoc.body))) {
      const code = sec.nodes.find((n) => n.type === "code" && (n.lang ?? "").toLowerCase() === "http");
      if (!code || code.type !== "code") continue;
      const context = sec.nodes.find((n) => n.type === "paragraph" && !labeledField(n));
      const message = code.value.replace(/\r\n/g, "\n");
      messages.push({
        id: sec.anchor,
        title: sec.heading,
        context: context ? blockToText(context) : "",
        kind: /^HTTP\/\d/.test(message.trimStart()) ? "response" : "request",
        message,
        href: `${messagesDoc.href}#${sec.anchor}`,
      });
    }
  }

  const data = { statuses, registry, headers, glossary, methods, messages, issues };
  cache = { key: idx.generatedAt, data };
  return data;
}

/** Field ringkas untuk kartu referensi di halaman artikel. */
export function getStatusEntryForDoc(docId: string): StatusEntry | undefined {
  return getReferenceData().statuses.find((s) => s.docId === docId);
}

export function getHeaderEntryForDoc(docId: string): HeaderEntry | undefined {
  return getReferenceData().headers.find((h) => h.docId === docId);
}

/** Glosarium dari satu dokumen (H2 per istilah). Dipakai glosarium HTTP dan kamus Blue Team. */
function parseGlossary(idx: ReturnType<typeof getContentIndex>, docId: string): GlossaryTerm[] {
  const glossary: GlossaryTerm[] = [];
  const glossaryDoc = idx.byId.get(docId);
  if (glossaryDoc) {
    const glossaryDir = glossaryDoc.relPath.includes("/") ? glossaryDoc.relPath.slice(0, glossaryDoc.relPath.lastIndexOf("/")) : "";
    for (const sec of splitByH2(parseMarkdown(glossaryDoc.body))) {
      const fields: LabeledField[] = [];
      const links: GlossaryTerm["links"] = [];
      for (const n of sec.nodes) {
        const f = labeledField(n);
        if (!f) continue;
        // **Materi lengkap:** → tautan yang dapat diklik di glosarium interaktif.
        // Tautan yang tidak dapat diselesaikan sudah dilaporkan sebagai broken link oleh analyzer.
        if (/^materi lengkap$/i.test(f.label) && n.type === "paragraph") {
          for (const l of collectLinks(n.children)) {
            if (isSitePageLink(l.url)) {
              links.push({ label: l.label, href: l.url });
              continue;
            }
            const hit = resolveDocLink(idx.byRelLower, glossaryDir, l.url);
            if (hit) links.push({ label: l.label, href: hit.doc.href + (hit.anchor ? `#${hit.anchor}` : "") });
          }
          continue;
        }
        fields.push(f);
      }
      const def = fields.find((f) => /^definisi$/i.test(f.label));
      if (!def) continue; // H2 tanpa **Definisi:** bukan entri istilah (mis. bagian pengantar)
      const alias = fields.find((f) => /^(alias|sinonim|dikenal juga)/i.test(f.label));
      glossary.push({
        id: sec.anchor,
        term: sec.heading,
        aliases: alias ? alias.text.split(/[,;]/).map((s) => s.replace(/`/g, "").trim()).filter(Boolean) : [],
        summary: def.text,
        fields: fields.filter((f) => f !== alias),
        links,
        href: `${glossaryDoc.href}#${sec.anchor}`,
      });
    }
    glossary.sort((a, b) => a.term.localeCompare(b.term, "id"));
  }
  return glossary;
}

export function getGlossary(docId: string): GlossaryTerm[] {
  return parseGlossary(getContentIndex(), docId);
}
