import "server-only";
import path from "node:path";
import type { Root as HastRoot, Element, ElementContent } from "hast";
import type { Root as MdastRoot } from "mdast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSanitize, { defaultSchema, type Options as SanitizeSchema } from "rehype-sanitize";
import { toString as hastToString } from "hast-util-to-string";
import { visit } from "unist-util-visit";
import {
  bundledLanguages,
  createHighlighter,
  createJavaScriptRegexEngine,
  type BundledLanguage,
  type Highlighter,
} from "shiki";
import type { DocRecord } from "@/types/content";
import { getContentIndex, resolveCodeRef, resolveDocLink } from "./index";
import { assignHeadingIds, markCallouts, markDetails, markMermaid, markQuiz, rewriteLinks, stripLeadingTitle, type LinkResolver } from "./remark-plugins";
import { resolveRelative } from "./paths";

// ---------------------------------------------------------------------------
// Shiki: satu highlighter untuk seluruh proses, bahasa dimuat sesuai kebutuhan.
// ---------------------------------------------------------------------------
const THEMES = { light: "github-light-default", dark: "github-dark-default" } as const;
const LANG_ALIASES: Record<string, string> = { sh: "bash", shell: "bash", zsh: "bash", js: "javascript", ts: "typescript", yml: "yaml", kt: "kotlin", py: "python", cs: "csharp", "c#": "csharp", conf: "nginx" };
let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: [THEMES.light, THEMES.dark],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
  return highlighterPromise;
}

async function highlight(code: string, rawLang: string): Promise<{ lang: string; tree: ElementContent[] }> {
  const hl = await getHighlighter();
  const normalized = LANG_ALIASES[rawLang] ?? rawLang;
  let lang = "text";
  if (normalized && normalized in bundledLanguages) {
    if (!hl.getLoadedLanguages().includes(normalized)) await hl.loadLanguage(normalized as BundledLanguage);
    lang = normalized;
  }
  const root = hl.codeToHast(code.replace(/\n$/, ""), { lang, themes: THEMES, defaultColor: false });
  const pre = root.children[0] as Element;
  const codeEl = pre.children[0] as Element;
  return { lang, tree: codeEl.children };
}

/** Blok mermaid & quiz: lepaskan dari <pre> pembungkus agar dirender sebagai komponen. */
function rehypeUnwrapMermaid() {
  return (tree: HastRoot) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "pre" || !parent || index === undefined) return;
      const child = node.children.find((c) => c.type === "element");
      if (child && child.type === "element" && child.tagName === "div" && (child.properties.dataMermaid !== undefined || child.properties.dataQuiz !== undefined)) {
        parent.children[index] = child;
      }
    });
  };
}

/** Ganti <pre><code class="language-x"> dengan hasil Shiki (tetap statis, tidak dieksekusi). */
function rehypeShiki() {
  return async (tree: HastRoot) => {
    const jobs: Promise<void>[] = [];
    visit(tree, "element", (node: Element) => {
      if (node.tagName !== "pre") return;
      const code = node.children[0];
      if (!code || code.type !== "element" || code.tagName !== "code") return;
      const classes = (code.properties.className as string[] | undefined) ?? [];
      const rawLang = (classes.find((c) => String(c).startsWith("language-")) ?? "").toString().replace("language-", "").toLowerCase();
      const text = hastToString(code);
      jobs.push(
        highlight(text, rawLang).then(({ lang, tree: children }) => {
          node.properties = { ...node.properties, dataLang: rawLang || "text", dataHighlightLang: lang, dataCode: text };
          code.properties = { className: ["shiki-code"] };
          code.children = children;
        }),
      );
    });
    await Promise.all(jobs);
  };
}

// ---------------------------------------------------------------------------
// Sanitasi: HTML mentah sudah dibuang (remark-rehype tanpa allowDangerousHtml);
// schema ini membatasi atribut & protokol URL yang boleh lolos.
// ---------------------------------------------------------------------------
const sanitizeSchema: SanitizeSchema = {
  ...defaultSchema,
  clobberPrefix: "",
  clobber: [],
  tagNames: [...(defaultSchema.tagNames ?? []), "div"],
  protocols: { href: ["http", "https", "mailto"], src: ["http", "https"] },
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "id"],
    a: [...(defaultSchema.attributes?.a ?? []), "dataDocId", "dataExternal", "dataBrokenLink", "dataUnsafeLink", "dataCodeRef", "dataSiteLink"],
    blockquote: ["dataCallout", "dataCalloutLabel"],
    p: ["dataCallout", "dataCalloutLabel"],
    div: ["dataMermaid", "dataQuiz"],
    code: [["className", /^language-[\w+#.-]+$/]],
    input: [["type", "checkbox"], ["disabled", true], "checked"],
    li: [["className", "task-list-item"]],
    ul: [["className", "contains-task-list"]],
    ol: [["className", "contains-task-list"]],
  },
};

export interface RenderedDoc {
  hast: HastRoot;
}

/** Render body Markdown sebuah dokumen menjadi hast yang aman. */
export async function renderDocToHast(doc: DocRecord): Promise<RenderedDoc> {
  const idx = getContentIndex();
  const dir = path.posix.dirname(doc.relPath) === "." ? "" : path.posix.dirname(doc.relPath);

  const resolver: LinkResolver = {
    resolveDoc(href) {
      const hit = resolveDocLink(idx.byRelLower, dir, href);
      return hit ? { href: hit.doc.href + (hit.anchor ? "#" + hit.anchor : ""), docId: hit.doc.id } : null;
    },
    resolveCodeReference(value) {
      const hit = resolveCodeRef(idx.byRelLower, dir, value);
      return hit && hit.doc.id !== doc.id ? { href: hit.doc.href + (hit.anchor ? "#" + hit.anchor : ""), docId: hit.doc.id } : null;
    },
    resolveAsset(src) {
      let decoded: string;
      try {
        decoded = decodeURIComponent(src.split("#")[0]!.split("?")[0]!);
      } catch {
        return null;
      }
      const rel = resolveRelative(dir, decoded);
      return rel && idx.assets.has(rel) ? "/content-assets/" + rel.split("/").map(encodeURIComponent).join("/") : null;
    },
  };

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(() => (tree: MdastRoot) => {
      assignHeadingIds(tree); // harus sama persis dengan analyze.ts
      stripLeadingTitle(tree);
      markDetails(tree);
      markCallouts(tree);
      markMermaid(tree);
      markQuiz(tree);
      rewriteLinks(tree, resolver);
    })
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeSanitize, sanitizeSchema)
    .use(rehypeUnwrapMermaid)
    .use(rehypeShiki);

  const mdast = processor.parse(doc.body);
  const hast = (await processor.run(mdast)) as HastRoot;
  return { hast };
}
