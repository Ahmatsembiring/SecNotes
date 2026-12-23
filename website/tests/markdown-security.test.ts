import { describe, expect, it } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";
import { markCallouts, rewriteLinks, assignHeadingIds, getHeadingId } from "@/lib/content/remark-plugins";

const parse = (md: string) => unified().use(remarkParse).use(remarkGfm).parse(md) as Root;
const resolver = {
  resolveDoc: (h: string) => (h.split("#")[0] === "ok.md" ? { href: "/docs/ok", docId: "ok.md" } : null),
  resolveAsset: () => null,
};

describe("rewriteLinks", () => {
  it("membuang protokol berbahaya dan menandai tautan rusak", () => {
    const tree = parse("[a](javascript:alert(1)) [b](data:text/html,x) [c](https://x.y) [d](ok.md#sec) [e](missing.md)");
    rewriteLinks(tree, resolver);
    const links: { url: string; data?: { hProperties?: Record<string, unknown> } }[] = [];
    visit(tree, "link", (n) => {
      links.push(n as never);
    });
    expect(links[0]!.url).toBe("");
    expect(links[0]!.data?.hProperties?.dataUnsafeLink).toBe("true");
    expect(links[1]!.url).toBe("");
    expect(links[2]!.url).toBe("https://x.y");
    expect(links[3]!.url).toBe("/docs/ok");
    expect(links[4]!.data?.hProperties?.dataBrokenLink).toBe("missing.md");
  });
});

describe("markCallouts", () => {
  it("GFM alert & label tebal jadi callout; blockquote biasa tidak", () => {
    const tree = parse("> [!WARNING]\n> hati-hati\n\n> **Catatan kejujuran**: x\n\n> kutipan biasa\n\n> intro\n>\n> **Tip**: y");
    markCallouts(tree);
    const types: unknown[] = [];
    visit(tree, (n) => {
      const t = (n.data as { hProperties?: { dataCallout?: string } } | undefined)?.hProperties?.dataCallout;
      if (t) types.push(`${n.type}:${t}`);
    });
    expect(types).toEqual(["blockquote:warning", "blockquote:important", "paragraph:tip"]);
  });
});

describe("assignHeadingIds", () => {
  it("heading duplikat mendapat id unik", () => {
    const tree = parse("## Remediasi\n\n## Remediasi\n\n### 1. Mekanisme & Root Cause");
    assignHeadingIds(tree);
    const ids: string[] = [];
    visit(tree, "heading", (h) => {
      ids.push(getHeadingId(h)!);
    });
    expect(ids).toEqual(["remediasi", "remediasi-1", "1-mekanisme--root-cause"]);
  });
});
