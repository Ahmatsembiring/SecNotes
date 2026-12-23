"use client";

import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

/** Tabel: scroll horizontal di wadahnya sendiri + opsi tampilan layar penuh. */
export function TableBlock({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="group/table relative">
      <div className="doc-table-scroll thin-scroll" tabIndex={0} role="region" aria-label="Tabel (dapat digeser horizontal)">
        <table className="doc-table">{children}</table>
      </div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="no-print absolute -top-3 right-2 flex items-center gap-1 rounded-md border border-border bg-surface px-1.5 py-1 text-[11px] text-muted opacity-0 shadow-sm transition-opacity hover:text-fg focus-visible:opacity-100 group-hover/table:opacity-100 max-md:opacity-100"
        aria-label="Perbesar tabel"
      >
        <Maximize2 className="size-3" /> <span className="max-sm:hidden">Perbesar</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="doc-table-fullscreen h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] grid-rows-[auto_1fr] p-4 sm:p-6" aria-describedby={undefined}>
          <DialogTitle className="text-sm">Tampilan tabel penuh</DialogTitle>
          <div className="doc-prose thin-scroll min-h-0 overflow-auto" style={{ fontSize: "16px" }}>
            <div className="doc-table-scroll">
              <table className="doc-table">{children}</table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
