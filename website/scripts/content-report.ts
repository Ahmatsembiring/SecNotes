/**
 * Laporan konten otomatis.
 *   npm run content:report  → tulis reports/CONTENT-INVENTORY.md & CONTENT-COVERAGE.md
 *   npm run content:check   → hanya validasi; exit 1 bila ada error (tautan rusak, slug duplikat, gagal parse)
 */
import fs from "node:fs";
import path from "node:path";
import type { Heading, Code } from "mdast";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { getContentIndex } from "../src/lib/content/index";
import { getReferenceData } from "../src/lib/content/reference";
import { parseMarkdown } from "../src/lib/content/analyze";
import { groupLabels, learningSections, tracks } from "../src/config/site";
import { checkBlueTeam } from "../src/lib/blue/check";

const checkOnly = process.argv.includes("--check");
const idx = getContentIndex();
const root = idx.root;
const reportsDir = path.join(root, "reports");
const today = new Date().toISOString().slice(0, 10);

const ref = getReferenceData();
const blue = checkBlueTeam();
const allIssues = [...idx.issues, ...ref.issues, ...blue.issues];
const errors = allIssues.filter((i) => i.level === "error");
console.log(`Dokumen: ${idx.docs.length} · issue: ${allIssues.length} (error: ${errors.length})`);
console.log(
  `Referensi HTTP: ${ref.statuses.length} status code (registry ${ref.registry.length}) · ${ref.headers.length} header · ${ref.glossary.length} istilah · ${ref.methods.length} method · ${ref.messages.length} contoh pesan · ${idx.docs.reduce((s, d) => s + d.stats.quizzes, 0)} soal kuis`,
);
console.log(`Blue Team: ${blue.counts.labs} paket praktik · ${blue.counts.tasks} soal objektif × 3 set · ${blue.counts.templates} templat · ${blue.counts.links} tautan lab diperiksa`);
for (const i of allIssues) console.log(`  [${i.level}] ${i.docId ?? ""} ${i.message}`);
if (checkOnly) process.exit(errors.length ? 1 : 0);

// ---------------------------------------------------------------------------
// Analisis format per dokumen
// ---------------------------------------------------------------------------
interface FormatInfo {
  levels: number[];
  multiH1: string[];
  skips: string[];
  dupHeadings: string[];
  noLangCode: number;
  langs: Record<string, number>;
  years: string[];
}
const format = new Map<string, FormatInfo>();
for (const doc of idx.docs) {
  const tree = parseMarkdown(doc.body);
  const levels = [0, 0, 0, 0, 0, 0];
  const h1: string[] = [];
  const skips: string[] = [];
  const seen = new Map<string, number>();
  let prev = 0;
  visit(tree, "heading", (h: Heading) => {
    levels[h.depth - 1]!++;
    const text = toString(h).trim();
    if (h.depth === 1) h1.push(text);
    if (prev && h.depth > prev + 1) skips.push(`H${prev}→H${h.depth} ("${text.slice(0, 50)}")`);
    prev = h.depth;
    seen.set(text, (seen.get(text) ?? 0) + 1);
  });
  let noLang = 0;
  const langs: Record<string, number> = {};
  visit(tree, "code", (c: Code) => {
    const l = c.lang ?? "";
    if (!l) noLang++;
    langs[l || "(tanpa bahasa)"] = (langs[l || "(tanpa bahasa)"] ?? 0) + 1;
  });
  format.set(doc.id, {
    levels,
    multiH1: h1.length > 1 ? h1 : [],
    skips,
    dupHeadings: [...seen.entries()].filter(([, n]) => n > 1).map(([t, n]) => `${t} (${n}×)`),
    noLangCode: noLang,
    langs,
    years: [...new Set((doc.title.match(/\b(19|20)\d{2}\b/g) ?? []) as string[])],
  });
}

// ---------------------------------------------------------------------------
// Struktur folder
// ---------------------------------------------------------------------------
function tree(): string {
  const lines = [path.basename(root) + "/"];
  const folders = new Map<string, string[]>();
  for (const d of idx.docs) {
    const dir = path.posix.dirname(d.relPath);
    folders.set(dir, [...(folders.get(dir) ?? []), path.posix.basename(d.relPath)]);
  }
  const top = [...(folders.get(".") ?? [])].sort();
  const dirs = [...folders.keys()].filter((k) => k !== ".").sort();
  const entries: [string, boolean][] = [...dirs.map((d) => [d, true] as [string, boolean]), ...top.map((f) => [f, false] as [string, boolean])];
  entries.push(["website/  (kode website — dikecualikan dari konten)", false], ["reports/  (laporan ini — dikecualikan dari konten)", false]);
  entries.forEach(([name, isDir], i) => {
    const last = i === entries.length - 1;
    lines.push(`${last ? "└── " : "├── "}${name}${isDir ? "/" : ""}`);
    if (isDir) {
      const files = folders.get(name)!.sort();
      files.forEach((f, j) => lines.push(`${last ? "    " : "│   "}${j === files.length - 1 ? "└── " : "├── "}${f}`));
    }
  });
  return lines.join("\n");
}

