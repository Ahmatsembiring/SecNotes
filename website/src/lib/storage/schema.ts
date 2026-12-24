import { z } from "zod";
import { quizAnswersSchema } from "@/lib/quiz/schema";
import { labsProgressSchema } from "@/lib/blue/schema";

const iso = z.string().min(1).max(64);
const docId = z.string().min(1).max(512);
const anchor = z.string().max(256).optional();

export const progressEntrySchema = z.object({
  status: z.enum(["in-progress", "completed"]),
  firstOpenedAt: iso,
  lastOpenedAt: iso,
  completedAt: iso.optional(),
  scrollRatio: z.number().min(0).max(1).optional(),
});
export const progressSchema = z.record(docId, progressEntrySchema);

export const historyEntrySchema = z.object({ docId, openedAt: iso });
export const historySchema = z.array(historyEntrySchema).max(500);

export const bookmarkSchema = z.object({ docId, createdAt: iso, anchor, heading: z.string().max(300).optional() });
export const bookmarksSchema = z.array(bookmarkSchema).max(2000);

export const noteSchema = z.object({
  id: z.string().min(1).max(64),
  docId,
  anchor,
  heading: z.string().max(300).optional(),
  content: z.string().max(50_000),
  createdAt: iso,
  updatedAt: iso,
});
export const notesSchema = z.array(noteSchema).max(5000);

export const FONT_SIZES = [15, 16, 17, 18, 19, 20] as const;
export const prefsSchema = z.object({
  fontSize: z.number().int().min(14).max(22).default(17),
  codeWrap: z.boolean().default(false),
  lineNumbers: z.boolean().default(false),
  sidebarCollapsed: z.boolean().default(false),
  focusMode: z.boolean().default(false),
});

export const recentSearchesSchema = z.array(z.string().max(200)).max(20);

export type ProgressEntry = z.infer<typeof progressEntrySchema>;
export type ProgressMap = z.infer<typeof progressSchema>;
export type HistoryEntry = z.infer<typeof historyEntrySchema>;
export type Bookmark = z.infer<typeof bookmarkSchema>;
export type Note = z.infer<typeof noteSchema>;
export type Prefs = z.infer<typeof prefsSchema>;

export const DEFAULT_PREFS: Prefs = { fontSize: 17, codeWrap: false, lineNumbers: false, sidebarCollapsed: false, focusMode: false };

export const simProgressSchema = z.record(z.string().max(40), z.string().max(64));
export type SimProgress = z.infer<typeof simProgressSchema>;

/** Format file ekspor/impor progres. */
export const exportSchema = z.object({
  app: z.literal("secnotes"),
  version: z.literal(1),
  exportedAt: iso,
  progress: progressSchema,
  history: historySchema.default([]),
  bookmarks: bookmarksSchema.default([]),
  notes: notesSchema.default([]),
  /** Jawaban kuis (ditambahkan setelah versi awal; file ekspor lama tetap valid). */
  quiz: quizAnswersSchema.default({}),
  /** Lembar kerja & status lab Blue Team (opsional agar ekspor lama tetap valid). */
  labs: labsProgressSchema.default({}),
  /** Latihan simulator terminal OS Security yang sudah selesai: id tugas → waktu. */
  sim: simProgressSchema.default({}),
});
export type ExportData = z.infer<typeof exportSchema>;
