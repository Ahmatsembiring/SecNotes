"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, NotebookPen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import type { TocItem } from "@/types/content";
import { useNotes } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { addNote, deleteNote, updateNote } from "@/lib/storage/actions";
import { formatDateTime } from "@/lib/format";
import { normalize } from "@/lib/search/engine";
import { notesToMarkdown } from "@/lib/notes-export";
import { cn } from "@/lib/utils";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { NoteForm } from "@/components/documentation/notes-panel";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function NotesClient({ tocs }: { tocs: Record<string, TocItem[]> }) {
  const { docs, byId } = useContent();
  const notes = useNotes();
  const mounted = useMounted();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newDoc, setNewDoc] = useState(docs[0]?.id ?? "");

  const filtered = useMemo(() => {
    const nq = normalize(q.trim());
    return notes.filter((n) => !nq || normalize(`${n.content} ${n.heading ?? ""} ${byId.get(n.docId)?.title ?? ""}`).includes(nq));
  }, [notes, q, byId]);

  const grouped = useMemo(() => {
    const order = new Map(docs.map((d, i) => [d.id, i]));
    const m = new Map<string, typeof filtered>();
    for (const n of filtered) m.set(n.docId, [...(m.get(n.docId) ?? []), n]);
    return [...m.entries()].sort((a, b) => (order.get(a[0]) ?? 1e9) - (order.get(b[0]) ?? 1e9));
  }, [filtered, docs]);

  const exportMd = () => {
    const md = notesToMarkdown(notes, docs);
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `secnotes-catatan-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!mounted) return <div className="h-40 animate-pulse rounded-xl bg-surface" />;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari isi catatan…" className="pl-9" aria-label="Cari catatan" data-testid="notes-search" />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setCreating(true)} data-testid="notes-new">
            <Plus /> Catatan baru
          </Button>
          <Button variant="secondary" size="sm" onClick={exportMd} disabled={!notes.length} data-testid="notes-export">
            <Download /> Ekspor Markdown
          </Button>
        </div>
      </div>

      {notes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="Belum ada catatan"
          description="Buat catatan dari halaman artikel (tombol Catatan atau tekan N), atau klik “Catatan baru”. Catatan tidak pernah mengubah file Markdown asli."
        />
      ) : grouped.length === 0 ? (
        <EmptyState icon={Search} title="Tidak ada catatan yang cocok" />
      ) : (
        <div className="space-y-6">
          {grouped.map(([docId, list]) => {
            const doc = byId.get(docId);
            const st = doc ? trackStyle[doc.track] : trackStyle.general;
            return (
              <section key={docId} className="rounded-2xl border border-border bg-surface" data-testid="notes-group">
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                  <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                    <st.icon className={cn("size-4 shrink-0", st.text)} />
                    <span className="truncate">{doc?.title ?? `${docId} (tidak ditemukan)`}</span>
                    <span className="shrink-0 font-normal text-muted">· {list.length}</span>
                  </h2>
                  {doc && (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={doc.href}>
                        Buka <ExternalLink />
                      </Link>
                    </Button>
                  )}
                </div>
                <ul className="divide-y divide-border">
                  {list.map((n) => (
                    <li key={n.id} className="px-4 py-3" data-testid="notes-item">
                      {editing === n.id ? (
                        <NoteForm
                          toc={tocs[docId] ?? []}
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
                          {n.heading && doc && (
                            <Link href={`${doc.href}#${n.anchor}`} className="mb-1 inline-block text-xs font-medium text-link hover:underline">
                              § {n.heading}
                            </Link>
                          )}
                          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{n.content}</p>
                          <div className="mt-2 flex items-center justify-between text-xs text-muted">
                            <span>Diperbarui {formatDateTime(n.updatedAt)}</span>
                            <span className="flex gap-1">
                              <Button variant="ghost" size="icon-sm" onClick={() => setEditing(n.id)} aria-label="Edit catatan">
                                <Pencil />
                              </Button>
                              <Button variant="ghost" size="icon-sm" onClick={() => setDeleting(n.id)} aria-label="Hapus catatan" data-testid="notes-delete">
                                <Trash2 />
                              </Button>
                            </span>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Catatan baru</DialogTitle>
          </DialogHeader>
          <label className="text-xs font-medium text-muted" htmlFor="note-doc">
            Dokumen
          </label>
          <select id="note-doc" value={newDoc} onChange={(e) => setNewDoc(e.target.value)} className="-mt-2 h-9 w-full rounded-lg border border-border bg-surface px-2 text-sm">
            {docs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
          <NoteForm
            key={newDoc}
            toc={tocs[newDoc] ?? []}
            onCancel={() => setCreating(false)}
            onSubmit={(v) => {
              addNote({ docId: newDoc, ...v });
              setCreating(false);
            }}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Hapus catatan?</AlertDialogTitle>
          <AlertDialogDescription>Catatan akan dihapus permanen dari browser ini.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              destructive
              onClick={() => {
                if (deleting) deleteNote(deleting);
                setDeleting(null);
              }}
              data-testid="notes-delete-confirm"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
