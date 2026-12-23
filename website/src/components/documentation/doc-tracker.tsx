"use client";

import { useEffect, useRef, useState } from "react";
import { History, X } from "lucide-react";
import { markOpened, saveScroll } from "@/lib/storage/actions";
import { progressStore } from "@/lib/storage/stores";

function flashHeading(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("heading-flash");
  void el.offsetWidth;
  el.classList.add("heading-flash");
}

/**
 * Catat pembukaan dokumen, simpan posisi scroll (throttle), pulihkan posisi
 * terakhir saat dibuka lagi (kecuali URL membawa #anchor).
 */
export function DocTracker({ docId }: { docId: string }) {
  const [restored, setRestored] = useState<number | null>(null);
  const restoring = useRef(false);

  useEffect(() => {
    const saved = progressStore.get()[docId]?.scrollRatio;
    markOpened(docId);
    const hash = decodeURIComponent(location.hash.slice(1));
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (hash) {
      requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView();
        flashHeading(hash);
      });
    } else if (saved && saved > 0.02 && saved < 0.995) {
      restoring.current = true;
      // tunggu layout (font, tabel) stabil
      timer = setTimeout(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: saved * max });
        setRestored(saved);
        restoring.current = false;
      }, 120);
    }
    return () => clearTimeout(timer);
  }, [docId]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (restoring.current) return;
      clearTimeout(t);
      t = setTimeout(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0) saveScroll(docId, window.scrollY / max);
      }, 400);
    };
    const onHash = () => flashHeading(decodeURIComponent(location.hash.slice(1)));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHash);
    };
  }, [docId]);

  useEffect(() => {
    if (restored === null) return;
    const t = setTimeout(() => setRestored(null), 6000);
    return () => clearTimeout(t);
  }, [restored]);

  if (restored === null) return null;
  return (
    <div role="status" className="no-print fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 text-xs shadow-xl">
      <History className="size-3.5 text-primary" />
      <span>Melanjutkan dari posisi terakhir ({Math.round(restored * 100)}%)</span>
      <button type="button" className="text-link hover:underline" onClick={() => { window.scrollTo({ top: 0 }); setRestored(null); }}>
        Ke awal
      </button>
      <button type="button" onClick={() => setRestored(null)} aria-label="Tutup" className="text-muted hover:text-fg">
        <X className="size-3.5" />
      </button>
    </div>
  );
}
