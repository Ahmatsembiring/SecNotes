"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Search, Trash2 } from "lucide-react";
import type { TrackId } from "@/types/content";
import { useBookmarks } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { removeBookmark } from "@/lib/storage/actions";
import { formatDateTime } from "@/lib/format";
import { normalize } from "@/lib/search/engine";
import { cn } from "@/lib/utils";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { TrackFilter } from "@/components/search/track-filter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";

export function BookmarksClient() {
  const { byId } = useContent();
  const bookmarks = useBookmarks();
  const mounted = useMounted();
  const [q, setQ] = useState("");
  const [track, setTrack] = useState<TrackId | "all">("all");

  const items = useMemo(() => {
    const nq = normalize(q.trim());
    return bookmarks
      .map((b) => ({ b, doc: byId.get(b.docId) }))
      .filter(({ doc }) => !doc || track === "all" || doc.track === track)
      .filter(({ b, doc }) => !nq || normalize((doc?.title ?? b.docId) + " " + (doc?.description ?? "")).includes(nq));
  }, [bookmarks, byId, q, track]);

  if (!mounted) return <div className="h-40 animate-pulse rounded-xl bg-surface" />;
  if (!bookmarks.length)
    return (
      <EmptyState
        icon={Bookmark}
        title="Belum ada bookmark"
        description="Buka artikel lalu klik tombol Bookmark (atau tekan B) untuk menyimpannya di sini."
        action={
          <Button asChild size="sm">
            <Link href="/web-security">Jelajahi materi</Link>
          </Button>
        }
      />
    );

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari bookmark…" className="pl-9" aria-label="Cari bookmark" data-testid="bookmark-search" />
        </div>
        <TrackFilter value={track} onChange={setTrack} />
      </div>
      {items.length === 0 ? (
        <EmptyState icon={Search} title="Tidak ada bookmark yang cocok" />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2" data-testid="bookmark-list">
          {items.map(({ b, doc }) => {
            const st = doc ? trackStyle[doc.track] : trackStyle.general;
            return (
              <li key={b.docId + (b.anchor ?? "")} className="flex flex-col rounded-xl border border-border bg-surface p-4" data-testid="bookmark-item">
                <div className="flex items-start gap-3">
                  <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", st.soft, st.text)}>
                    <st.icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {doc ? (
                      <Link href={doc.href + (b.anchor ? "#" + b.anchor : "")} className="font-medium leading-snug hover:underline">
                        {doc.title}
                      </Link>
                    ) : (
                      <p className="font-medium text-muted">Dokumen tidak ditemukan ({b.docId})</p>
                    )}
                    {doc?.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{doc.description}</p>}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
                  <span className="flex items-center gap-2">
                    {doc && <Badge variant={st.badge}>{doc.code ?? doc.track}</Badge>}
                    Disimpan {formatDateTime(b.createdAt)}
                  </span>
                  <span className="flex gap-1">
                    {doc && (
                      <Button asChild variant="ghost" size="sm">
                        <Link href={doc.href}>Buka</Link>
                      </Button>
                    )}
                    <Button variant="ghost" size="icon-sm" onClick={() => removeBookmark(b.docId, b.anchor)} aria-label="Hapus bookmark" data-testid="bookmark-remove">
                      <Trash2 />
                    </Button>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
