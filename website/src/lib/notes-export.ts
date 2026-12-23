import type { Note } from "@/lib/storage/schema";
import type { DocSummary } from "@/types/content";

/** Ekspor catatan ke Markdown, dikelompokkan per dokumen sesuai urutan konten. */
export function notesToMarkdown(notes: Note[], docs: DocSummary[], exportedAt = new Date()): string {
  const order = new Map(docs.map((d, i) => [d.id, i]));
  const byDoc = new Map<string, Note[]>();
  for (const n of notes) byDoc.set(n.docId, [...(byDoc.get(n.docId) ?? []), n]);
  const docIds = [...byDoc.keys()].sort((a, b) => (order.get(a) ?? 1e9) - (order.get(b) ?? 1e9));
  const lines: string[] = ["# Catatan Pribadi — SecNotes", "", `_Diekspor: ${exportedAt.toISOString()} · ${notes.length} catatan_`, ""];
  for (const id of docIds) {
    const doc = docs.find((d) => d.id === id);
    lines.push(`## ${doc?.title ?? id}`, "", `Sumber: \`${id}\``, "");
    for (const n of byDoc.get(id)!.sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      lines.push(`### ${n.heading ? `§ ${n.heading}` : "Catatan umum"}`, "", n.content, "", `_Dibuat ${n.createdAt} · diperbarui ${n.updatedAt}_`, "");
    }
  }
  return lines.join("\n");
}
