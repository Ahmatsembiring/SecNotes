import type { Metadata } from "next";
import { NotebookPen } from "lucide-react";
import { getContentIndex } from "@/lib/content";
import { PageShell, PageHeading } from "@/components/layout/page-shell";
import { NotesClient } from "@/components/learning/notes-client";

export const metadata: Metadata = { title: "Catatan Pribadi" };

export default function NotesPage() {
  const tocs = Object.fromEntries(getContentIndex().docs.map((d) => [d.id, d.toc]));
  return (
    <PageShell>
      <PageHeading
        icon={<NotebookPen className="size-6 text-muted" />}
        title="Catatan pribadi"
        description="Catatanmu per artikel dan per heading. Disimpan di LocalStorage — file dokumentasi asli tidak pernah diubah."
      />
      <NotesClient tocs={tocs} />
    </PageShell>
  );
}
