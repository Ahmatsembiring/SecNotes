import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, SquareTerminal } from "lucide-react";
import { interactiveTools } from "@/config/site";
import { getContentIndex, getTrack } from "@/lib/content";
import { formatMinutes } from "@/lib/format";
import { getCases, getCommands, getOsLabs, getOsPaths, getOsQuizDocs, OS_ROOT } from "@/lib/os/data";
import { CHALLENGES, OUTPUT_QUESTIONS, PRACTICE } from "@/lib/os/sim/scenario";
import { PageShell } from "@/components/layout/page-shell";
import { ToolCard } from "@/components/learning/tool-card";
import { TrackProgressHeader } from "@/components/learning/track-progress-header";
import { OsSummary } from "@/components/os/os-summary";
import { PathCards } from "@/components/os/path-view";

export const metadata: Metadata = { title: "OS Security & Command Line", description: "Belajar administrasi dan keamanan Linux serta Windows dari command pertama sampai pengerasan server." };

export default function OsDashboard() {
  const idx = getContentIndex();
  const track = getTrack("os");
  const commands = getCommands();
  const labs = getOsLabs();
  const cases = getCases();
  const quizIds = getOsQuizDocs().flatMap((d) => d.quizIds);
  const start = ["references/menyiapkan-lingkungan.md", "ROADMAP.md", "linux/fundamentals/INDEX.md"].map((p) => idx.byId.get(`${OS_ROOT}/${p}`)).filter((d) => !!d);
  return (
    <PageShell>
      <header className="mb-8 max-w-3xl">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-track-os-soft text-track-os"><SquareTerminal className="size-6" /></div>
        <h1 className="text-3xl font-semibold tracking-tight">{track.title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{track.description}</p>
        <p className="mt-3 text-sm text-muted">
          {commands.length} command, {labs.length} lab, {cases.length} studi kasus, {quizIds.length} soal. Perkiraan membaca {formatMinutes(track.readingMinutes)}, praktik lab {formatMinutes(labs.reduce((s, l) => s + l.minutes, 0))}.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="start-h">
            <h2 id="start-h" className="mb-3 text-xl font-semibold tracking-tight">Mulai dari sini</h2>
            <ol className="divide-y divide-border rounded-2xl border border-border bg-surface">
              {start.map((d, i) => (
                <li key={d.id}>
                  <Link href={d.href} className="flex items-center gap-4 px-4 py-3 hover:bg-surface-2">
                    <span className="font-mono text-sm text-track-os">{i + 1}</span>
                    <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{d.title}</span><span className="block text-[13px] text-muted">{d.description}</span></span>
                    <ArrowRight className="size-4 shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="path-h">
            <h2 id="path-h" className="mb-3 text-xl font-semibold tracking-tight">Jalur belajar</h2>
            <PathCards paths={getOsPaths()} />
          </section>
          <section aria-labelledby="tool-h">
            <h2 id="tool-h" className="mb-3 text-xl font-semibold tracking-tight">Alat dan latihan</h2>
            <div className="grid gap-3 sm:grid-cols-2">{interactiveTools.filter((t) => t.track === "os").map((t) => <ToolCard key={t.href} tool={t} />)}</div>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <TrackProgressHeader trackId="os" />
          <OsSummary labIds={labs.map((l) => l.id)} caseIds={cases.map((c) => c.id)} commandIds={commands.map((c) => c.id)} quizIds={quizIds} simIds={[...PRACTICE, ...CHALLENGES, ...OUTPUT_QUESTIONS].map((t) => t.id)} />
        </aside>
      </div>
    </PageShell>
  );
}
