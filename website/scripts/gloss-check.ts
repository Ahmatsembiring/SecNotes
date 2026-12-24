import { getReferenceData } from "../src/lib/content/reference";
const r = getReferenceData();
const map = new Map<string, string>();
const dup: string[] = [];
for (const t of r.glossary) {
  for (const k of [t.term, ...t.aliases]) {
    const key = k.toLowerCase();
    if (map.has(key) && map.get(key) !== t.term) dup.push(`${k} (${map.get(key)} vs ${t.term})`);
    map.set(key, t.term);
  }
}
const missing: string[] = [];
for (const t of r.glossary) {
  const rel = t.fields.find((f) => /^terkait$/i.test(f.label));
  if (!rel) { missing.push(`${t.term}: no Terkait`); continue; }
  for (const it of rel.text.split(/[,;]/).map((s) => s.replace(/`/g, "").trim().replace(/\.$/, "").trim()).filter(Boolean)) {
    if (!map.has(it.toLowerCase())) missing.push(`${t.term} -> ${it}`);
  }
}
const keys = ["request line","status line","http method","request target","http version","status code","reason phrase","header field","body"];
const explorerMissing = keys.filter((k) => !r.glossary.some((g) => g.term.toLowerCase() === k || g.term.toLowerCase().startsWith(k + " (") || g.aliases.some((a) => a.toLowerCase() === k)));
const noLinks = r.glossary.filter((t) => t.links.length === 0).map((t) => t.term);
console.log("terms", r.glossary.length, "dupAliases", dup, "unresolvedRelated", missing, "explorerMissing", explorerMissing, "termsWithoutLinks", noLinks);
console.log("sample links", JSON.stringify(r.glossary.find((t) => t.term === "Cookie")?.links));
