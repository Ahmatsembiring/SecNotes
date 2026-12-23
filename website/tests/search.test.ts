import { describe, expect, it } from "vitest";
import { buildSearchSections } from "@/lib/content";
import { SearchEngine, highlightTerms, tokenize } from "@/lib/search/engine";

const engine = new SearchEngine(buildSearchSections());

describe("search engine", () => {
  it("full-text: 'sql injection' → A03 di peringkat atas", () => {
    const r = engine.search("sql injection");
    expect(r.length).toBeGreaterThan(0);
    expect(r.slice(0, 5).some((x) => x.section.docId === "owasp-top10/A03-injection.md")).toBe(true);
    expect(r[0]!.kind).toBe("exact");
  });

  it("pencarian heading: 'Insecure Data Storage' menemukan M09", () => {
    const r = engine.search("Insecure Data Storage");
    expect(r[0]!.section.docId).toBe("owasp-mobile-top10/M09-insecure-data-storage.md");
  });

  it("fuzzy: salah ketik 'deserialisation' tetap menemukan hasil", () => {
    const r = engine.search("deserialisation");
    expect(r.length).toBeGreaterThan(0);
  });

  it("filter kategori membatasi hasil", () => {
    const r = engine.search("frida", { track: "web" });
    expect(r.every((x) => x.section.track === "web")).toBe(true);
    const a = engine.search("frida", { track: "android" });
    expect(a.length).toBeGreaterThan(0);
    expect(a.every((x) => x.section.track === "android")).toBe(true);
  });

  it("query kosong / 1 huruf tidak menghasilkan apa-apa", () => {
    expect(engine.search("")).toEqual([]);
    expect(engine.search("a")).toEqual([]);
    expect(tokenize("  JWT  key ")).toEqual(["jwt", "key"]);
  });

  it("highlight menandai kata yang cocok tanpa HTML", () => {
    expect(highlightTerms("JWT Key Confusion", ["key"])).toEqual([
      { text: "JWT ", hit: false },
      { text: "Key", hit: true },
      { text: " Confusion", hit: false },
    ]);
  });
});
