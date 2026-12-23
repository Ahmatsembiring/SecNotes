import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen, Clock, Layers } from "lucide-react";
import { tracks as trackConfigs } from "@/config/site";
import { getContentIndex } from "@/lib/content";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/format";
import { PageShell } from "@/components/layout/page-shell";
import { trackStyle } from "@/components/layout/track-style";
import { ModuleCard } from "@/components/learning/module-card";
import { TrackProgressHeader } from "@/components/learning/track-progress-header";

export const dynamicParams = false;

export function generateStaticParams() {
  return trackConfigs.map((t) => ({ track: t.slug }));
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
  let step = 0;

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
                <Layers className="size-4" /> {track.moduleCount} modul
              </li>
              <li className="flex items-center gap-1.5">
                <BookOpen className="size-4" /> {track.docCount} dokumen
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="size-4" /> ± {formatMinutes(track.readingMinutes)} membaca
              </li>
            </ul>
          </div>

          <div className="space-y-10">
            {track.groups.map((g) => (
              <section key={g.group} aria-labelledby={`g-${g.group}`}>
                <div className="mb-3">
                  <h2 id={`g-${g.group}`} className="text-lg font-semibold tracking-tight">
                    {g.label} <span className="text-sm font-normal text-muted">({g.docs.length})</span>
                  </h2>
                  <p className="text-sm text-muted">{GROUP_INTRO[g.group]}</p>
                </div>
                <ol className="space-y-3">
                  {g.docs.map((d) => {
                    step++;
                    const rec = idx.byId.get(d.id)!;
                    // outline: BAGIAN (H1 sekunder) bila ada; untuk roadmap pakai H2 (fase)
                    const outline = d.parts.length ? d.parts : g.group === "roadmap" ? rec.toc.filter((t) => t.level === 2).map((t) => t.text) : undefined;
                    return <ModuleCard key={d.id} doc={d} step={step} outline={outline} />;
                  })}
                </ol>
              </section>
            ))}
          </div>
        </div>
        <aside className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <TrackProgressHeader trackId={track.id} />
        </aside>
      </div>
    </PageShell>
  );
}
