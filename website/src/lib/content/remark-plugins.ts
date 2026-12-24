/**
 * Plugin remark (tahap mdast) yang dipakai BERSAMA oleh analisis konten
 * (TOC, indeks pencarian) dan renderer, supaya id heading selalu identik.
 */
import type { Root, Heading, Blockquote, Paragraph, Code, Link, Image, InlineCode, PhrasingContent, Text } from "mdast";
import { toString } from "mdast-util-to-string";
import { visit, SKIP } from "unist-util-visit";
import { calloutLabelMap, isSitePageLink } from "@/config/site";
import type { CalloutType } from "@/types/content";
import { createHeadingSlugger } from "./slug";

type HData = { hName?: string; hProperties?: Record<string, unknown>; hChildren?: unknown[] };

function setData(node: { data?: unknown }, data: HData) {
  const existing = (node.data ?? {}) as HData;
  node.data = { ...existing, ...data, hProperties: { ...(existing.hProperties ?? {}), ...(data.hProperties ?? {}) } };
}

/** Beri id ke seluruh heading (urutan dokumen, dedup ala GitHub). */
export function assignHeadingIds(tree: Root): void {
  const slug = createHeadingSlugger();
  visit(tree, "heading", (node: Heading) => {
    const id = slug(toString(node));
    setData(node, { hProperties: { id } });
  });
}

export function getHeadingId(node: Heading): string | undefined {
  const id = (node.data as HData | undefined)?.hProperties?.id;
  return typeof id === "string" ? id : undefined;
}

/** Hapus H1 pertama bila ia node pertama — judul ditampilkan di header halaman. */
export function stripLeadingTitle(tree: Root): void {
  const first = tree.children[0];
  if (first && first.type === "heading" && first.depth === 1) tree.children.shift();
}

const GFM_ALERT = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i;

function matchCalloutLabel(label: string): CalloutType | undefined {
  const normalized = label.trim().toLowerCase().replace(/[:.]+$/, "");
  if (calloutLabelMap[normalized]) return calloutLabelMap[normalized];
  // cocokkan kata pertama, mis. "Catatan penting" → "catatan"
  const keys = Object.keys(calloutLabelMap).sort((a, b) => b.length - a.length);
  const key = keys.find((k) => normalized === k || normalized.startsWith(k + " "));
  return key ? calloutLabelMap[key] : undefined;
}

/**
 * Tandai blockquote sebagai callout HANYA bila sumbernya memakai penanda:
 * GFM alert ([!NOTE]) atau label tebal di awal paragraf pertama.
 */
export function markCallouts(tree: Root): void {
  visit(tree, "blockquote", (node: Blockquote) => {
    if ((node.data as HData | undefined)?.hName === "details") return;
    const first = node.children[0];
    if (!first || first.type !== "paragraph") return;
    const para = first as Paragraph;
    const head = para.children[0];
    if (!head) return;

    if (head.type === "text" && GFM_ALERT.test(head.value)) {
      const kind = head.value.match(GFM_ALERT)![1]!.toLowerCase() as CalloutType;
      head.value = head.value.replace(GFM_ALERT, "");
      if (!head.value) para.children.shift();
      // buang line break setelah penanda
      const next = para.children[0];
      if (next && next.type === "break") para.children.shift();
      if (para.children.length === 0) node.children.shift();
      setData(node, { hProperties: { dataCallout: kind } });
      return;
    }

    if (head.type === "strong") {
      const label = toString(head);
      const kind = matchCalloutLabel(label);
      if (kind) {
        setData(node, { hProperties: { dataCallout: kind, dataCalloutLabel: label.replace(/[:.]+$/, "") } });
        return;
      }
    }

    // Paragraf berlabel di tengah blockquote biasa → callout tingkat paragraf
    for (const child of node.children.slice(1)) {
      if (child.type !== "paragraph") continue;
      const lead = child.children[0];
      if (lead?.type !== "strong") continue;
      const label = toString(lead);
      const kind = matchCalloutLabel(label);
      if (kind) setData(child, { hProperties: { dataCallout: kind, dataCalloutLabel: label.replace(/[:.]+$/, "") } });
    }
  });
}

const SAFE_PROTOCOL = /^(https?:|mailto:)/i;

export interface LinkResolver {
  /** Resolve href relatif → { href situs, docId } atau null bila tidak ada. */
  resolveDoc(href: string): { href: string; docId: string } | null;
  /** Resolve referensi nama file dalam inline code (mis. `A10-ssrf.md`). */
  resolveCodeReference?(value: string): { href: string; docId: string } | null;
  resolveAsset(src: string): string | null;
}

function splitHash(href: string): [string, string] {
  const i = href.indexOf("#");
  return i === -1 ? [href, ""] : [href.slice(0, i), href.slice(i)];
}

