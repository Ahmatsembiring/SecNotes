"use client";

import Link from "next/link";
import { Bookmark, BookOpenCheck, Clock, History, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { useBookmarks, useHistory, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { computeProgress, recentDocs } from "@/lib/learning";
import { relativeTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

function Panel({ title, icon: Icon, children, action }: { title: string; icon: typeof Clock; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="flex flex-col rounded-2xl border border-border bg-surface p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-4 text-muted" /> {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Skeleton() {
  return <div className="h-16 animate-pulse rounded-lg bg-surface-2" />;
}

export function ContinueReading() {
  const { byId } = useContent();
  const history = useHistory();
  const progress = useProgress();
  const mounted = useMounted();
  const last = mounted ? recentDocs(history, byId, 1)[0] : undefined;
  const entry = last ? progress[last.doc.id] : undefined;
  const style = last ? trackStyle[last.doc.track] : null;
  return (
    <Panel title="Lanjutkan membaca" icon={PlayCircle}>
      {!mounted ? (
        <Skeleton />
      ) : last && style ? (
        <div data-testid="continue-reading">
          <div className="flex items-start gap-3">
            <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", style.soft, style.text)}>
              <style.icon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium leading-snug">{last.doc.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                Dibuka {relativeTime(last.openedAt)}
                {entry?.status === "completed" ? " · selesai" : ""}
              </p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <Progress value={(entry?.scrollRatio ?? 0) * 100} className="flex-1" label="Posisi baca terakhir" />
            <span className="text-xs tabular-nums text-muted">{Math.round((entry?.scrollRatio ?? 0) * 100)}%</span>
          </div>
          <Button asChild size="sm" className="mt-4 w-full">
            <Link href={last.doc.href}>Lanjutkan</Link>
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted">Belum ada riwayat membaca. Mulai dari salah satu learning path di atas — posisi terakhir akan diingat otomatis.</p>
      )}
    </Panel>
  );
}

export function RecentlyOpened() {
  const { byId } = useContent();
  const history = useHistory();
  const mounted = useMounted();
  const items = mounted ? recentDocs(history, byId, 5) : [];
  return (
    <Panel
      title="Baru dibuka"
      icon={History}
      action={
        <Link href="/progress" className="text-xs text-muted hover:text-fg">
          Riwayat
        </Link>
      }
    >
      {!mounted ? (
        <Skeleton />
      ) : items.length ? (
        <ul className="-mx-2 space-y-px">
          {items.map(({ doc, openedAt }) => {
            const st = trackStyle[doc.track];
            return (
              <li key={doc.id}>
                <Link href={doc.href} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-surface-2">
                  <st.icon className={cn("size-3.5 shrink-0", st.text)} />
                  <span className="min-w-0 flex-1 truncate">{doc.title}</span>
                  <span className="shrink-0 text-[11px] text-muted">{relativeTime(openedAt)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">Dokumen yang kamu buka akan muncul di sini.</p>
      )}
    </Panel>
  );
}

export function BookmarkedArticles() {
  const { byId } = useContent();
  const bookmarks = useBookmarks();
  const mounted = useMounted();
  const items = mounted ? bookmarks.map((b) => ({ b, doc: byId.get(b.docId) })).filter((x) => x.doc).slice(0, 5) : [];
  return (
    <Panel
      title="Bookmark"
      icon={Bookmark}
      action={
        <Link href="/bookmarks" className="text-xs text-muted hover:text-fg">
          Semua
        </Link>
      }
    >
      {!mounted ? (
        <Skeleton />
      ) : items.length ? (
        <ul className="-mx-2 space-y-px">
          {items.map(({ b, doc }) => {
            const st = trackStyle[doc!.track];
            return (
              <li key={b.docId + (b.anchor ?? "")}>
                <Link href={doc!.href + (b.anchor ? "#" + b.anchor : "")} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-surface-2">
                  <Bookmark className={cn("size-3.5 shrink-0", st.text)} />
                  <span className="min-w-0 flex-1 truncate">{doc!.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          Belum ada bookmark. Tekan tombol <span className="font-medium text-fg">Bookmark</span> (atau <kbd className="font-mono">B</kbd>) saat membaca.
        </p>
      )}
    </Panel>
  );
}

export function OverallProgress() {
  const { docs } = useContent();
  const progress = useProgress();
  const mounted = useMounted();
  const p = computeProgress(
    docs.map((d) => d.id),
    mounted ? progress : {},
  );
  return (
    <Panel
      title="Progress belajar"
      icon={BookOpenCheck}
      action={
        <Link href="/progress" className="text-xs text-muted hover:text-fg">
          Detail
        </Link>
      }
    >
      <div className="flex items-end gap-2">
        <span className="text-3xl font-semibold tabular-nums">{p.percent}%</span>
        <span className="pb-1 text-xs text-muted">
          {p.completed} dari {p.total} dokumen selesai
        </span>
      </div>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className="bg-success" style={{ width: `${(p.completed / p.total) * 100}%` }} />
        <div className="bg-warning" style={{ width: `${(p.inProgress / p.total) * 100}%` }} />
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <li>
          <span className="mr-1.5 inline-block size-2 rounded-full bg-success" />
          Selesai <b className="tabular-nums">{p.completed}</b>
        </li>
        <li>
          <span className="mr-1.5 inline-block size-2 rounded-full bg-warning" />
          Dibaca <b className="tabular-nums">{p.inProgress}</b>
        </li>
        <li>
          <span className="mr-1.5 inline-block size-2 rounded-full bg-surface-2 ring-1 ring-border" />
          Belum <b className="tabular-nums">{p.unread}</b>
        </li>
      </ul>
    </Panel>
  );
}
