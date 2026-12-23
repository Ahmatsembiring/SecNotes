import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { PageShell, PageHeading } from "@/components/layout/page-shell";
import { SearchPageClient } from "@/components/search/search-page-client";

export const metadata: Metadata = { title: "Pencarian" };

export default function SearchPage() {
  return (
    <PageShell className="max-w-4xl">
      <PageHeading
        icon={<Search className="size-6 text-muted" />}
        title="Pencarian"
        description={
          <>
            Gunakan <kbd className="font-mono text-xs">↑</kbd> <kbd className="font-mono text-xs">↓</kbd> dan <kbd className="font-mono text-xs">Enter</kbd> untuk
            membuka hasil. Shortcut global: <kbd className="font-mono text-xs">Ctrl/⌘ K</kbd>.
          </>
        }
      />
      <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-surface" />}>
        <SearchPageClient />
      </Suspense>
    </PageShell>
  );
}
