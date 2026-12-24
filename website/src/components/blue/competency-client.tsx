"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { BookOpenCheck, Download, Upload } from "lucide-react";
import { applyImport, buildExport, parseImport } from "@/lib/storage/actions";
import type { ExportData } from "@/lib/storage/schema";
import { labStatus } from "@/lib/blue/schema";
import { useLabs, useProgress, useQuizAnswers } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { downloadText } from "./download";
import { StatusBadge } from "./status-badge";

export interface CompetencyRow {
  id: string;
  title: string;
  competency: string;
  article?: { id: string; href: string };
  lab?: { id: string; href: string };
}

export function CompetencyClient({ groups }: { groups: { title: string; rows: CompetencyRow[]; quizIds: string[] }[] }) {
  const labs = useLabs();
  const docs = useProgress();
  const quiz = useQuizAnswers();
  const mounted = useMounted();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ExportData | null>(null);
  const [message, setMessage] = useState("");
  const rows = groups.flatMap((g) => g.rows);
  const status = (r: CompetencyRow) => labStatus(mounted && r.lab ? labs[r.lab.id] : undefined);
  const isRead = (r: CompetencyRow) => mounted && !!r.article && docs[r.article.id]?.status === "completed";
  const count = (s: string) => rows.filter((r) => status(r) === s).length;

  const exportMd = () => {
    const lines = ["# Daftar kompetensi Blue Team", "", `Dibuat ${new Date().toISOString()} dari catatan belajar pribadi. Lulus otomatis hanya mencakup soal objektif; ini bukan sertifikasi.`, "", "| ID | Kompetensi | Dibaca | Praktik | Ulasan manusia |", "|---|---|---|---|---|"];
    for (const r of rows) {
      const p = r.lab ? labs[r.lab.id] : undefined;
      lines.push(`| ${r.lab?.id ?? r.id} | ${r.competency.replace(/\|/g, "\\|")} | ${isRead(r) ? "ya" : "belum"} | ${labStatus(p)} | ${p?.review ? `${p.review.score}/100` : "—"} |`);
    }
    downloadText("kompetensi-blue-team.md", lines.join("\n") + "\n");
  };

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[["Dibaca", rows.filter(isRead).length], ["Praktik selesai", count("praktik selesai")], ["Lulus otomatis", count("lulus otomatis")], ["Menunggu ulasan", count("menunggu ulasan")], ["Sudah diulas", count("sudah diulas")]].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-border bg-surface p-4">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={exportMd} data-testid="competency-md"><Download /> Daftar kompetensi (Markdown)</Button>
        <Button variant="secondary" size="sm" onClick={() => downloadText("secnotes-data.json", JSON.stringify(buildExport(), null, 2), "application/json")} data-testid="competency-export"><Download /> Ekspor semua progres (JSON)</Button>
        <Button variant="secondary" size="sm" onClick={() => input.current?.click()}><Upload /> Impor progres</Button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Berkas progres JSON"
          data-testid="competency-import"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            const res = parseImport(await file.text());
            if (res.ok) setPending(res.data);
            else setMessage(`Impor ditolak: ${res.error}`);
          }}
        />
      </div>
      <p aria-live="polite" className="text-sm" data-testid="competency-message">{message}</p>
      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Ganti seluruh progres?</AlertDialogTitle>
          <AlertDialogDescription>Berkas valid dan memuat {Object.keys(pending?.labs ?? {}).length} lab. Progres semua jalur di browser ini akan diganti oleh isi berkas.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction data-testid="competency-import-confirm" onClick={() => { if (pending) applyImport(pending); setMessage("Progres berhasil diimpor."); }}>Ganti progres</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {groups.map((g) => {
        const answered = mounted ? g.quizIds.filter((q) => quiz[q]).length : 0;
        const right = mounted ? g.quizIds.filter((q) => quiz[q]?.correct).length : 0;
        return (
          <section key={g.title}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">{g.title}</h2>
              {g.quizIds.length > 0 && <p className="text-sm text-muted">Kuis: {answered}/{g.quizIds.length} dijawab, {right} benar</p>}
            </div>
            <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
              {g.rows.map((r) => (
                <li key={r.lab?.id ?? r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-medium">{r.id} · {r.title}</p>
                    <p className="text-[13px] text-muted">{r.competency}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 text-sm">
                    {isRead(r) && <span className="inline-flex items-center gap-1 text-xs text-success"><BookOpenCheck className="size-3.5" /> Dibaca</span>}
                    {r.article && <Link className="text-link hover:underline" href={r.article.href}>Materi</Link>}
                    {r.lab && <Link className="text-link hover:underline" href={r.lab.href}>{r.lab.id}</Link>}
                    <StatusBadge status={status(r)} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
