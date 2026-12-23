"use client";

import { useEffect, useRef } from "react";

export function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

/**
 * Daftarkan shortcut keyboard sederhana. Kunci: "mod+k" (Ctrl/Cmd), "shift+?",
 * atau satu karakter ("f", "[", "]"). Shortcut tanpa modifier diabaikan saat
 * fokus di input/textarea.
 */
export function useHotkeys(map: Record<string, (e: KeyboardEvent) => void>, enabled = true) {
  const ref = useRef(map);
  useEffect(() => {
    ref.current = map;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      for (const [combo, fn] of Object.entries(ref.current)) {
        const parts = combo.toLowerCase().split("+");
        const key = parts.pop()!;
        const needMod = parts.includes("mod");
        const needAlt = parts.includes("alt");
        if (needMod !== mod || needAlt !== e.altKey) continue;
        if (e.key.toLowerCase() !== key) continue;
        if (!needMod && isTypingTarget(e.target)) continue;
        e.preventDefault();
        fn(e);
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
