import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Element, Root as HastRoot } from "hast";
import { visit } from "unist-util-visit";
import { toString as hastToString } from "hast-util-to-string";
import { getContentIndex, getDocBySlug, getPrevNext } from "@/lib/content";
import { renderDocToHast } from "@/lib/content/render-pipeline";
import { resolveRelative, getContentRoot } from "@/lib/content/paths";
import { slugFromRelPath } from "@/lib/content/slug";
import { isSitePageLink } from "@/config/site";

/** Hitung file .md secara independen dari engine (pembanding). */
function countMarkdownIndependently(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string, depth: number) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      if (depth === 0 && (e.name === "website" || e.name === "reports")) continue;
      const p = path.join(dir, e.name);
      // paket lab & templat Blue Team bukan artikel (punya halaman sendiri)
      if (e.isDirectory() && /blue-team[\\/](labs|templat)$/.test(p)) continue;
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.name.toLowerCase().endsWith(".md")) out.push(path.relative(root, p).split(path.sep).join("/"));
    }
  };
  walk(root, 0);
  return out.sort();
}

describe("content discovery", () => {
  const idx = getContentIndex();

  it("menemukan semua file Markdown di repositori dokumentasi", () => {
    const expected = countMarkdownIndependently(getContentRoot());
    expect(idx.docs.map((d) => d.relPath).sort()).toEqual(expected);
    expect(idx.docs.length).toBeGreaterThanOrEqual(27);
  });

  it("tidak membaca folder website/, reports/, .git", () => {
    for (const d of idx.docs) {
      expect(d.relPath.startsWith("website/")).toBe(false);
      expect(d.relPath.startsWith("reports/")).toBe(false);
      expect(d.relPath.startsWith(".git")).toBe(false);
    }
  });

  it("tidak ada issue level error (tautan rusak, slug duplikat, gagal parse)", () => {
    expect(idx.issues.filter((i) => i.level === "error")).toEqual([]);
  });

  it("slug & id unik dan setiap dokumen punya judul", () => {
    const slugs = idx.docs.map((d) => d.slug.join("/"));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(idx.docs.map((d) => d.id)).size).toBe(idx.docs.length);
    for (const d of idx.docs) expect(d.title.length).toBeGreaterThan(0);
  });

  it("kategori sesuai folder & konfigurasi", () => {
    for (const d of idx.docs) {
      if (d.relPath.startsWith("owasp-top10/")) expect(d.track).toBe("web");
      if (d.relPath.startsWith("owasp-mobile-top10/")) expect(d.track).toBe("android");
    }
    expect(idx.byId.get("README.md")?.track).toBe("general");
    expect(idx.byId.get("ROADMAP-SENIOR-MOBILE-PENTEST.md")?.group).toBe("roadmap");
  });

  it("urutan modul mengikuti INDEX.md (A01→A10, M01→M10)", () => {
    const codes = (t: string) => idx.docs.filter((d) => d.track === t && d.group === "module").map((d) => d.code);
    expect(codes("web")).toEqual(["A01", "A02", "A03", "A04", "A05", "A06", "A07", "A08", "A09", "A10"]);
    expect(codes("android")).toEqual(["M01", "M02", "M03", "M04", "M05", "M06", "M07", "M08", "M09", "M10"]);
  });

  it("edisi standar diambil apa adanya dari judul", () => {
    expect(idx.docs.filter((d) => d.track === "web" && d.group === "module").every((d) => d.edition === "2021")).toBe(true);
    expect(idx.docs.filter((d) => d.track === "android" && d.group === "module").every((d) => d.edition === "2024")).toBe(true);
  });

  it("slug INDEX.md = slug folder; prev/next dalam jalur yang sama", () => {
    expect(slugFromRelPath("owasp-top10/INDEX.md")).toEqual(["owasp-top10"]);
    expect(slugFromRelPath("README.md")).toEqual(["readme"]);
    const a01 = getDocBySlug(["owasp-top10", "a01-broken-access-control"])!;
    const { prev, next } = getPrevNext(a01);
    expect(prev?.id).toBe("owasp-top10/INDEX.md");
    expect(next?.code).toBe("A02");
  });
});

describe("security: path & slug", () => {
  it("resolveRelative menolak path keluar root", () => {
    expect(resolveRelative("owasp-top10", "../../etc/passwd")).toBeNull();
    expect(resolveRelative("", "../x.md")).toBeNull();
    expect(resolveRelative("owasp-top10", "../README.md")).toBe("README.md");
  });
  it("slug traversal tidak menghasilkan dokumen", () => {
    expect(getDocBySlug(["..", "..", ".git", "config"])).toBeUndefined();
    expect(getDocBySlug(["%2e%2e", "website", "package"])).toBeUndefined();
  });
});

