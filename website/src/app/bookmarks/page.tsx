import type { Metadata } from "next";
import { Bookmark } from "lucide-react";
import { PageShell, PageHeading } from "@/components/layout/page-shell";
import { BookmarksClient } from "@/components/learning/bookmarks-client";

export const metadata: Metadata = { title: "Bookmark" };

export default function BookmarksPage() {
  return (
    <PageShell>
      <PageHeading icon={<Bookmark className="size-6 text-muted" />} title="Bookmark" description="Artikel favorit yang kamu simpan. Data tersimpan di LocalStorage browser ini." />
      <BookmarksClient />
    </PageShell>
  );
}
