"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Minimize2, PanelLeft, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TocItem, TrackId } from "@/types/content";
import { SiteHeader } from "@/components/layout/site-header";
import { trackStyle } from "@/components/layout/track-style";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/hooks/use-learning";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { setCompleted, toggleBookmark } from "@/lib/storage/actions";
import { progressStore } from "@/lib/storage/stores";
import { DocSidebar } from "./doc-sidebar";
import { TableOfContents } from "./toc";
import { NotesPanel } from "./notes-panel";
import { ReadingProgressBar } from "./reading-progress-bar";
import { DocTracker } from "./doc-tracker";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { ReaderContext } from "./reader-context";

export function ReaderShell({
  docId,
  trackId,
  toc,
  prevHref,
  nextHref,
  children,
}: {
  docId: string;
  trackId: TrackId;
  toc: TocItem[];
  prevHref?: string;
  nextHref?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [prefs, updatePrefs] = usePrefs();
  const [navOpen, setNavOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const focus = prefs.focusMode;
  const collapsed = prefs.sidebarCollapsed;
  const style = trackStyle[trackId];

  const toggleFocus = useCallback(() => updatePrefs({ focusMode: !focus }), [focus, updatePrefs]);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      updatePrefs({ focusMode: true });
      void document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, [updatePrefs]);

  // keluar fullscreen (Esc bawaan browser) → keluar focus mode juga
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) updatePrefs({ focusMode: false });
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, [updatePrefs]);

  // focus mode hanya berlaku di halaman reader
  useEffect(() => {
    document.documentElement.dataset.focus = focus ? "true" : "false";
    return () => {
      delete document.documentElement.dataset.focus;
    };
  }, [focus]);

  useHotkeys({
    "[": () => prevHref && router.push(prevHref),
    "]": () => nextHref && router.push(nextHref),
    b: () => toggleBookmark(docId),
    m: () => setCompleted(docId, progressStore.get()[docId]?.status !== "completed"),
    n: () => setNotesOpen(true),
    f: toggleFocus,
    t: () => setTocOpen(true),
    "?": () => setShortcutsOpen(true),
    "+": () => updatePrefs({ fontSize: Math.min(22, prefs.fontSize + 1) }),
    "=": () => updatePrefs({ fontSize: Math.min(22, prefs.fontSize + 1) }),
    "-": () => updatePrefs({ fontSize: Math.max(14, prefs.fontSize - 1) }),
    escape: () => focus && !document.fullscreenElement && updatePrefs({ focusMode: false }),
  });

  return (
    <ReaderContext.Provider
      value={{
        openNotes: () => setNotesOpen(true),
        openToc: () => setTocOpen(true),
        openShortcuts: () => setShortcutsOpen(true),
        focusMode: focus,
        toggleFocus,
        toggleFullscreen,
      }}
    >
      <ReadingProgressBar colorClass={style.bar} />
      <DocTracker docId={docId} />
      {!focus && (
        <SiteHeader
          leading={
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setNavOpen(true)} aria-label="Buka navigasi dokumentasi" data-testid="doc-nav-open">
              <PanelLeft />
            </Button>
          }
        />
      )}

      {focus && (
        <div className="no-print fixed right-3 top-3 z-50 flex gap-1 rounded-lg border border-border bg-surface/90 p-1 shadow-lg backdrop-blur">
          <Button variant="ghost" size="sm" onClick={toggleFocus} data-testid="exit-focus">
            <Minimize2 /> Keluar focus mode
          </Button>
        </div>
      )}

      <div className={cn("mx-auto flex w-full max-w-[100rem]", focus && "max-w-none")}>
        {/* Sidebar kiri (desktop) */}
        {!focus && !collapsed && (
          <aside
            className="no-print sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] w-[17.5rem] shrink-0 border-r border-border lg:block"
            aria-label="Navigasi dokumentasi"
          >
            <DocSidebar activeDocId={docId} trackId={trackId} onCollapse={() => updatePrefs({ sidebarCollapsed: true })} />
          </aside>
        )}
        {!focus && collapsed && (
          <div className="no-print sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] shrink-0 border-r border-border px-1.5 py-3 lg:block">
            <Button variant="ghost" size="icon-sm" onClick={() => updatePrefs({ sidebarCollapsed: false })} aria-label="Tampilkan sidebar" title="Tampilkan sidebar">
              <PanelLeftOpen />
            </Button>
          </div>
        )}

        <main id="main-content" className="print-full min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-8 lg:pt-8">
          <div className={cn("mx-auto w-full", focus ? "max-w-[50rem] pt-8" : "max-w-[52rem]")}>{children}</div>
        </main>

        {/* TOC kanan (desktop lebar) */}
        {!focus && (
          <aside
            className="no-print sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] w-[16rem] shrink-0 py-8 pr-5 xl:block"
            aria-label="Daftar isi"
          >
            <TableOfContents items={toc} />
          </aside>
        )}
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" title="Navigasi dokumentasi" className="w-[min(20rem,88vw)]">
          <DocSidebar activeDocId={docId} trackId={trackId} onNavigate={() => setNavOpen(false)} />
        </SheetContent>
      </Sheet>
      <Sheet open={tocOpen} onOpenChange={setTocOpen}>
        <SheetContent side="right" title="Di halaman ini">
          <div className="h-full p-4">
            <TableOfContents items={toc} onNavigate={() => setTocOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={notesOpen} onOpenChange={setNotesOpen}>
        <SheetContent side="right" title="Catatan pribadi" className="w-[min(26rem,92vw)]">
          <NotesPanel docId={docId} toc={toc} />
        </SheetContent>
      </Sheet>
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </ReaderContext.Provider>
  );
}
