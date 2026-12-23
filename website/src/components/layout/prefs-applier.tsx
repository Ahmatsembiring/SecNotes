"use client";

import { useEffect } from "react";
import { usePrefs } from "@/hooks/use-learning";

/** Terapkan preferensi ukuran font artikel ke <html> (variabel CSS). */
export function PrefsApplier() {
  const [prefs] = usePrefs();
  useEffect(() => {
    document.documentElement.style.setProperty("--article-font-size", `${prefs.fontSize}px`);
  }, [prefs.fontSize]);
  return null;
}
