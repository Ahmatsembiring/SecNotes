import matter from "gray-matter";
import { quizQuestionSchema, type QuizQuestion } from "./schema";

export type QuizParseResult = { ok: true; question: QuizQuestion } | { ok: false; error: string };

/**
 * Parse isi blok ```quiz (YAML) lalu validasi skema. YAML diparse lewat
 * gray-matter (engine js-yaml mode aman) sehingga tidak ada dependensi baru.
 */
export function parseQuizSource(source: string): QuizParseResult {
  let data: unknown;
  try {
    data = matter(`---\n${source.replace(/\r\n/g, "\n")}\n---\n`).data;
  } catch (err) {
    return { ok: false, error: `YAML tidak valid: ${(err as Error).message.split("\n")[0]}` };
  }
  const parsed = quizQuestionSchema.safeParse(data);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: `Format soal tidak sesuai${issue ? ` (${issue.path.join(".") || "root"}): ${issue.message}` : ""}` };
  }
  return { ok: true, question: parsed.data };
}

/** Ambil semua blok ```quiz mentah dari body Markdown (untuk validasi konten & test). */
export function extractQuizSources(body: string): string[] {
  const out: string[] = [];
  const re = /^```quiz[^\n]*\n([\s\S]*?)^```\s*$/gm;
  for (const m of body.matchAll(re)) out.push(m[1]!);
  return out;
}
