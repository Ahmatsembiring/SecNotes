"use client";

import { useSyncExternalStore } from "react";
import type { z } from "zod";

const PREFIX = "secnotes:v1:";

export interface LocalStore<T> {
  key: string;
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  reset(): void;
  subscribe(cb: () => void): () => void;
  /** true bila nilai tersimpan rusak dan sudah dipulihkan ke default */
  wasRecovered(): boolean;
}

/**
 * Store LocalStorage tervalidasi:
 *  - JSON rusak / skema tidak cocok → kembali ke default (data lama dicadangkan)
 *  - LocalStorage tidak tersedia (mode privat, kuota penuh) → tetap jalan in-memory
 *  - sinkron antar-tab lewat event "storage"
 */
export function createLocalStore<T>(name: string, schema: z.ZodType<T>, fallback: T): LocalStore<T> {
  const key = PREFIX + name;
  let cache: T | undefined;
  let recovered = false;
  const listeners = new Set<() => void>();

  const read = (): T => {
    if (typeof window === "undefined") return fallback;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return fallback;
    }
    if (raw == null) return fallback;
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    } catch {
      /* JSON rusak */
    }
    recovered = true;
    try {
      window.localStorage.setItem(key + ":corrupt-backup", raw);
      window.localStorage.removeItem(key);
    } catch {
      /* abaikan */
    }
    console.warn(`[secnotes] Data "${name}" di LocalStorage rusak — dipulihkan ke default. Cadangan: ${key}:corrupt-backup`);
    return fallback;
  };

  const emit = () => listeners.forEach((l) => l());

  const store: LocalStore<T> = {
    key,
    get() {
      if (cache === undefined) cache = read();
      return cache;
    },
    set(next) {
      const value = typeof next === "function" ? (next as (p: T) => T)(store.get()) : next;
      cache = value;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        console.warn(`[secnotes] Gagal menyimpan "${name}":`, err);
      }
      emit();
    },
    reset() {
      cache = fallback;
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* abaikan */
      }
      emit();
    },
    subscribe(cb) {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) {
          cache = undefined;
          cb();
        }
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
    wasRecovered: () => recovered,
  };
  return store;
}

/** Hook baca store. Snapshot server = fallback → tidak ada hydration mismatch. */
export function useStore<T>(store: LocalStore<T>, fallback: T): T {
  return useSyncExternalStore(store.subscribe, store.get, () => fallback);
}