/**
 * Tulis ulang tautan & gambar:
 *  - tautan relatif ke .md → URL dokumen di situs (+anchor)
 *  - tautan eksternal hanya http/https/mailto; protokol lain dibuang
 *  - tautan relatif yang tidak ditemukan ditandai rusak
 */
export function rewriteLinks(tree: Root, resolver: LinkResolver): void {
  visit(tree, (node, index, parent) => {
    if (node.type === "link") {
      const link = node as Link;
      const url = link.url.trim();
      if (url.startsWith("#")) return;
      if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//")) {
        if (!SAFE_PROTOCOL.test(url)) {
          link.url = "";
          setData(link, { hProperties: { dataUnsafeLink: "true" } });
        } else {
          setData(link, { hProperties: { dataExternal: "true" } });
        }
        return;
      }
      if (isSitePageLink(url)) {
        setData(link, { hProperties: { dataSiteLink: "true" } });
        return;
      }
      const resolved = resolver.resolveDoc(url);
      if (resolved) {
        link.url = resolved.href;
        setData(link, { hProperties: { dataDocId: resolved.docId } });
      } else {
        setData(link, { hProperties: { dataBrokenLink: url } });
        link.url = "";
      }
      return;
    }
    if (node.type === "image") {
      const img = node as Image;
      const src = img.url.trim();
      if (/^https?:/i.test(src)) return;
      if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith("//")) {
        img.url = "";
        return;
      }
      img.url = resolver.resolveAsset(src) ?? "";
      return;
    }
    if (node.type === "inlineCode" && resolver.resolveCodeReference && parent && index !== undefined && parent.type !== "link") {
      const code = node as InlineCode;
      if (!/\.md(#[\w-]+)?$/i.test(code.value)) return;
      const resolved = resolver.resolveCodeReference(code.value);
      if (!resolved) return;
      const link: Link = {
        type: "link",
        url: resolved.href,
        children: [code],
        data: { hProperties: { dataDocId: resolved.docId, dataCodeRef: "true" } } as Link["data"],
      };
      (parent.children as PhrasingContent[])[index] = link;
      return SKIP;
    }
    return undefined;
  });
}

const DETAILS_OPEN = /^<details>\s*<summary>([^<>]{1,200})<\/summary>\s*$/i;
const DETAILS_CLOSE = /^<\/details>\s*$/i;

/**
 * Blok lipat untuk pembahasan yang sengaja disembunyikan:
 *
 *   <details><summary>Judul</summary>
 *
 *   …Markdown biasa…
 *
 *   </details>
 *
 * Hanya pola persis di atas (tanpa atribut) yang dikenali; HTML mentah lain tetap
 * dibuang. Sintaksnya sama dengan yang didukung VS Code dan GitHub, sehingga file
 * Markdown tetap terbaca normal di luar website. Blok tidak boleh bersarang.
 */
export function markDetails(tree: Root): void {
  const out: Root["children"] = [];
  for (let i = 0; i < tree.children.length; i++) {
    const node = tree.children[i]!;
    const open = node.type === "html" ? node.value.trim().match(DETAILS_OPEN) : null;
    if (!open) {
      out.push(node);
      continue;
    }
    const end = tree.children.findIndex((n, j) => j > i && n.type === "html" && DETAILS_CLOSE.test(n.value.trim()));
    if (end === -1) {
      out.push(node);
      continue;
    }
    const summary: Paragraph = { type: "paragraph", children: [{ type: "text", value: open[1]!.trim() }] };
    setData(summary, { hName: "summary" });
    const box: Blockquote = { type: "blockquote", children: [summary, ...(tree.children.slice(i + 1, end) as Blockquote["children"])] };
    setData(box, { hName: "details" });
    out.push(box as Root["children"][number]);
    i = end;
  }
  tree.children = out;
}

/** Ubah blok ```quiz (YAML) menjadi elemen khusus yang dirender sebagai kuis interaktif. */
export function markQuiz(tree: Root): void {
  visit(tree, "code", (node: Code) => {
    if ((node.lang ?? "").toLowerCase() !== "quiz") return;
    setData(node, {
      hName: "div",
      hProperties: { dataQuiz: "true" },
      hChildren: [{ type: "text", value: node.value } satisfies Text as unknown],
    });
  });
}

/** Ubah blok ```mermaid menjadi elemen khusus yang dirender di client. */
export function markMermaid(tree: Root): void {
  visit(tree, "code", (node: Code) => {
    if ((node.lang ?? "").toLowerCase() !== "mermaid") return;
    setData(node, {
      hName: "div",
      hProperties: { dataMermaid: "true" },
      hChildren: [{ type: "text", value: node.value } satisfies Text as unknown],
    });
  });
}

export { splitHash };
