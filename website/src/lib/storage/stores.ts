"use client";

import {
  bookmarksSchema,
  DEFAULT_PREFS,
  historySchema,
  notesSchema,
  prefsSchema,
  progressSchema,
  recentSearchesSchema,
  simProgressSchema,
  type Bookmark,
  type HistoryEntry,
  type Note,
  type Prefs,
  type ProgressMap,
  type SimProgress,
} from "./schema";
import { createLocalStore } from "./store";
import { quizAnswersSchema, type QuizAnswers } from "@/lib/quiz/schema";
import { labsProgressSchema, type LabsProgress } from "@/lib/blue/schema";

export const EMPTY_PROGRESS: ProgressMap = {};
export const EMPTY_HISTORY: HistoryEntry[] = [];
export const EMPTY_BOOKMARKS: Bookmark[] = [];
export const EMPTY_NOTES: Note[] = [];
export const EMPTY_SEARCHES: string[] = [];
export const EMPTY_QUIZ: QuizAnswers = {};
export const EMPTY_LABS: LabsProgress = {};
export const EMPTY_SIM: SimProgress = {};

export const progressStore = createLocalStore("progress", progressSchema, EMPTY_PROGRESS);
export const historyStore = createLocalStore("history", historySchema, EMPTY_HISTORY);
export const bookmarksStore = createLocalStore("bookmarks", bookmarksSchema, EMPTY_BOOKMARKS);
export const notesStore = createLocalStore("notes", notesSchema, EMPTY_NOTES);
export const prefsStore = createLocalStore<Prefs>("prefs", prefsSchema as never, DEFAULT_PREFS);
export const recentSearchesStore = createLocalStore("recent-searches", recentSearchesSchema, EMPTY_SEARCHES);
export const quizStore = createLocalStore("quiz", quizAnswersSchema, EMPTY_QUIZ);
export const labsStore = createLocalStore<LabsProgress>("labs", labsProgressSchema as never, EMPTY_LABS);
export const simStore = createLocalStore("os-sim", simProgressSchema, EMPTY_SIM);
