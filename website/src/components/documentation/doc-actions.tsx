"use client";

import {
  ALargeSmall,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Expand,
  Focus,
  Keyboard,
  ListTree,
  Minus,
  MoreHorizontal,
  NotebookPen,
  Plus,
  Printer,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useIsBookmarked, useNotes, usePrefs, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { setCompleted, toggleBookmark } from "@/lib/storage/actions";
import { useReader } from "./reader-context";

export function DocActions({ docId }: { docId: string }) {
  const mounted = useMounted();
  const progress = useProgress();
  const bookmarked = useIsBookmarked(docId);
  const notes = useNotes();
  const [prefs, updatePrefs] = usePrefs();
  const reader = useReader();
  const done = mounted && progress[docId]?.status === "completed";
  const isBm = mounted && bookmarked;
  const noteCount = mounted ? notes.filter((n) => n.docId === docId).length : 0;

  return (
    <div className="no-print flex flex-wrap items-center gap-1.5" data-testid="doc-actions">
      <Button
        variant={done ? "secondary" : "outline"}
        size="sm"
        onClick={() => setCompleted(docId, !done)}
        aria-pressed={done}
        className={cn(done && "border-success/40 text-success")}
        data-testid="mark-complete"
      >
        {done ? <CheckCircle2 /> : <Circle />}
        {done ? "Selesai" : "Tandai selesai"}
      </Button>
      <Tooltip content={isBm ? "Hapus bookmark (B)" : "Bookmark (B)"}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => toggleBookmark(docId)}
          aria-pressed={isBm}
          className={cn(isBm && "border-primary/40 text-primary")}
          data-testid="bookmark-toggle"
        >
          {isBm ? <BookmarkCheck /> : <Bookmark />}
          <span className="max-sm:sr-only">{isBm ? "Tersimpan" : "Bookmark"}</span>
        </Button>
      </Tooltip>
      <Tooltip content="Catatan pribadi (N)">
        <Button variant="outline" size="sm" onClick={reader.openNotes} data-testid="open-notes">
          <NotebookPen />
          <span className="max-sm:sr-only">Catatan{noteCount ? ` (${noteCount})` : ""}</span>
        </Button>
      </Tooltip>
      <Button variant="outline" size="sm" className="xl:hidden" onClick={reader.openToc} aria-label="Daftar isi" data-testid="open-toc">
        <ListTree />
        <span className="max-sm:sr-only">Daftar isi</span>
      </Button>
      <Tooltip content="Focus mode (F)">
        <Button variant="ghost" size="icon-sm" onClick={reader.toggleFocus} aria-pressed={reader.focusMode} aria-label="Focus mode" data-testid="focus-toggle">
          <Focus />
        </Button>
      </Tooltip>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Opsi baca lainnya" data-testid="reader-options">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="flex items-center gap-2">
            <ALargeSmall className="size-4" /> Ukuran teks: {prefs.fontSize}px
          </DropdownMenuLabel>
          <div className="flex items-center gap-1 px-2 pb-2">
            <Button variant="secondary" size="icon-sm" aria-label="Perkecil teks" onClick={() => updatePrefs({ fontSize: Math.max(14, prefs.fontSize - 1) })} disabled={prefs.fontSize <= 14}>
              <Minus />
            </Button>
            <input
              type="range"
              min={14}
              max={22}
              value={prefs.fontSize}
              onChange={(e) => updatePrefs({ fontSize: Number(e.target.value) })}
              aria-label="Ukuran teks artikel"
              className="flex-1 accent-[var(--primary)]"
            />
            <Button variant="secondary" size="icon-sm" aria-label="Perbesar teks" onClick={() => updatePrefs({ fontSize: Math.min(22, prefs.fontSize + 1) })} disabled={prefs.fontSize >= 22}>
              <Plus />
            </Button>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => updatePrefs({ codeWrap: !prefs.codeWrap })}>
            {prefs.codeWrap ? <CheckCircle2 /> : <Circle />} Word wrap code block (default)
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => updatePrefs({ lineNumbers: !prefs.lineNumbers })}>
            {prefs.lineNumbers ? <CheckCircle2 /> : <Circle />} Nomor baris code block (default)
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={reader.toggleFullscreen}>
            <Expand /> Fullscreen reading
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setTimeout(() => window.print(), 50)}>
            <Printer /> Cetak / simpan PDF
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={reader.openShortcuts}>
            <Keyboard /> Keyboard shortcuts
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/** Kartu di akhir artikel untuk menandai selesai. */
export function CompletionCard({ docId }: { docId: string }) {
  const mounted = useMounted();
  const progress = useProgress();
  const done = mounted && progress[docId]?.status === "completed";
  return (
    <div className="no-print flex flex-col items-start gap-3 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">{done ? "Dokumen ini sudah kamu tandai selesai." : "Sudah selesai membaca dokumen ini?"}</p>
        <p className="mt-0.5 text-sm text-muted">Status tersimpan di browser ini dan dihitung ke progress learning path.</p>
      </div>
      <Button variant={done ? "secondary" : "default"} onClick={() => setCompleted(docId, !done)} data-testid="mark-complete-bottom">
        {done ? <CheckCircle2 className="text-success" /> : <Circle />}
        {done ? "Batalkan status selesai" : "Tandai selesai"}
      </Button>
    </div>
  );
}
