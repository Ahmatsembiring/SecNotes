"use client";

import { useState } from "react";
import { NotebookPen, Pencil, Trash2 } from "lucide-react";
import type { TocItem } from "@/types/content";
import { useNotes } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { addNote, deleteNote, updateNote } from "@/lib/storage/actions";
import { relativeTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

/** Form catatan: isi + tautan opsional ke heading dokumen. */
export function NoteForm({
  toc,
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Simpan catatan",
}: {
  toc: TocItem[];
  initial?: { content: string; anchor?: string };
  onSubmit: (v: { content: string; anchor?: string; heading?: string }) => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [content, setContent] = useState(initial?.content ?? "");
  const [anchor, setAnchor] = useState(initial?.anchor ?? "");
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!content.trim()) return;
        const heading = toc.find((t) => t.id === anchor)?.text;
        onSubmit({ content: content.trim(), anchor: anchor || undefined, heading });
        if (!initial) {
          setContent("");
        }
      }}
    >
      <label className="block text-xs font-medium text-muted" htmlFor="note-anchor">
        Kaitkan ke heading (opsional)
      </label>
      <select
        id="note-anchor"
        value={anchor}
        onChange={(e) => setAnchor(e.target.value)}
        className="h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm text-fg"
      >
        <option value="">— Seluruh dokumen —</option>
        {toc.map((t) => (
          <option key={t.id} value={t.id}>
            {"\u00a0\u00a0".repeat(Math.max(0, t.level - 1))}
            {t.text.length > 70 ? t.text.slice(0, 70) + "…" : t.text}
          </option>
        ))}
      </select>
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Tulis catatan pribadi (Markdown sederhana didukung saat ekspor)…"
        aria-label="Isi catatan"
        data-testid="note-input"
        maxLength={50000}
      />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Batal
          </Button>
        )}
        <Button type="submit" size="sm" disabled={!content.trim()} data-testid="note-save">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function NotesPanel({ docId, toc }: { docId: string; toc: TocItem[] }) {
  const notes = useNotes();
  const mounted = useMounted();
  const [editing, setEditing] = useState<string | null>(null);
  const mine = mounted ? notes.filter((n) => n.docId === docId) : [];

  return (
    <div className="space-y-5 p-4">
      <NoteForm toc={toc} onSubmit={(v) => addNote({ docId, ...v })} />
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Catatan di dokumen ini ({mine.length})</p>
        {mine.length === 0 && (
          <p className="flex items-center gap-2 rounded-lg border border-dashed border-border p-4 text-xs text-muted">
            <NotebookPen className="size-4" /> Belum ada catatan. Catatan disimpan di browser ini dan tidak mengubah file dokumentasi.
          </p>
        )}
        <ul className="space-y-2">
          {mine.map((n) => (
            <li key={n.id} className="rounded-lg border border-border bg-surface p-3" data-testid="note-item">
              {editing === n.id ? (
                <NoteForm
                  toc={toc}
                  initial={{ content: n.content, anchor: n.anchor }}
                  submitLabel="Perbarui"
                  onCancel={() => setEditing(null)}
                  onSubmit={(v) => {
                    updateNote(n.id, v);
                    setEditing(null);
                  }}
                />
              ) : (
                <>
                  {n.heading && n.anchor && (
                    <a href={`#${n.anchor}`} className="mb-1 block truncate text-xs font-medium text-link hover:underline">
                      # {n.heading}
                    </a>
                  )}
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{n.content}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
                    <span>{relativeTime(n.updatedAt)}</span>
                    <span className="flex gap-1">
                      <button type="button" onClick={() => setEditing(n.id)} className="rounded p-1 hover:bg-surface-2 hover:text-fg" aria-label="Edit catatan">
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => confirm("Hapus catatan ini?") && deleteNote(n.id)}
                        className="rounded p-1 hover:bg-surface-2 hover:text-danger"
                        aria-label="Hapus catatan"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </span>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
