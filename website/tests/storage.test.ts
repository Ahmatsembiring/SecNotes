import { describe, expect, it } from "vitest";
import { exportSchema, prefsSchema } from "@/lib/storage/schema";
import { parseImport } from "@/lib/storage/actions";
import { notesToMarkdown } from "@/lib/notes-export";
import type { DocSummary } from "@/types/content";

const valid = {
  app: "secnotes",
  version: 1,
  exportedAt: "2026-12-23T10:00:00.000Z",
  progress: { "README.md": { status: "completed", firstOpenedAt: "a", lastOpenedAt: "b", completedAt: "c", scrollRatio: 0.5 } },
  history: [{ docId: "README.md", openedAt: "x" }],
  bookmarks: [],
  notes: [],
};

describe("validasi import progress", () => {
  it("menerima file ekspor yang valid", () => {
    const r = parseImport(JSON.stringify(valid));
    expect(r.ok).toBe(true);
  });
  it("menolak JSON rusak", () => {
    const r = parseImport("{not json");
    expect(r).toEqual({ ok: false, error: "File bukan JSON yang valid." });
  });
  it("menolak skema yang salah (status tak dikenal, scrollRatio > 1, app lain)", () => {
    expect(parseImport(JSON.stringify({ ...valid, app: "other" })).ok).toBe(false);
    expect(parseImport(JSON.stringify({ ...valid, progress: { x: { ...valid.progress["README.md"], status: "done" } } })).ok).toBe(false);
    expect(parseImport(JSON.stringify({ ...valid, progress: { x: { ...valid.progress["README.md"], scrollRatio: 5 } } })).ok).toBe(false);
  });
  it("field opsional terisi default", () => {
    const { history, bookmarks, notes, ...rest } = valid;
    void history; void bookmarks; void notes;
    const parsed = exportSchema.parse(rest);
    expect(parsed.notes).toEqual([]);
  });
  it("preferensi di luar rentang ditolak", () => {
    expect(prefsSchema.safeParse({ fontSize: 99 }).success).toBe(false);
    expect(prefsSchema.parse({}).fontSize).toBe(17);
  });
});

describe("ekspor catatan Markdown", () => {
  it("mengelompokkan per dokumen & menyertakan heading", () => {
    const docs = [{ id: "a.md", title: "Dok A" }, { id: "b.md", title: "Dok B" }] as DocSummary[];
    const md = notesToMarkdown(
      [
        { id: "1", docId: "b.md", content: "isi b", createdAt: "2", updatedAt: "2" },
        { id: "2", docId: "a.md", anchor: "x", heading: "Bagian X", content: "isi a", createdAt: "1", updatedAt: "1" },
      ],
      docs,
      new Date("2026-01-01T00:00:00Z"),
    );
    expect(md.indexOf("## Dok A")).toBeLessThan(md.indexOf("## Dok B"));
    expect(md).toContain("### § Bagian X");
    expect(md).toContain("isi a");
  });
});