function collect(hast: HastRoot) {
  const headings: { tag: string; id?: string; text: string }[] = [];
  let tables = 0;
  let codeBlocks = 0;
  let mermaid = 0;
  const links: Element[] = [];
  visit(hast, "element", (el: Element) => {
    if (/^h[1-6]$/.test(el.tagName)) headings.push({ tag: el.tagName, id: el.properties.id as string | undefined, text: hastToString(el) });
    if (el.tagName === "table") tables++;
    if (el.tagName === "pre") codeBlocks++;
    if (el.tagName === "div" && el.properties.dataMermaid !== undefined) mermaid++;
    if (el.tagName === "a") links.push(el);
  });
  return { headings, tables, codeBlocks, mermaid, links };
}

describe("rendering (semua dokumen)", () => {
  const idx = getContentIndex();

  it.each(idx.docs.map((d) => [d.relPath, d] as const))("%s dirender lengkap", async (_rel, doc) => {
    const { hast } = await renderDocToHast(doc);
    const r = collect(hast);
    // tidak terpotong: jumlah heading (minus judul), tabel, code block, diagram identik dengan analisis sumber
    expect(r.headings.length).toBe(doc.stats.headings - (doc.title && doc.body.trimStart().startsWith("# ") ? 1 : 0));
    expect(r.tables).toBe(doc.stats.tables);
    expect(r.codeBlocks).toBe(doc.stats.codeBlocks);
    expect(r.mermaid).toBe(doc.stats.diagrams);
    // setiap item TOC punya heading dengan id yang sama; id heading unik
    const ids = r.headings.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of doc.toc) expect(ids).toContain(t.id);
    // teks akhir dokumen sumber ada di hasil render
    const lastLine = doc.body.trim().split("\n").filter((l) => /[a-zA-Z]{4}/.test(l) && !l.startsWith("|") && !l.startsWith("```")).pop()!;
    // alamat tautan dibuang lebih dulu karena hanya teks tautan yang tampil di halaman
    const word = lastLine.replace(/\]\([^)]*\)/g, "]").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 4).pop();
    if (word) expect(hastToString(hast)).toContain(word);
    // tautan internal sudah diubah ke URL situs; eksternal hanya http(s)/mailto;
    // rute halaman situs (alat interaktif seperti /http-reference/explorer) boleh ditautkan langsung
    for (const a of r.links) {
      const href = String(a.properties.href ?? "");
      if (a.properties.dataBrokenLink !== undefined) throw new Error(`broken link ${a.properties.dataBrokenLink}`);
      if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("#")) continue;
      expect(href.startsWith("/docs/") || href.startsWith("/content-assets/") || isSitePageLink(href), href).toBe(true);
    }
  });

  it("tautan .md di FITUR-API di-resolve ke halaman dokumen", async () => {
    const doc = idx.byId.get("FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md")!;
    const { hast } = await renderDocToHast(doc);
    const hrefs = collect(hast).links.map((a) => String(a.properties.href));
    expect(hrefs).toContain("/docs/roadmap-senior-mobile-pentest");
    expect(hrefs).toContain("/docs/owasp-mobile-top10");
    expect(hrefs).toContain("/docs/owasp-mobile-top10/m03-insecure-authentication-authorization");
  });

  it("callout dibuat dari penanda **Catatan kejujuran** di sumber", async () => {
    const doc = idx.byId.get("owasp-top10/A03-injection.md")!;
    const { hast } = await renderDocToHast(doc);
    let found = 0;
    visit(hast, "element", (el: Element) => {
      if (el.properties.dataCallout === "important") found++;
    });
    expect(found).toBeGreaterThan(0);
  });

  it("code block disorot Shiki dengan dua tema & menyimpan teks asli", async () => {
    const doc = idx.byId.get("owasp-mobile-top10/M01-improper-credential-usage.md")!;
    const { hast } = await renderDocToHast(doc);
    let pre: Element | undefined;
    visit(hast, "element", (el: Element) => {
      if (!pre && el.tagName === "pre") pre = el;
    });
    expect(pre?.properties.dataLang).toBeTruthy();
    expect(String(pre?.properties.dataCode)).toContain("resources");
    expect(JSON.stringify(pre)).toContain("--shiki-dark");
  });
});
