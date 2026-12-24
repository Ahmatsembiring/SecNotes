"use client";

import Link from "next/link";
import { CheckCircle2, Circle, Clock, FlaskConical, ListChecks } from "lucide-react";
import type { OsPath } from "@/lib/os/data";
import { useProgress, useQuizAnswers } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { Progress } from "@/components/ui/progress";

function useDone() {
  const progress = useProgress();
  const mounted = useMounted();
  return (id: string) => mounted && progress[id]?.status === "completed";
}

/** Kartu ringkas lima jalur untuk dashboard. */
export function PathCards({ paths }: { paths: OsPath[] }) {
  const done = useDone();
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {paths.map((p) => {
        const ids = p.modules.flatMap((m) => m.docIds);
        const n = ids.filter(done).length;
        const first = p.modules.find((m) => !m.docIds.every(done)) ?? p.modules[0];
        return (
          <li key={p.slug} className="flex flex-col rounded-xl border border-border bg-surface p-5" data-testid="os-path-card">
            <h3 className="font-semibold">
              <Link href={p.slug === "security" ? p.modules[0]!.href : `/operating-system-security/jalur/${p.slug}`} className="hover:text-link hover:underline">{p.title}</Link>
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.description}</p>
            <div className="mt-auto pt-4">
              <div className="mb-1.5 flex justify-between text-xs text-muted"><span>{p.modules.length} modul</span><span className="tabular-nums">{n}/{ids.length} halaman selesai</span></div>
              <Progress value={ids.length ? (n / ids.length) * 100 : 0} className="h-1.5" barClassName="bg-track-os" label={`Progres ${p.title}`} />
              {first && <Link href={first.href} className="mt-3 inline-block text-sm text-link hover:underline">{n ? "Lanjut" : "Mulai"}: {first.title}</Link>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Daftar modul satu jalur beserta artikel, lab, uji, dan statusnya. */
export function PathView({ path }: { path: OsPath }) {
  const done = useDone();
  const answers = useQuizAnswers();
  const mounted = useMounted();
  return (
    <ol className="space-y-4">
      {path.modules.map((m) => {
        const answered = mounted && m.quiz ? m.quiz.quizIds.filter((q) => answers[q]).length : 0;
        return (
          <li key={m.id} className="rounded-2xl border border-border bg-surface p-5" data-testid="os-module">
            <p className="font-mono text-xs text-track-os">{m.code}</p>
            <h2 className="mt-0.5 text-lg font-semibold tracking-tight"><Link href={m.href} className="hover:text-link hover:underline">{m.title}</Link></h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{m.description}</p>
            <ul className="mt-3 space-y-1.5">
              {m.articles.map((a) => (
                <li key={a.id}>
                  <Link href={a.href} className="flex items-start gap-2 text-sm hover:text-link">
                    {done(a.id) ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Selesai" /> : <Circle className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />}
                    {a.title}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-3 text-[13px]">
              {m.lab && <Link href={m.lab.href} className="inline-flex items-center gap-1.5 text-track-os hover:underline"><FlaskConical className="size-3.5" /> {m.lab.labId} <Clock className="ml-1 size-3.5" /> {m.lab.minutes} menit</Link>}
              {m.quiz && <Link href={m.quiz.href} className="inline-flex items-center gap-1.5 text-track-os hover:underline"><ListChecks className="size-3.5" /> Uji pemahaman {answered}/{m.quiz.quizIds.length}</Link>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
