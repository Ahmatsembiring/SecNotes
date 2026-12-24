import { z } from "zod";
import type { Calc } from "./engine";

/** Skema `lab.json` — satu paket praktik (lab modul, proyek akhir, atau pendalaman). */
const str = z.string().trim().min(1);

export const DATA_SETS = ["utama", "varian", "contoh"] as const;
export type DataSet = (typeof DATA_SETS)[number];
export const DATA_SET_LABEL: Record<DataSet, string> = {
  utama: "Soal utama",
  varian: "Soal varian (coba lagi)",
  contoh: "Data contoh walkthrough",
};

export const labFileSchema = z.object({
  name: str.regex(/^[\w.-]+(\/[\w.-]+)*$/),
  title: str,
  description: str,
  timeFields: z.array(str).default([]),
  fields: z.record(str, str).default({}),
});

export const labTaskSchema = z
  .object({
    id: str.regex(/^t\d+$/),
    label: str,
    help: str.optional(),
    type: z.enum(["number", "set", "order", "text", "choice", "time"]),
    unit: str.optional(),
    tolerance: z.number().min(0).optional(),
    options: z.array(str).min(2).optional(),
    calc: z.custom<Calc>((v) => !!v && typeof v === "object" && "file" in v && "agg" in v, "calc wajib memiliki file dan agg"),
  })
  .refine((t) => t.type !== "choice" || !!t.options, { message: "Soal choice wajib memiliki options" });

export const labPromptSchema = z.object({ id: str.regex(/^p\d+$/), label: str, help: str.optional(), maxWords: z.number().int().positive().optional() });

export const labSchema = z.object({
  id: str.regex(/^(BT|PRO|SP)-[A-Z0-9]+$/),
  kind: z.enum(["lab", "proyek", "pendalaman"]),
  module: str.optional(),
  level: z.enum(["A", "B", "C", "D", "E", "F", "Akhir", "Spesialisasi"]),
  order: z.number(),
  title: str,
  question: str,
  readMinutes: z.number().int().positive(),
  practiceMinutes: z.number().int().positive(),
  tools: z.array(str).min(1),
  os: z.array(str).min(1),
  mode: z.enum(["ringan", "pendalaman"]),
  install: z.enum(["tanpa instalasi", "opsional", "wajib"]),
  prerequisites: z.array(str).default([]),
  article: str.optional(),
  files: z.array(labFileSchema).min(1),
  tasks: z.array(labTaskSchema).min(1),
  prompts: z.array(labPromptSchema).min(1),
  tested: str,
});
export type LabDef = z.infer<typeof labSchema>;
export type LabTask = z.infer<typeof labTaskSchema>;
export type LabFile = z.infer<typeof labFileSchema>;

/** Kolom baku lembar kerja — sama untuk semua paket (lihat worksheet.md). */
export const COMMON_PROMPTS: { id: string; label: string; help: string }[] = [
  { id: "k1", label: "Bukti yang dipakai (ID, waktu, sumber)", help: "Satu bukti per baris: ID · waktu beserta zona · berkas asal · apa yang ditunjukkan." },
  { id: "k2", label: "Asumsi dan hal yang belum diketahui", help: "Pisahkan yang Anda anggap benar dari yang memang belum ada datanya." },
  { id: "k3", label: "Hipotesis dan alternatifnya", help: "Minimal dua. Sebutkan bukti yang akan menyangkal masing-masing." },
  { id: "k4", label: "Tingkat keyakinan dan alasannya", help: "Rendah, sedang, atau tinggi — sertakan apa yang akan mengubahnya." },
];

// ---------------------------------------------------------------- progres
const setProgress = z.object({
  answers: z.record(z.string().max(8), z.string().max(4000)).default({}),
  /** ID soal yang benar pada pemeriksaan terakhir. */
  correct: z.array(z.string().max(8)).max(60).default([]),
  checkedAt: z.string().max(64).optional(),
  passedAt: z.string().max(64).optional(),
});
export const labProgressSchema = z.object({
  startedAt: z.string().max(64),
  updatedAt: z.string().max(64),
  sets: z.partialRecord(z.enum(DATA_SETS), setProgress).default({}),
  notes: z.record(z.string().max(8), z.string().max(20_000)).default({}),
  hints: z.number().int().min(0).max(3).default(0),
  solutionOpenedAt: z.string().max(64).optional(),
  practicedAt: z.string().max(64).optional(),
  reviewRequestedAt: z.string().max(64).optional(),
  /** Hasil ulasan manusia yang dicatat sendiri oleh peserta. */
  review: z.object({ score: z.number().min(0).max(100), reviewer: z.string().max(200), at: z.string().max(64) }).optional(),
});
export const labsProgressSchema = z.record(z.string().max(32), labProgressSchema);
export type LabProgress = z.infer<typeof labProgressSchema>;
export type LabsProgress = z.infer<typeof labsProgressSchema>;

export type LabStatus = "belum" | "dikerjakan" | "praktik selesai" | "lulus otomatis" | "menunggu ulasan" | "sudah diulas";

export function labStatus(p: LabProgress | undefined): LabStatus {
  if (!p) return "belum";
  if (p.review) return "sudah diulas";
  if (p.reviewRequestedAt) return "menunggu ulasan";
  if (p.sets.utama?.passedAt || p.sets.varian?.passedAt) return "lulus otomatis";
  if (p.practicedAt) return "praktik selesai";
  return "dikerjakan";
}
