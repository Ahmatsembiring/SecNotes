import type { Root, RootContent, Heading, Link } from "mdast";
import { toString } from "mdast-util-to-string";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { learningSections, siteConfig } from "@/config/site";
import type { DocStats, TocItem } from "@/types/content";
import { assignHeadingIds, getHeadingId } from "./remark-plugins";

const parser = unified().use(remarkParse).use(remarkGfm);

export function parseMarkdown(body: string): Root {
  const tree = parser.parse(body) as Root;
  // remark-gfm mendaftarkan ekstensi micromark; parse() sudah menerapkannya.
  assignHeadingIds(tree);
  return tree;
}

export interface SectionText {
  heading: string;
  anchor: string;
  level: number;
  text: string;
}

export interface Analysis {
  title?: string;
  description: string;
  toc: TocItem[];
  stats: DocStats;
  sections: string[];
  parts: string[];
  rawLinks: string[];
  searchSections: SectionText[];
  /** ID soal dari blok ```quiz (baris `id:`), urut sesuai dokumen. */
  quizIds: string[];
}

const QUIZ_ID = /^id:\s*["']?([\w.-]+)["']?\s*$/m;

const collapse = (s: string) => s.replace(/\s+/g, " ").trim();

/** Container blok yang anak-anaknya dipisah spasi (sel tabel, item list, dst). */
const BLOCK_JOIN = new Set(["root", "blockquote", "list", "listItem", "table", "tableRow", "footnoteDefinition"]);

/** Teks polos dengan pemisah spasi antar blok — untuk indeks pencarian & hitung kata. */
export function plainText(node: unknown): string {
  const n = node as { type: string; value?: string; children?: unknown[] };
  if (n.type === "html") return ""; // HTML mentah (mis. <details>) tidak dirender & tidak diindeks
  if (typeof n.value === "string") return n.value;
  if (!n.children) return "";
  return n.children.map(plainText).join(BLOCK_JOIN.has(n.type) ? " " : "");
}

function countWords(s: string): number {
  const m = s.match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu);
  return m ? m.length : 0;
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : max).trimEnd() + "…";
}

export function analyzeMarkdown(body: string): Analysis {
  const tree = parseMarkdown(body);
  const lines = body.split(/\r?\n/).length;

  let title: string | undefined;
  const first = tree.children[0];
  if (first && first.type === "heading" && first.depth === 1) title = collapse(toString(first));

  // ----- TOC: H1 sekunder (bagian) + H2–H4 -----
  const toc: TocItem[] = [];
  const parts: string[] = [];
  let headings = 0;
  visit(tree, "heading", (node: Heading) => {
    headings++;
    if (node === first) return;
    const id = getHeadingId(node);
    if (!id) return;
    const text = collapse(toString(node));
    if (node.depth === 1) parts.push(text);
    if (node.depth <= 4) toc.push({ id, text, level: node.depth });
  });

  // ----- Statistik -----
  let tables = 0;
  let codeBlocks = 0;
  let diagrams = 0;
  let images = 0;
  let codeWords = 0;
  let quizzes = 0;
  const quizIds: string[] = [];
  visit(tree, (node) => {
    if (node.type === "table") tables++;
    else if (node.type === "image") images++;
    else if (node.type === "code") {
      const lang = (node as { lang?: string | null }).lang?.toLowerCase();
      if (lang === "mermaid") diagrams++;
      else if (lang === "quiz") {
        quizzes++;
        const value = (node as { value: string }).value;
        const id = value.match(QUIZ_ID)?.[1];
        if (id) quizIds.push(id);
        codeWords += countWords(value);
      } else {
        codeBlocks++;
        codeWords += countWords((node as { value: string }).value);
      }
    }
  });
  const proseWords = countWords(
    tree.children
      .filter((n) => n.type !== "code")
      .map((n) => plainText(n))
      .join(" "),
  );
  // Kode dibaca lebih cepat (dipindai), dihitung setengah bobot.
  const readingMinutes = Math.max(1, Math.ceil((proseWords + codeWords * 0.5) / siteConfig.wordsPerMinute));

  // ----- Deskripsi: paragraf pertama setelah judul -----
  let description = "";
  for (const node of tree.children) {
    if (node === first) continue;
    if (node.type === "heading") break;
    if (node.type === "paragraph" || node.type === "blockquote") {
      const para = node.type === "blockquote" ? node.children.find((c) => c.type === "paragraph") : node;
      if (para) {
        description = truncate(collapse(toString(para)), 240);
        break;
      }
    }
  }

  // ----- Bagian pembelajaran yang terdeteksi dari heading -----
  const headingTexts = toc.map((t) => t.text);
  const sections = learningSections
    .filter((s) => headingTexts.some((h) => s.patterns.some((p) => p.test(h))))
    .map((s) => s.id);

  // ----- Tautan mentah (untuk resolusi & deteksi tautan rusak) -----
  const rawLinks: string[] = [];
  visit(tree, "link", (node: Link) => {
    rawLinks.push(node.url);
  });

  // ----- Potongan per heading untuk indeks pencarian -----
  const searchSections: SectionText[] = [];
  let current: SectionText = { heading: title ?? "", anchor: "", level: 1, text: "" };
  const buf: string[] = [];
  const flush = () => {
    current.text = collapse(buf.join(" "));
    if (current.text || current.anchor) searchSections.push(current);
    buf.length = 0;
  };
  let insideDetails = false;
  /** Kunci kuis dan isi blok <details> tidak boleh bocor lewat cuplikan pencarian. */
  const isAnswerNode = (node: RootContent): boolean => {
    if (node.type === "code" && node.lang?.toLowerCase() === "quiz") return true;
    if (node.type === "html") {
      if (/^<details>/i.test(node.value.trim())) insideDetails = true;
      else if (/^<\/details>/i.test(node.value.trim())) insideDetails = false;
      return true;
    }
    return insideDetails;
  };
  for (const node of tree.children as RootContent[]) {
    if (node.type === "heading") {
      if (node === first) continue;
      flush();
      current = { heading: collapse(toString(node)), anchor: getHeadingId(node) ?? "", level: node.depth, text: "" };
    } else {
      buf.push(isAnswerNode(node) ? "" : plainText(node));
    }
  }
  flush();

  return {
    title,
    description,
    toc,
    stats: { words: proseWords + codeWords, readingMinutes, headings, tables, codeBlocks, diagrams, images, lines, quizzes },
    sections,
    parts,
    rawLinks,
    searchSections,
    quizIds,
  };
}
