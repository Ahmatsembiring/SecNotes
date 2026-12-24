import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock, Layers, ListChecks } from "lucide-react";
import { interactiveTools, tracks as trackConfigs } from "@/config/site";
import { getContentIndex } from "@/lib/content";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/format";
import { PageShell } from "@/components/layout/page-shell";
import { trackStyle } from "@/components/layout/track-style";
import { ModuleCard } from "@/components/learning/module-card";
import { TrackProgressHeader } from "@/components/learning/track-progress-header";
import { ToolCard } from "@/components/learning/tool-card";

export const dynamicParams = false;

export function generateStaticParams() {
  // /blue-team dan /operating-system-security memiliki beranda sendiri
  return trackConfigs.filter((t) => t.id !== "blue" && t.id !== "os").map((t) => ({ track: t.slug }));
}

type Props = { params: Promise<{ track: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track } = await params;
  const t = trackConfigs.find((x) => x.slug === track);
  return t ? { title: t.title, description: t.description } : {};
}

const GROUP_INTRO: Record<string, string> = {
  intro: "Mulai di sini: indeks jalur, pemetaan, dan cara memakai dokumentasi.",
  roadmap: "Peta fase belajar yang memetakan skill ke modul-modul di bawah.",
  module: "Modul inti, diurutkan sesuai tabel di INDEX.md jalur ini.",
  supporting: "Catatan lintas kelas yang melengkapi modul inti.",
};

export default async function TrackPage({ params }: Props) {
  const { track: slug } = await params;
  const idx = getContentIndex();
  const track = idx.tracks.find((t) => t.slug === slug);
  if (!track) notFound();
  const style = trackStyle[track.id];
  const tools = interactiveTools.filter((t) => t.track === track.id);
  const quizCount = idx.docs.filter((d) => d.track === track.id).reduce((s, d) => s + d.stats.quizzes, 0);
  // nomor langkah: berlanjut antar grup, kecuali jalur bermodul (mulai ulang per modul)
  const groupStart = track.groups.map((_, gi) => (track.hasModules ? 0 : track.groups.slice(0, gi).reduce((n, g) => n + g.docs.length, 0)));

  return (
    <PageShell>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="mb-8">
            <div className={cn("mb-4 flex size-12 items-center justify-center rounded-xl", style.soft, style.text)}>
              <style.icon className="size-6" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">{track.title}</h1>
            {track.standard && <p className={cn("mt-1 text-sm font-medium", style.text)}>{track.standard}</p>}
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{track.description}</p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <li className="flex items-center gap-1.5">
                <Layers className="size-4" /> {track.moduleCount} {track.hasModules ? "bagian" : "modul"}
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="size-4" /> {track.docCount} dokumen
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="size-4" /> ± {formatMinutes(track.readingMinutes)} membaca
              </li>
              {quizCount > 0 && (
                <li className="flex items-center gap-1.5">
                  <ListChecks className="size-4" /> {quizCount} soal kuis
                </li>
              )}
            </ul>
          </div>

          {tools.length > 0 && (
            <section aria-labelledby="tools-heading" className="mb-10">
              <h2 id="tools-heading" className="mb-1 text-lg font-semibold tracking-tight">
                Alat interaktif
              </h2>
              <p className="mb-3 text-sm text-muted">Semua data diambil dari file Markdown jalur ini; tidak ada request jaringan ke sistem luar.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {tools.map((t) => (
                  <ToolCard key={t.href} tool={t} />
                ))}
              </div>
            </section>
          )}

          {track.id === "api" && (
            <Link
              href="/http-reference"
              className="mb-10 flex items-center justify-between gap-3 rounded-xl border border-track-http/40 bg-track-http-soft px-4 py-3 text-sm transition-colors hover:border-track-http"
            >
              <span>
                <span className="font-medium text-track-http">HTTP Reference Center</span>
                <span className="text-muted"> — kamus status code, header, CORS, dan glosarium yang dipakai di seluruh modul.</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-track-http" />
            </Link>
          )}

          <div className="space-y-10">
            {track.groups.map((g, gi) => {
              return (
                <section key={g.key} aria-labelledby={`g-${g.key}`}>
                  <div className="mb-3">
                    <h2 id={`g-${g.key}`} className="text-lg font-semibold tracking-tight">
                      {g.label} <span className="text-sm font-normal text-muted">({g.docs.length})</span>
                    </h2>
                    <p className="text-sm text-muted">{g.description ?? GROUP_INTRO[g.group]}</p>
                  </div>
                  <ol className="space-y-3">
                    {g.docs.map((d, di) => {
                      const step = (groupStart[gi] ?? 0) + di + 1;
                      const rec = idx.byId.get(d.id)!;
                      // outline: BAGIAN (H1 sekunder) bila ada; untuk roadmap pakai H2 (fase)
                      const outline = d.parts.length ? d.parts : g.group === "roadmap" ? rec.toc.filter((t) => t.level === 2).map((t) => t.text) : undefined;
                      return <ModuleCard key={d.id} doc={d} step={step} outline={outline} />;
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        </div>
        <aside className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <TrackProgressHeader trackId={track.id} />
        </aside>
      </div>
    </PageShell>
  );
}
