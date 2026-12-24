"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, CheckCircle2, SearchX } from "lucide-react";
import type { CommandEntry, OsKey } from "@/lib/os/data";
import { toggleBookmark } from "@/lib/storage/actions";
import { useBookmarks, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { useQueryParam } from "@/hooks/use-query-param";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineText } from "@/components/quiz/rich-text";
import { matches, Pills, SearchBox, selectCls } from "./shared";

const OS: Record<OsKey, string> = { linux: "Linux", cmd: "CMD", powershell: "PowerShell" };

export function CommandBrowser({ commands }: { commands: CommandEntry[] }) {
  const [q, setQ] = useQueryParam("q");
  const [osParam, setOs] = useQueryParam("shell");
  const [category, setCategory] = useState("");
  const [saved, setSaved] = useState(false);
  const mounted = useMounted();
  const bookmarks = useBookmarks();
  const progress = useProgress();
  const os = (osParam && osParam in OS ? osParam : "all") as OsKey | "all";
  const marked = useMemo(() => new Set(mounted ? bookmarks.filter((b) => !b.anchor).map((b) => b.docId) : []), [bookmarks, mounted]);
  const inOs = useMemo(() => commands.filter((c) => os === "all" || c.os === os), [commands, os]);
  const categories = useMemo(() => [...new Set(inOs.map((c) => c.category))].sort(), [inOs]);
  const cat = categories.includes(category) ? category : "";
  const list = useMemo(() => {
    const query = q ?? "";
    const hit = inOs.filter((c) => (!cat || c.category === cat) && (!saved || marked.has(c.id)) && matches(query, `${c.name} ${c.description} ${c.category} ${c.synopsis} ${c.params.join(" ")}`));
    const n = query.trim().toLowerCase();
    return n ? [...hit].sort((a, b) => Number(b.name.toLowerCase() === n) - Number(a.name.toLowerCase() === n) || Number(b.name.toLowerCase().startsWith(n)) - Number(a.name.toLowerCase().startsWith(n))) : hit;
  }, [inOs, q, cat, saved, marked]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBox value={q ?? ""} onChange={setQ} label="Cari command" placeholder="Cari nama, parameter, atau fungsi, mis. port / --max-depth / hash" testId="command-search" />
        <select aria-label="Kategori" className={selectCls} value={cat} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pills label="Shell" value={os} onChange={(v) => setOs(v === "all" ? null : v)} options={[{ value: "all", label: "Semua" }, ...(Object.keys(OS) as OsKey[]).map((k) => ({ value: k, label: OS[k] }))]} />
        <Button variant={saved ? "default" : "secondary"} size="sm" aria-pressed={saved} onClick={() => setSaved(!saved)} data-testid="command-saved">
          <Bookmark /> Tersimpan
        </Button>
      </div>
      <p className="text-sm text-muted" aria-live="polite" data-testid="command-count">
        {list.length} dari {commands.length} command
      </p>
      {!list.length && <EmptyState icon={SearchX} title={saved && !marked.size ? "Belum ada command tersimpan" : "Tidak ada command yang cocok"} description={saved && !marked.size ? "Tekan ikon bookmark pada kartu command untuk menyimpannya." : "Coba kata lain atau hapus filter."} />}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => {
          const on = marked.has(c.id);
          const done = mounted && progress[c.id]?.status === "completed";
          return (
            <li key={c.id} className="relative flex flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-track-os/50" data-testid="command-card">
              <div className="flex items-start justify-between gap-2">
                <Link href={c.href} className="min-w-0 break-words font-mono text-[15px] font-semibold after:absolute after:inset-0">
                  {c.name}
                </Link>
                <Button variant="ghost" size="icon-sm" className="relative z-10 -mr-2 -mt-1.5" aria-pressed={on} aria-label={`${on ? "Hapus" : "Simpan"} bookmark ${c.name} (${OS[c.os]})`} onClick={() => toggleBookmark(c.id)} data-testid="command-bookmark">
                  {on ? <BookmarkCheck className="text-track-os" /> : <Bookmark />}
                </Button>
              </div>
              <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">
                <InlineText text={c.description} />
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                <Badge variant="os">{OS[c.os]}</Badge>
                <Badge>{c.category}</Badge>
                {c.verified === "docs" && <Badge variant="warning">Contoh simulasi</Badge>}
                {done && <CheckCircle2 className="size-4 text-success" aria-label="Selesai dibaca" />}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
