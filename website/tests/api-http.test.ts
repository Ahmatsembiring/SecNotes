import { describe, expect, it } from "vitest";
import { getContentIndex, getRelated } from "@/lib/content";
import { extractQuizSources, parseQuizSource } from "@/lib/quiz/parse";
import type { QuizQuestion } from "@/lib/quiz/schema";

/**
 * Test untuk jalur API Security dan HTTP Reference Center:
 * kuis per modul, keterkaitan lintas jalur lewat metadata, dan pemisahan jalur.
 */
const idx = getContentIndex();

function questionsOf(relPath: string): QuizQuestion[] {
  const doc = idx.docs.find((d) => d.relPath === relPath);
  if (!doc) throw new Error(`dokumen tidak ada: ${relPath}`);
  return extractQuizSources(doc.body).map((src) => {
    const r = parseQuizSource(src);
    if (!r.ok) throw new Error(`${relPath}: ${r.error}`);
    return r.question;
  });
}

describe("jalur API Security & HTTP Reference", () => {
  it("dokumen dikelompokkan ke jalur api dan http sesuai folder", () => {
    for (const d of idx.docs) {
      if (d.relPath.startsWith("api-security/")) expect(d.track, d.relPath).toBe("api");
      if (d.relPath.startsWith("http-reference/")) expect(d.track, d.relPath).toBe("http");
    }
    expect(idx.docs.filter((d) => d.track === "api").length).toBeGreaterThan(30);
    expect(idx.docs.filter((d) => d.track === "http").length).toBeGreaterThan(50);
  });

  it("semua blok kuis di repositori valid dan ID-nya unik", () => {
    const seen = new Map<string, string>();
    for (const d of idx.docs) {
      for (const src of extractQuizSources(d.body)) {
        const r = parseQuizSource(src);
        expect(r.ok, `${d.relPath}: ${r.ok ? "" : r.error}`).toBe(true);
        if (!r.ok) continue;
        expect(seen.has(r.question.id), `ID ganda ${r.question.id} di ${d.relPath} dan ${seen.get(r.question.id)}`).toBe(false);
        seen.set(r.question.id, d.relPath);
      }
    }
  });
});

describe("modul 13 — kuis per modul", () => {
  const quizDocs = idx.docs
    .filter((d) => /^api-security\/13-learning-evaluation\/kuis-\d{2}-.+\.md$/.test(d.relPath))
    .sort((a, b) => a.relPath.localeCompare(b.relPath));

  it("tersedia 13 file kuis (modul 01–12 dan evaluasi akhir)", () => {
    expect(quizDocs.map((d) => d.relPath.match(/kuis-(\d{2})/)![1])).toEqual(
      Array.from({ length: 13 }, (_, i) => String(i + 1).padStart(2, "0")),
    );
  });

  it.each(quizDocs.map((d) => [d.relPath] as const))("%s: minimal 8 soal, ID api-mNN-qNN sesuai nomor modul", (rel) => {
    const nn = rel.match(/kuis-(\d{2})/)![1]!;
    const qs = questionsOf(rel);
    expect(qs.length).toBeGreaterThanOrEqual(8);
    qs.forEach((q, i) => expect(q.id).toBe(`api-m${nn}-q${String(i + 1).padStart(2, "0")}`));
  });

  it.each(quizDocs.map((d) => [d.relPath] as const))("%s: memakai minimal empat dari lima jenis soal", (rel) => {
    const types = new Set(questionsOf(rel).map((q) => q.type));
    expect(types.size).toBeGreaterThanOrEqual(4);
  });

  it("seluruh lima jenis soal dipakai di modul 13", () => {
    const types = new Set(quizDocs.flatMap((d) => questionsOf(d.relPath).map((q) => q.type)));
    expect([...types].sort()).toEqual(["case", "http", "matching", "single", "truefalse"]);
  });

  it("setiap soal pilihan memiliki penjelasan untuk setiap opsi", () => {
    for (const d of quizDocs) {
      for (const q of questionsOf(d.relPath)) {
        if (q.type === "explain") continue; // tidak dipakai di modul 13; dinilai sendiri lewat rubrik
        if (q.type === "truefalse" || q.type === "matching" || q.type === "input") {
          expect(q.explanation.length, q.id).toBeGreaterThan(20);
          continue;
        }
        for (const o of q.options) expect(o.why?.length ?? 0, `${q.id}: ${o.text}`).toBeGreaterThan(10);
      }
    }
  });
});

describe("keterkaitan lintas jalur lewat metadata", () => {
  const sources = idx.docs.filter((d) =>
    /^owasp-top10\/A\d{2}-.+\.md$/.test(d.relPath) || /^owasp-mobile-top10\/M\d{2}-.+\.md$/.test(d.relPath),
  );

  it("menemukan 10 kategori Web dan 10 kategori Mobile", () => {
    expect(sources.filter((d) => d.relPath.startsWith("owasp-top10/")).length).toBe(10);
    expect(sources.filter((d) => d.relPath.startsWith("owasp-mobile-top10/")).length).toBe(10);
  });

  it.each(sources.map((d) => [d.relPath, d] as const))("%s terhubung ke materi API atau HTTP", (_rel, doc) => {
    const meta = getRelated(doc).meta;
    expect(meta.some((m) => m.track === "api" || m.track === "http")).toBe(true);
  });

  it("relasi metadata berlaku dua arah", () => {
    for (const [a, set] of idx.metaRelations) {
      for (const b of set) expect(idx.metaRelations.get(b)?.has(a), `${a} ↔ ${b}`).toBe(true);
    }
  });
});
