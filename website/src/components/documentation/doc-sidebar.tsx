"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronDown, ChevronsUpDown, PanelLeftClose, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrackId } from "@/types/content";
import { useContent } from "@/components/layout/content-provider";
import { stripCodePrefix, trackStyle } from "@/components/layout/track-style";
import { useBookmarks, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DocStatusIcon } from "./doc-status-icon";
import { normalize } from "@/lib/search/engine";

export function DocSidebar({
  activeDocId,
  trackId,
  onCollapse,
  onNavigate,
}: {
  activeDocId: string;
  trackId: TrackId;
  onCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const { tracks, byId } = useContent();
  const progress = useProgress();
  const bookmarks = useBookmarks();
  const mounted = useMounted();
  const [selected, setSelected] = useState<TrackId>(trackId);
  const [filter, setFilter] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const track = tracks.find((t) => t.id === selected) ?? tracks[0]!;
  const style = trackStyle[track.id];

  const allDocIds = track.groups.flatMap((g) => g.docIds);
  // Jalur besar (mis. HTTP Reference): grup selain grup dokumen aktif dilipat secara default.
  const bigTrack = allDocIds.length > 30;
  const done = mounted ? allDocIds.filter((id) => progress[id]?.status === "completed").length : 0;
  const pct = allDocIds.length ? (done / allDocIds.length) * 100 : 0;

  const q = normalize(filter.trim());
  const groups = useMemo(
    () =>
      track.groups
        .map((g) => ({ ...g, docs: g.docIds.map((id) => byId.get(id)!).filter((d) => d && (!q || normalize(d.title).includes(q) || normalize(d.code ?? "").includes(q))) }))
        .filter((g) => g.docs.length > 0),
    [track, byId, q],
  );
  const bookmarkedHere = mounted ? bookmarks.filter((b) => byId.get(b.docId)?.track === track.id).slice(0, 5) : [];

  return (
    <div className="flex h-full flex-col" data-testid="doc-sidebar">
      <div className="space-y-3 border-b border-border p-3">
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 py-2 text-left transition-colors hover:bg-surface-2"
                aria-label="Ganti learning path"
              >
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md", style.soft, style.text)}>
                  <style.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{track.shortTitle}</span>
                  {track.standard && <span className="block truncate text-[11px] text-muted">{track.standard}</span>}
                </span>
                <ChevronsUpDown className="size-4 shrink-0 text-muted" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuLabel>Learning path</DropdownMenuLabel>
              {tracks.map((t) => {
                const s = trackStyle[t.id];
                return (
                  <DropdownMenuItem key={t.id} onSelect={() => setSelected(t.id)}>
                    <s.icon className={cn(s.text, "!text-current")} />
                    <span className="flex-1">{t.shortTitle}</span>
                    <span className="text-xs text-muted">{t.docCount}</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
              aria-label="Sembunyikan sidebar"
              title="Sembunyikan sidebar"
            >
              <PanelLeftClose className="size-4" />
            </button>
          )}
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-[11px] text-muted">
            <span>Progress jalur</span>
            <span>
              {done}/{allDocIds.length} selesai
            </span>
          </div>
          <Progress value={pct} barClassName={style.bar} label={`Progress ${track.shortTitle}`} />
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter dokumen…"
            aria-label="Filter dokumen di navigasi"
            className="h-8 w-full rounded-md border border-border bg-bg pl-8 pr-7 text-[13px] outline-none placeholder:text-muted focus:border-primary"
          />
          {filter && (
            <button type="button" onClick={() => setFilter("")} className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-muted" aria-label="Hapus filter">
              <X className="size-3" />
            </button>
          )}
        </div>
      </div>

      <nav className="thin-scroll min-h-0 flex-1 overflow-y-auto px-2 py-3" aria-label={`Navigasi ${track.title}`}>
        {groups.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted">Tidak ada dokumen yang cocok.</p>}
        {groups.map((g) => {
          const key = track.id + ":" + g.key;
          const defaultCollapsed = bigTrack && !g.docIds.includes(activeDocId);
          const isCollapsed = (collapsed[key] ?? defaultCollapsed) && !q;
          return (
            <div key={key} className="mb-3">
              <button
                type="button"
                onClick={() => setCollapsed((c) => ({ ...c, [key]: !(c[key] ?? defaultCollapsed) }))}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left text-[11px] font-semibold uppercase tracking-wider text-muted hover:text-fg"
                aria-expanded={!isCollapsed}
              >
                <span className="min-w-0">{g.label}</span>
                <span className="flex shrink-0 items-center gap-1">
                  {track.hasModules && <span className="font-normal normal-case tracking-normal">{g.docs.length}</span>}
                  <ChevronDown className={cn("size-3.5 transition-transform", isCollapsed && "-rotate-90")} />
                </span>
              </button>
              {!isCollapsed && (
                <ul className="mt-1 space-y-px">
                  {g.docs.map((d) => {
                    const active = d.id === activeDocId;
                    return (
                      <li key={d.id}>
                        <Link
                          href={d.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "relative flex items-start gap-2 rounded-md py-1.5 pl-2.5 pr-2 text-[13px] leading-snug transition-colors",
                            active ? cn("bg-surface-2 font-medium text-fg") : "text-muted hover:bg-surface-2/60 hover:text-fg",
                          )}
                        >
                          {active && <span className={cn("absolute inset-y-1 left-0 w-0.5 rounded-full", style.bg)} />}
                          <span className="mt-[3px]">{mounted ? <DocStatusIcon entry={progress[d.id]} /> : <DocStatusIcon />}</span>
                          <span className="min-w-0 flex-1">
                            {d.code && <span className={cn("mr-1.5 font-mono text-[11px] font-semibold", style.text)}>{d.code}</span>}
                            {d.code ? stripCodePrefix(d.title) : d.title}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-border p-2">
        {bookmarkedHere.length > 0 && (
          <div className="mb-1 px-2 pb-1 pt-1">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Bookmark</p>
            {bookmarkedHere.map((b) => {
              const d = byId.get(b.docId)!;
              return (
                <Link key={b.docId + (b.anchor ?? "")} href={d.href} onClick={onNavigate} className="block truncate py-0.5 text-xs text-muted hover:text-fg">
                  {d.code ? `${d.code} · ` : ""}
                  {stripCodePrefix(d.title)}
                </Link>
              );
            })}
          </div>
        )}
        <Link href="/bookmarks" onClick={onNavigate} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted hover:bg-surface-2 hover:text-fg">
          <Bookmark className="size-3.5" /> Semua bookmark
        </Link>
      </div>
    </div>
  );
}
