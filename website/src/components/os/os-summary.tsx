"use client";

import Link from "next/link";
import { useBookmarks, useNotes, useProgress, useQuizAnswers, useSimProgress } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";

/** Ringkasan kemajuan lintas fitur untuk dashboard OS Security. */
export function OsSummary({ labIds, caseIds, commandIds, quizIds, simIds }: { labIds: string[]; caseIds: string[]; commandIds: string[]; quizIds: string[]; simIds: string[] }) {
  const mounted = useMounted();
  const progress = useProgress();
  const answers = useQuizAnswers();
  const sim = useSimProgress();
  const bookmarks = useBookmarks();
  const notes = useNotes();
  const done = (ids: string[]) => (mounted ? ids.filter((i) => progress[i]?.status === "completed").length : 0);
  const cmd = new Set(commandIds);
  const correct = mounted ? quizIds.filter((q) => answers[q]?.correct).length : 0;
  const base = "/operating-system-security";
  const rows = [
    { label: "Lab selesai", value: `${done(labIds)}/${labIds.length}`, href: `${base}/lab` },
    { label: "Studi kasus selesai", value: `${done(caseIds)}/${caseIds.length}`, href: `${base}/studi-kasus` },
    { label: "Command dipelajari", value: `${done(commandIds)}/${commandIds.length}`, href: `${base}/command` },
    { label: "Soal dijawab benar", value: `${correct}/${quizIds.length}`, href: `${base}/uji` },
    { label: "Latihan simulator", value: `${mounted ? simIds.filter((i) => sim[i]).length : 0}/${simIds.length}`, href: `${base}/terminal?mode=latihan` },
    { label: "Command tersimpan", value: String(mounted ? bookmarks.filter((b) => cmd.has(b.docId) && !b.anchor).length : 0), href: "/bookmarks" },
    { label: "Catatan pribadi", value: String(mounted ? notes.filter((n) => n.docId.startsWith("operating-system-security/")).length : 0), href: "/notes" },
  ];
  return (
    <dl className="divide-y divide-border rounded-2xl border border-border bg-surface text-sm" data-testid="os-summary">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-3 px-4 py-2.5">
          <dt><Link href={r.href} className="text-muted hover:text-fg hover:underline">{r.label}</Link></dt>
          <dd className="font-medium tabular-nums">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
