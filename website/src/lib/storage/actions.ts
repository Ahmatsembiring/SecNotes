"use client";

import type { ExportData, Note } from "./schema";
import { exportSchema } from "./schema";
import { bookmarksStore, historyStore, labsStore, notesStore, progressStore, quizStore, recentSearchesStore, simStore } from "./stores";
import type { QuizAnswer } from "@/lib/quiz/schema";

const now = () => new Date().toISOString();
const HISTORY_LIMIT = 200;

// ----------------------------- Progress -----------------------------------
export function markOpened(docId: string) {
  const t = now();
  progressStore.set((p) => {
    const prev = p[docId];
    return { ...p, [docId]: prev ? { ...prev, lastOpenedAt: t } : { status: "in-progress", firstOpenedAt: t, lastOpenedAt: t } };
  });
  historyStore.set((h) => {
    // gabungkan kunjungan beruntun ke dokumen yang sama
    if (h[0]?.docId === docId && Date.now() - new Date(h[0].openedAt).getTime() < 30 * 60 * 1000) {
      return [{ docId, openedAt: t }, ...h.slice(1)];
    }
    return [{ docId, openedAt: t }, ...h].slice(0, HISTORY_LIMIT);
  });
}

export function setCompleted(docId: string, completed: boolean) {
  const t = now();
  progressStore.set((p) => {
    const prev = p[docId] ?? { status: "in-progress" as const, firstOpenedAt: t, lastOpenedAt: t };
    return {
      ...p,
      [docId]: completed
        ? { ...prev, status: "completed", completedAt: t }
        : { ...prev, status: "in-progress", completedAt: undefined },
    };
  });
}

export function saveScroll(docId: string, ratio: number) {
  const r = Math.max(0, Math.min(1, Math.round(ratio * 1000) / 1000));
  const prev = progressStore.get()[docId];
  if (!prev || prev.scrollRatio === r) return;
  progressStore.set((p) => ({ ...p, [docId]: { ...p[docId]!, scrollRatio: r } }));
}

export function resetProgress() {
  progressStore.reset();
  historyStore.reset();
}

// ----------------------------- Bookmarks ----------------------------------
export function toggleBookmark(docId: string): boolean {
  const exists = bookmarksStore.get().some((b) => b.docId === docId && !b.anchor);
  if (exists) bookmarksStore.set((b) => b.filter((x) => !(x.docId === docId && !x.anchor)));
  else bookmarksStore.set((b) => [{ docId, createdAt: now() }, ...b]);
  return !exists;
}

export function removeBookmark(docId: string, anchor?: string) {
  bookmarksStore.set((b) => b.filter((x) => !(x.docId === docId && (x.anchor ?? "") === (anchor ?? ""))));
}

// ----------------------------- Notes --------------------------------------
function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function addNote(input: { docId: string; content: string; anchor?: string; heading?: string }): Note {
  const t = now();
  const note: Note = { id: newId(), createdAt: t, updatedAt: t, ...input, content: input.content.trim() };
  notesStore.set((n) => [note, ...n]);
  return note;
}

export function updateNote(id: string, patch: Partial<Pick<Note, "content" | "anchor" | "heading">>) {
  notesStore.set((n) => n.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: now() } : x)));
}

export function deleteNote(id: string) {
  notesStore.set((n) => n.filter((x) => x.id !== id));
}

// ----------------------------- Recent searches ----------------------------
export function pushRecentSearch(q: string) {
  const v = q.trim();
  if (v.length < 2) return;
  recentSearchesStore.set((r) => [v, ...r.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 8));
}

export function clearRecentSearches() {
  recentSearchesStore.reset();
}

// ----------------------------- Quiz ---------------------------------------
export function saveQuizAnswer(id: string, answer: QuizAnswer["answer"], correct: boolean) {
  quizStore.set((q) => ({ ...q, [id]: { answer, correct, answeredAt: now() } }));
}

export function clearQuizAnswers(ids: string[]) {
  const drop = new Set(ids);
  quizStore.set((q) => Object.fromEntries(Object.entries(q).filter(([k]) => !drop.has(k))));
}

/** Tandai latihan simulator terminal selesai (waktu pertama dipertahankan). */
export function completeSimTask(id: string) {
  if (!simStore.get()[id]) simStore.set((s) => ({ ...s, [id]: now() }));
}

// ----------------------------- Export / Import ----------------------------
export function buildExport(): ExportData {
  return {
    app: "secnotes",
    version: 1,
    exportedAt: now(),
    progress: progressStore.get(),
    history: historyStore.get(),
    bookmarks: bookmarksStore.get(),
    notes: notesStore.get(),
    quiz: quizStore.get(),
    labs: labsStore.get(),
    sim: simStore.get(),
  };
}

export type ImportResult = { ok: true; summary: string } | { ok: false; error: string };

export function parseImport(text: string): { ok: true; data: ExportData } | { ok: false; error: string } {
  if (text.length > 10 * 1024 * 1024) return { ok: false, error: "File terlalu besar (maks. 10 MB)." };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "File bukan JSON yang valid." };
  }
  const parsed = exportSchema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: `Format tidak sesuai${issue ? ` pada "${issue.path.join(".") || "root"}": ${issue.message}` : "."}` };
  }
  return { ok: true, data: parsed.data };
}

export function applyImport(data: ExportData) {
  progressStore.set(data.progress);
  historyStore.set(data.history);
  bookmarksStore.set(data.bookmarks);
  notesStore.set(data.notes);
  quizStore.set(data.quiz);
  labsStore.set(data.labs);
  simStore.set(data.sim);
}
