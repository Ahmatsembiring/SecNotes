"use client";

import { labsStore } from "@/lib/storage/stores";
import type { DataSet, LabProgress } from "./schema";

const now = () => new Date().toISOString();

export function emptyProgress(): LabProgress {
  const t = now();
  return { startedAt: t, updatedAt: t, sets: {}, notes: {}, hints: 0 };
}

export function patchLab(id: string, fn: (p: LabProgress) => LabProgress) {
  labsStore.set((all) => ({ ...all, [id]: { ...fn(all[id] ?? emptyProgress()), updatedAt: now() } }));
}

export function setAnswer(id: string, set: DataSet, task: string, value: string) {
  patchLab(id, (p) => {
    const s = p.sets[set] ?? { answers: {}, correct: [] };
    // jawaban yang diubah harus diperiksa ulang, jadi tanda benarnya dicabut
    return { ...p, sets: { ...p.sets, [set]: { ...s, answers: { ...s.answers, [task]: value.slice(0, 4000) }, correct: s.correct.filter((t) => t !== task) } } };
  });
}

export function setNote(id: string, prompt: string, value: string) {
  patchLab(id, (p) => ({ ...p, notes: { ...p.notes, [prompt]: value.slice(0, 20_000) } }));
}

export function recordCheck(id: string, set: DataSet, correct: string[], total: number) {
  patchLab(id, (p) => {
    const s = p.sets[set] ?? { answers: {}, correct: [] };
    const passed = correct.length === total && set !== "contoh";
    return { ...p, sets: { ...p.sets, [set]: { ...s, correct, checkedAt: now(), passedAt: s.passedAt ?? (passed ? now() : undefined) } } };
  });
}

export function resetLab(id: string) {
  labsStore.set((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== id)));
}
