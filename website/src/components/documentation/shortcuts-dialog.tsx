"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";

export const READER_SHORTCUTS: [string[], string][] = [
  [["Ctrl", "K"], "Buka pencarian (⌘K di macOS)"],
  [["/"], "Buka pencarian"],
  [["["], "Artikel sebelumnya"],
  [["]"], "Artikel berikutnya"],
  [["B"], "Tambah/hapus bookmark"],
  [["M"], "Tandai selesai / belum"],
  [["N"], "Buka catatan pribadi"],
  [["F"], "Focus mode"],
  [["T"], "Daftar isi (layar kecil)"],
  [["+"], "Perbesar teks"],
  [["-"], "Perkecil teks"],
  [["Esc"], "Keluar focus mode"],
  [["?"], "Tampilkan daftar shortcut"],
];

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Shortcut huruf tidak aktif saat mengetik di kolom input.</DialogDescription>
        </DialogHeader>
        <ul className="divide-y divide-border text-sm">
          {READER_SHORTCUTS.map(([keys, label]) => (
            <li key={label} className="flex items-center justify-between py-2">
              <span>{label}</span>
              <span className="flex gap-1">
                {keys.map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
