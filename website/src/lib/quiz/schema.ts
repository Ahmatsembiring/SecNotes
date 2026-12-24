import { z } from "zod";

/**
 * Format soal kuis yang ditulis di Markdown sebagai blok ```quiz berisi YAML.
 *
 *   type: single | http | case   → pilihan ganda (http = interpretasi pesan HTTP statis,
 *                                   case = studi kasus desain keamanan)
 *   type: output                 → interpretasi output terminal (wajib `code`)
 *   type: input                  → soal praktik: isian singkat yang dicek objektif (`accept`)
 *   type: explain                → menjelaskan kembali; dinilai sendiri dengan contoh jawaban & rubrik
 *   type: truefalse              → benar/salah
 *   type: matching               → mencocokkan konsep
 *
 * Setiap opsi pilihan ganda wajib punya `why` (pembahasan mengapa benar / kurang tepat).
 */
const text = z.string().trim().min(1).max(4000);
const quizId = z
  .string()
  .regex(/^[\w.-]+$/, "id hanya boleh huruf, angka, titik, garis bawah, dan tanda hubung")
  .max(80);
const level = z.enum(["dasar", "menengah", "lanjut", "beginner", "fundamental", "intermediate", "advanced", "expert"]).optional();
/** Referensi materi & rekomendasi pengulangan (wajib untuk jalur OS Security, opsional untuk jalur lama). */
const followUp = { ref: z.string().trim().max(400).optional(), review: z.string().trim().max(600).optional() };

export const quizOptionSchema = z.object({
  text,
  correct: z.boolean().optional().default(false),
  why: text,
});

export const choiceQuestionSchema = z
  .object({
    id: quizId,
    type: z.enum(["single", "http", "case", "output"]),
    level,
    ...followUp,
    question: text,
    scenario: z.string().trim().max(4000).optional(),
    code: z.string().max(4000).optional(),
    lang: z.string().max(20).optional(),
    options: z.array(quizOptionSchema).min(2).max(6),
    explanation: z.string().trim().max(4000).optional(),
  })
  .refine((q) => q.options.filter((o) => o.correct).length === 1, { message: "Tepat satu opsi harus bertanda correct: true" })
  .refine((q) => q.type !== "http" || !!q.code, { message: "Soal type http wajib memiliki `code` (pesan HTTP statis)" })
  .refine((q) => q.type !== "output" || !!q.code, { message: "Soal type output wajib memiliki `code` (output terminal)" })
  .refine((q) => q.type !== "case" || !!q.scenario, { message: "Soal type case wajib memiliki `scenario`" });

export const trueFalseQuestionSchema = z.object({
  id: quizId,
  type: z.literal("truefalse"),
  level,
  ...followUp,
  statement: text,
  code: z.string().max(4000).optional(),
  lang: z.string().max(20).optional(),
  answer: z.boolean(),
  explanation: text,
});

export const matchingQuestionSchema = z
  .object({
    id: quizId,
    type: z.literal("matching"),
    level,
    ...followUp,
    question: text,
    pairs: z
      .array(z.object({ left: z.string().trim().min(1).max(300), right: z.string().trim().min(1).max(500) }))
      .min(2)
      .max(8),
    explanation: text,
  })
  .refine((q) => new Set(q.pairs.map((p) => p.right)).size === q.pairs.length, { message: "Setiap pasangan kanan harus unik" });

/** Soal praktik: peserta mengerjakan dataset lalu mengisi hasilnya. `accept` = daftar jawaban yang diterima. */
export const inputQuestionSchema = z.object({
  id: quizId,
  type: z.literal("input"),
  level,
  ...followUp,
  question: text,
  scenario: z.string().trim().max(4000).optional(),
  code: z.string().max(4000).optional(),
  lang: z.string().max(20).optional(),
  accept: z.array(z.coerce.string().trim().min(1).max(300)).min(1).max(12),
  hint: z.string().trim().max(600).optional(),
  explanation: text,
});

/** Soal menjelaskan kembali: tidak ada penilaian otomatis; peserta membandingkan dengan contoh jawaban & rubrik. */
export const explainQuestionSchema = z.object({
  id: quizId,
  type: z.literal("explain"),
  level,
  ...followUp,
  question: text,
  model: text,
  rubric: z.array(text).min(2).max(8),
});

export const quizQuestionSchema = z.union([choiceQuestionSchema, trueFalseQuestionSchema, matchingQuestionSchema, inputQuestionSchema, explainQuestionSchema]);

/** Normalisasi jawaban isian: spasi berlebih & huruf besar/kecil tidak memengaruhi hasil. */
export function normalizeInput(s: string): string {
  return s.trim().replace(/\s+/g, " ").toLowerCase();
}

export function isInputCorrect(accept: readonly string[], value: string): boolean {
  const v = normalizeInput(value);
  return v.length > 0 && accept.some((a) => normalizeInput(a) === v);
}

export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type ChoiceQuestion = z.infer<typeof choiceQuestionSchema>;
export type TrueFalseQuestion = z.infer<typeof trueFalseQuestionSchema>;
export type MatchingQuestion = z.infer<typeof matchingQuestionSchema>;
export type InputQuestion = z.infer<typeof inputQuestionSchema>;
export type ExplainQuestion = z.infer<typeof explainQuestionSchema>;

export const QUIZ_TYPE_LABEL: Record<QuizQuestion["type"], string> = {
  single: "Pilihan ganda",
  http: "Interpretasi HTTP",
  case: "Studi kasus desain",
  truefalse: "Benar / Salah",
  matching: "Mencocokkan konsep",
  output: "Interpretasi output",
  input: "Praktik (isian)",
  explain: "Jelaskan kembali",
};

/** Jawaban yang disimpan: indeks opsi (pilihan ganda), boolean (benar/salah), daftar jawaban kanan (matching), atau teks (isian & penjelasan). */
export const quizAnswerSchema = z.object({
  answer: z.union([z.number().int().min(0).max(10), z.boolean(), z.array(z.string().max(500)).max(10), z.string().max(4000)]),
  correct: z.boolean(),
  answeredAt: z.string().min(1).max(64),
});
export const quizAnswersSchema = z.record(z.string().max(80), quizAnswerSchema);
export type QuizAnswer = z.infer<typeof quizAnswerSchema>;
export type QuizAnswers = z.infer<typeof quizAnswersSchema>;

/** PRNG kecil (mulberry32) — urutan acak yang sama di server & client (tanpa hydration mismatch). */
function seeded(seedText: string) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const rand = seeded(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
