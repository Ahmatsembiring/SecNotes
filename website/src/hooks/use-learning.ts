"use client";

import { useCallback } from "react";
import { DEFAULT_PREFS, type Prefs } from "@/lib/storage/schema";
import { useStore } from "@/lib/storage/store";
import {
  bookmarksStore,
  EMPTY_BOOKMARKS,
  EMPTY_HISTORY,
  EMPTY_NOTES,
  EMPTY_PROGRESS,
  EMPTY_SEARCHES,
  historyStore,
  notesStore,
  prefsStore,
  progressStore,
  recentSearchesStore,
  quizStore,
  EMPTY_QUIZ,
  EMPTY_LABS,
  labsStore,
  simStore,
  EMPTY_SIM,
} from "@/lib/storage/stores";

export const useProgress = () => useStore(progressStore, EMPTY_PROGRESS);
export const useHistory = () => useStore(historyStore, EMPTY_HISTORY);
export const useBookmarks = () => useStore(bookmarksStore, EMPTY_BOOKMARKS);
export const useNotes = () => useStore(notesStore, EMPTY_NOTES);
export const useRecentSearches = () => useStore(recentSearchesStore, EMPTY_SEARCHES);
export const useLabs = () => useStore(labsStore, EMPTY_LABS);
export const useSimProgress = () => useStore(simStore, EMPTY_SIM);
export const useQuizAnswers = () => useStore(quizStore, EMPTY_QUIZ);

export function usePrefs(): [Prefs, (patch: Partial<Prefs>) => void] {
  const prefs = useStore(prefsStore, DEFAULT_PREFS);
  const update = useCallback((patch: Partial<Prefs>) => prefsStore.set((p) => ({ ...p, ...patch })), []);
  return [prefs, update];
}

export function useIsBookmarked(docId: string): boolean {
  const bookmarks = useBookmarks();
  return bookmarks.some((b) => b.docId === docId && !b.anchor);
}