const md = (s: string) => s.replace(/\|/g, "\\|");
const titles = new Map<string, string[]>();
for (const d of idx.docs) titles.set(d.title.toLowerCase(), [...(titles.get(d.title.toLowerCase()) ?? []), d.relPath]);
const dupTitles = [...titles.entries()].filter(([, v]) => v.length > 1);
const notReferenced = idx.docs.filter((d) => !(idx.backlinks.get(d.id)?.size));
const internalLinks = idx.docs.reduce((s, d) => s + d.links.length, 0);
const resolved = idx.docs.reduce((s, d) => s + d.links.filter((l) => l.targetId).length, 0);
const totals = idx.docs.reduce(
  (a, d) => ({ words: a.words + d.stats.words, tables: a.tables + d.stats.tables, code: a.code + d.stats.codeBlocks, diagrams: a.diagrams + d.stats.diagrams, images: a.images + d.stats.images }),
  { words: 0, tables: 0, code: 0, diagrams: 0, images: 0 },
);
const allLangs: Record<string, number> = {};
for (const f of format.values()) for (const [l, n] of Object.entries(f.langs)) allLangs[l] = (allLangs[l] ?? 0) + n;

// ---------------------------------------------------------------------------
// CONTENT-INVENTORY.md
// ---------------------------------------------------------------------------
const inv: string[] = [];
inv.push(
  "# Laporan Inventarisasi Konten",
  "",
  `> Dihasilkan otomatis oleh \`website/scripts/content-report.ts\` (\`npm run content:report\`) pada ${today}.`,
  "> Jangan edit manual — jalankan ulang script setelah menambah/mengubah dokumen.",
  "",
  "## 1. Ringkasan",
  "",
  "| Metrik | Nilai |",
  "|---|---|",
  `| Total file Markdown (di luar \`website/\` & \`reports/\`) | **${idx.docs.length}** |`,
  `| Berhasil diproses & ditampilkan | **${idx.docs.length - errors.filter((e) => e.message.startsWith("Gagal")).length}** |`,
  `| Gagal diproses | ${errors.filter((e) => e.message.startsWith("Gagal")).length} |`,
  ...tracks.map((t) => {
    const n = idx.docs.filter((d) => d.track === t.id);
    return `| Jalur **${t.title}** | ${n.length} dokumen (${n.filter((d) => d.group === "module").length} modul) |`;
  }),
  `| Total kata | ${totals.words.toLocaleString("id-ID")} |`,
  `| Tabel / code block / diagram Mermaid / gambar | ${totals.tables} / ${totals.code} / ${totals.diagrams} / ${totals.images} |`,
  `| Tautan internal (Markdown link) | ${internalLinks} (ter-resolve: ${resolved}, rusak: ${internalLinks - resolved}) |`,
  `| Frontmatter | ${idx.docs.filter((d) => Object.keys(d.frontmatter).length).length} dokumen memakai frontmatter (tidak wajib) |`,
  "",
  "## 2. Struktur folder aktual",
  "",
  "```text",
  tree(),
  "```",
  "",
  "## 3. Hierarki navigasi & pemetaan file → URL",
  "",
  "Urutan modul diambil dari urutan tautan di `INDEX.md` folder jalurnya; file root ditempatkan lewat `website/src/config/site.ts` (`rootFileAssignments`).",
  "",
);
for (const t of idx.tracks) {
  inv.push(`### ${t.title}${t.standard ? ` — ${t.standard}` : ""}`, "", "| # | Grup | File sumber | URL | Judul |", "|---|---|---|---|---|");
  let n = 0;
  for (const g of t.groups) for (const d of g.docs) inv.push(`| ${++n} | ${groupLabels[g.group]} | \`${d.id}\` | \`${d.href}\` | ${md(d.title)} |`);
  inv.push("");
}
inv.push(
  "Halaman lain: `/` (dashboard), `/web-security`, `/android-security`, `/api-security`, `/http-reference`, `/general`, `/http-reference/status-codes`, `/http-reference/headers`, `/http-reference/explorer`, `/http-reference/glossary`, `/api-security/quiz`, `/search`, `/bookmarks`, `/progress`, `/notes`, `/search-index.json` (indeks pencarian statis).",
  "",
  "## 4. Statistik per dokumen",
  "",
  "| File | Baris | Kata | Baca | H1 | H2 | H3 | H4 | H5 | H6 | Tabel | Code | Diagram | Gambar |",
  "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
);
for (const d of idx.docs) {
  const f = format.get(d.id)!;
  inv.push(`| \`${d.id}\` | ${d.stats.lines} | ${d.stats.words} | ${d.stats.readingMinutes}m | ${f.levels.join(" | ")} | ${d.stats.tables} | ${d.stats.codeBlocks} | ${d.stats.diagrams} | ${d.stats.images} |`);
}
inv.push(
  "",
  "Bahasa code block: " + Object.entries(allLangs).sort((a, b) => b[1] - a[1]).map(([l, n]) => `\`${l}\` ${n}`).join(", ") + ".",
  "",
  "## 5. Hubungan antardokumen",
  "",
  "| Dokumen | Tautan keluar (ter-resolve) | Dirujuk oleh |",
  "|---|---:|---|",
);
for (const d of idx.docs) {
  const out = new Set(d.links.map((l) => l.targetId).filter(Boolean)).size;
  const inc = [...(idx.backlinks.get(d.id) ?? [])];
  inv.push(`| \`${d.id}\` | ${out} | ${inc.length ? inc.map((x) => `\`${x}\``).join(", ") : "—"} |`);
}
inv.push(
  "",
  "## 6. Temuan & permasalahan",
  "",
  "### 6.1 Issue dari content engine",
  "",
  allIssues.length ? allIssues.map((i) => `- **${i.level}** \`${i.docId ?? "-"}\`: ${i.message}`).join("\n") : "- Tidak ada: tidak ada tautan internal rusak, slug/ID duplikat, gambar hilang, atau file gagal diproses.",
  "",
  "### 6.2 Dokumen yang tidak dirujuk dokumen lain",
  "",
  "Dokumen berikut tetap tampil di navigasi website (otomatis), tetapi tidak ditautkan dari README/INDEX/dokumen lain di sumber:",
  "",
  ...(notReferenced.length ? notReferenced.map((d) => `- \`${d.id}\``) : ["- Tidak ada."]),
  "",
  "### 6.3 Referensi file `.md` di dalam inline code yang tidak ada di repositori",
  "",
  "Teks seperti `` `AGENTS.md` `` merujuk file di repositori lain. Website menampilkannya apa adanya (tidak dijadikan tautan). Referensi yang **ada** di repo (mis. `` `_catatan-belajar/owasp-top10/A01-….md` ``) otomatis dijadikan tautan.",
  "",
  "| Referensi | Muncul di |",
  "|---|---|",
  ...[...idx.unresolvedCodeRefs.entries()].map(([ref, docs]) => `| \`${ref}\` | ${[...docs].map((x) => `\`${x}\``).join(", ")} |`),
  "",
  "### 6.4 Struktur heading",
  "",
  "Dokumen dengan lebih dari satu H1 (dipecah per **BAGIAN**). Website menampilkan H1 pertama sebagai judul halaman, H1 berikutnya sebagai pemisah bagian, dan memasukkannya ke Table of Contents:",
  "",
  ...[...format.entries()].filter(([, f]) => f.multiH1.length).map(([id, f]) => `- \`${id}\` — ${f.multiH1.length} H1`),
  "",
  "Lompatan level heading (mis. H2 langsung ke H4):",
  "",
  ...([...format.entries()].flatMap(([id, f]) => f.skips.map((s) => `- \`${id}\`: ${s}`)).length
    ? [...format.entries()].flatMap(([id, f]) => f.skips.map((s) => `- \`${id}\`: ${s}`))
    : ["- Tidak ada."]),
  "",
  "Judul heading duplikat di dalam satu dokumen (anchor tetap unik: sufiks `-1`, `-2`, … otomatis):",
  "",
  ...[...format.entries()].filter(([, f]) => f.dupHeadings.length).map(([id, f]) => `- \`${id}\`: ${f.dupHeadings.join("; ")}`),
  "",
  "### 6.5 Judul dokumen duplikat",
  "",
  ...(dupTitles.length ? dupTitles.map(([t, v]) => `- "${t}": ${v.join(", ")}`) : ["- Tidak ada judul dokumen yang sama persis."]),
  "",
  "### 6.6 Versi standar yang tercantum",
  "",
  "| Dokumen | Tahun di judul |",
  "|---|---|",
  ...idx.docs.filter((d) => format.get(d.id)!.years.length).map((d) => `| \`${d.id}\` | ${format.get(d.id)!.years.join(", ")} |`),
  "",
  "Catatan: judul `README.md` menyebut **(2025)**, sedangkan isi kelas web memakai **OWASP Top 10 2021** dan mobile **OWASP Mobile Top 10 2024**. Website menampilkan setiap versi apa adanya dari sumber (badge “Edisi 2021/2024” diambil dari judul A0X:2021 / M0X:2024) dan tidak mengubah teks asli.",
  "",
  "### 6.7 Format Markdown lain",
  "",
  `- Code block tanpa label bahasa: ${[...format.entries()].filter(([, f]) => f.noLangCode).map(([id, f]) => `\`${id}\` (${f.noLangCode})`).join(", ") || "tidak ada"} — ditampilkan sebagai teks biasa.`,
  "- Tidak ada HTML mentah di luar code block, footnote, gambar, maupun frontmatter di sumber saat ini (semuanya tetap didukung renderer).",
  "- Penanda callout di sumber: blockquote yang diawali label tebal (`**Catatan kejujuran**`). GFM alert (`> [!NOTE]`) didukung tetapi belum dipakai.",
  "- Bagian “Struktur” di `README.md` baru mendaftarkan A01 secara eksplisit untuk seri web (A02–A10 tidak dicantumkan satu per satu); navigasi website tetap lengkap karena dibuat otomatis dari folder & INDEX.md.",
  "",
);
fs.mkdirSync(reportsDir, { recursive: true });
fs.writeFileSync(path.join(reportsDir, "CONTENT-INVENTORY.md"), inv.join("\n"));

// ---------------------------------------------------------------------------
// CONTENT-COVERAGE.md
// ---------------------------------------------------------------------------
const cov: string[] = [];
cov.push(
  "# Laporan Coverage Dokumentasi",
  "",
  `> Dihasilkan otomatis (\`npm run content:report\`) pada ${today}. Deteksi berbasis **judul heading** di sumber — bukan penilaian isi.`,
  "> Kolom kosong (–) berarti tidak ada heading yang cocok dengan pola bagian tersebut; materinya mungkin tetap ada di dalam paragraf/tabel lain.",
  "",
  "## Pola bagian pembelajaran yang dideteksi",
  "",
  "| Bagian | Pola heading (regex, case-insensitive) |",
  "|---|---|",
  ...learningSections.map((s) => `| ${s.label} | ${s.patterns.map((p) => `\`${p.source}\``).join(", ")} |`),
  "",
);
for (const t of idx.tracks) {
  cov.push(`## ${t.title}`, "", `| Dokumen | ${learningSections.map((s) => s.label).join(" | ")} |`, `|---|${learningSections.map(() => ":---:").join("|")}|`);
  for (const g of t.groups) for (const d of g.docs) cov.push(`| ${d.code ?? md(d.title)} | ${learningSections.map((s) => (d.sections.includes(s.id) ? "✓" : "–")).join(" | ")} |`);
  cov.push("");
}
const modules = idx.docs.filter((d) => d.group === "module");
cov.push("## Celah yang terdeteksi pada modul inti (untuk dilengkapi kemudian)", "");
let gaps = 0;
for (const s of learningSections) {
  const missing = modules.filter((d) => !d.sections.includes(s.id));
  if (missing.length && missing.length < modules.length) {
    gaps++;
    cov.push(`- **${s.label}** tidak ditemukan sebagai heading di: ${missing.map((d) => d.code ?? d.id).join(", ")}.`);
  } else if (missing.length === modules.length) {
    gaps++;
    cov.push(`- **${s.label}**: tidak ada modul yang memiliki heading khusus bagian ini.`);
  }
}
if (!gaps) cov.push("- Semua modul memiliki seluruh bagian yang dipetakan.");
cov.push(
  "",
  "## Catatan",
  "",
  "- Bagian **Kesimpulan** tidak dipetakan karena tidak ada satu pun dokumen sumber yang memakai heading kesimpulan/penutup; website tidak membuat bagian yang tidak ada di sumber.",
  "- Modul web (A0X) memakai struktur: Mekanisme & Root Cause → Pemetaan Target → Metodologi → Studi Kasus → Remediasi, sering diulang per BAGIAN.",
  "- Modul mobile (M0X) memakai struktur seragam: Ringkasan & Taksonomi → Konsep & Akar Masalah → Skenario + Kode Rentan → Metodologi (MASTG) → Mitigasi & Kode Aman.",
  "",
);
fs.writeFileSync(path.join(reportsDir, "CONTENT-COVERAGE.md"), cov.join("\n"));
console.log(`Laporan ditulis ke ${path.relative(process.cwd(), reportsDir)}/`);
