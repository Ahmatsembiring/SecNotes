"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Download, History, PlayCircle, RotateCcw, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DocSummary } from "@/types/content";
import type { ExportData } from "@/lib/storage/schema";
import { useContent } from "@/components/layout/content-provider";
import { trackStyle } from "@/components/layout/track-style";
import { useHistory, useProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { applyImport, buildExport, parseImport, resetProgress } from "@/lib/storage/actions";
import { computeProgress, recentDocs, trackDocIds } from "@/lib/learning";
import { formatDateTime, relativeTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { DocStatusIcon } from "@/components/documentation/doc-status-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Filter = "all" | "completed" | "in-progress" | "unread";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProgressClient() {
  const { docs, tracks, byId } = useContent();
  const progress = useProgress();
  const history = useHistory();
  const mounted = useMounted();
  const [filter, setFilter] = useState<Filter>("all");
  const [pending, setPending] = useState<ExportData | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!mounted) return <div className="h-64 animate-pulse rounded-xl bg-surface" />;

  const overall = computeProgress(docs.map((d) => d.id), progress);
  const last = recentDocs(history, byId, 1)[0];
  const status = (d: DocSummary): Filter => (progress[d.id]?.status === "completed" ? "completed" : progress[d.id] ? "in-progress" : "unread");
  const listed = docs.filter((d) => filter === "all" || status(d) === filter);
  const recent = recentDocs(history, byId, 30);

  const onFile = async (file: File) => {
    setMessage(null);
    const res = parseImport(await file.text());
    if (!res.ok) setMessage({ kind: "error", text: res.error });
    else setPending(res.data);
    if (fileRef.current) fileRef.current.value = "";
  };

  const unknownIds = pending ? Object.keys(pending.progress).filter((id) => !byId.has(id)).length : 0;

  return (
    <div className="space-y-8">
      {/* Ringkasan */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Ringkasan progress">
        {[
          { label: "Total dokumen", value: overall.total, cls: "" },
          { label: "Selesai", value: overall.completed, cls: "text-success" },
          { label: "Sedang dibaca", value: overall.inProgress, cls: "text-warning" },
          { label: "Belum dibaca", value: overall.unread, cls: "text-muted" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs text-muted">{s.label}</p>
            <p className={cn("mt-1 text-2xl font-semibold tabular-nums", s.cls)} data-testid={`progress-${s.label}`}>
              {s.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
          <h2 className="text-sm font-semibold">Progress per learning path</h2>
          {tracks.map((t) => {
            const p = computeProgress(trackDocIds(t), progress);
            const st = trackStyle[t.id];
            return (
              <div key={t.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <Link href={`/${t.slug}`} className="flex items-center gap-2 hover:underline">
                    <st.icon className={cn("size-4", st.text)} /> {t.title}
                  </Link>
                  <span className="text-xs tabular-nums text-muted">
                    {p.completed}/{p.total} · {p.percent}%
                  </span>
                </div>
                <Progress value={p.percent} barClassName={st.bar} label={`Progress ${t.title}`} />
              </div>
            );
          })}
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <PlayCircle className="size-4 text-muted" /> Lanjutkan bacaan terakhir
          </h2>
          {last ? (
            <>
              <p className="text-sm font-medium leading-snug">{last.doc.title}</p>
              <p className="mt-1 text-xs text-muted">
                {relativeTime(last.openedAt)} · posisi {Math.round((progress[last.doc.id]?.scrollRatio ?? 0) * 100)}%
              </p>
              <Button asChild size="sm" className="mt-3 w-full">
                <Link href={last.doc.href}>Lanjutkan</Link>
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted">Belum ada dokumen yang dibuka.</p>
          )}
        </div>
      </section>

      {/* Daftar dokumen per status */}
      <section className="rounded-2xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
          <h2 className="text-sm font-semibold">Status dokumen</h2>
          <div role="tablist" aria-label="Filter status" className="flex flex-wrap gap-1">
            {(
              [
                ["all", "Semua"],
                ["completed", "Selesai"],
                ["in-progress", "Sedang dibaca"],
                ["unread", "Belum dibaca"],
              ] as [Filter, string][]
            ).map(([v, l]) => (
              <button
                key={v}
                role="tab"
                aria-selected={filter === v}
                onClick={() => setFilter(v)}
                className={cn("rounded-md px-2.5 py-1 text-xs", filter === v ? "bg-surface-2 font-medium text-fg" : "text-muted hover:text-fg")}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        {listed.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">Tidak ada dokumen dengan status ini.</p>
        ) : (
          <ul className="divide-y divide-border">
            {listed.map((d) => {
              const e = progress[d.id];
              const st = trackStyle[d.track];
              return (
                <li key={d.id}>
                  <Link href={d.href} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-surface-2">
                    <DocStatusIcon entry={e} />
                    <st.icon className={cn("size-3.5 shrink-0", st.text)} />
                    <span className="min-w-0 flex-1 truncate">{d.title}</span>
                    <span className="hidden shrink-0 text-xs text-muted sm:inline">
                      {e?.status === "completed" && e.completedAt ? `Selesai ${formatDateTime(e.completedAt)}` : e ? `Terakhir ${relativeTime(e.lastOpenedAt)}` : `${d.stats.readingMinutes} menit`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Riwayat */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <History className="size-4 text-muted" /> Riwayat membaca
        </h2>
        {recent.length === 0 ? (
          <EmptyState icon={History} title="Belum ada riwayat" description="Riwayat terisi otomatis saat kamu membuka dokumen." />
        ) : (
          <ol className="space-y-1" data-testid="history-list">
            {recent.map(({ doc, openedAt }) => (
              <li key={doc.id} className="flex items-center gap-3 text-sm">
                <span className="w-36 shrink-0 text-xs tabular-nums text-muted">{formatDateTime(openedAt)}</span>
                <Link href={doc.href} className="min-w-0 truncate hover:underline">
                  {doc.title}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Kelola data */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold">Kelola data belajar</h2>
        <p className="mt-1 text-sm text-muted">
          Ekspor mencakup progress, riwayat, bookmark, dan catatan dalam satu file JSON. Impor menggantikan data saat ini setelah divalidasi.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            data-testid="export-json"
            onClick={() => download(`secnotes-progress-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(buildExport(), null, 2), "application/json")}
          >
            <Download /> Ekspor JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} data-testid="import-json">
            <Upload /> Impor JSON
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} data-testid="import-file" />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-danger" data-testid="reset-progress">
                <RotateCcw /> Reset progress
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle>Reset progress belajar?</AlertDialogTitle>
              <AlertDialogDescription>
                Status selesai/sedang dibaca, posisi scroll, dan riwayat membaca akan dihapus dari browser ini. Bookmark dan catatan tidak ikut dihapus. Tindakan ini
                tidak bisa dibatalkan — ekspor JSON dulu bila ingin menyimpan cadangan.
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction destructive onClick={() => { resetProgress(); setMessage({ kind: "ok", text: "Progress berhasil direset." }); }} data-testid="reset-confirm">
                  Ya, reset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        {message && (
          <p role="status" className={cn("mt-3 flex items-center gap-2 text-sm", message.kind === "ok" ? "text-success" : "text-danger")} data-testid="data-message">
            {message.kind === "ok" ? <CheckCircle2 className="size-4" /> : <AlertTriangle className="size-4" />} {message.text}
          </p>
        )}
      </section>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Impor data belajar?</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2">
              <p>File valid (diekspor {pending ? formatDateTime(pending.exportedAt) : ""}). Data saat ini akan digantikan dengan:</p>
              <ul className="list-disc pl-5">
                <li>{pending ? Object.keys(pending.progress).length : 0} entri progress</li>
                <li>{pending?.history.length ?? 0} riwayat membaca</li>
                <li>{pending?.bookmarks.length ?? 0} bookmark</li>
                <li>{pending?.notes.length ?? 0} catatan</li>
              </ul>
              {unknownIds > 0 && <p className="text-warning">{unknownIds} entri merujuk dokumen yang tidak ada di repositori saat ini (tetap disimpan, tidak ditampilkan).</p>}
            </div>
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pending) applyImport(pending);
                setPending(null);
                setMessage({ kind: "ok", text: "Data berhasil diimpor." });
              }}
              data-testid="import-confirm"
            >
              Impor & ganti
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
