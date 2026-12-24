import type { Metadata } from "next";
import Link from "next/link";
import { Clock, FlaskConical, ShieldCheck } from "lucide-react";
import { getContentIndex, getTrack } from "@/lib/content";
import { getLabs } from "@/lib/blue/data";
import { LEVELS, PLACEMENT_DOC, TOOLS_INDEX } from "@/lib/blue/levels";
import { interactiveTools } from "@/config/site";
import { formatMinutes } from "@/lib/format";
import { PageShell } from "@/components/layout/page-shell";
import { TrackProgressHeader } from "@/components/learning/track-progress-header";
import { ToolCard } from "@/components/learning/tool-card";
import { Doors } from "@/components/blue/doors";

export const metadata: Metadata = { title: "Blue Team Academy", description: "Belajar operasi pertahanan dari nol dengan data sintetis Kampus Arunika." };

export default function BlueTeamHome() {
  const idx = getContentIndex();
  const track = getTrack("blue");
  const { labs } = getLabs();
  const doc = (id: string) => idx.byId.get(id)?.href ?? "/blue-team/lab";
  const tools = idx.docs.filter((d) => d.track === "blue" && d.relPath.startsWith("blue-team/07-panduan-alat/") && d.id !== TOOLS_INDEX).length;
  const practice = labs.filter((l) => l.kind === "lab").reduce((s, l) => s + l.practiceMinutes, 0);
  const others = track.groups.filter((g) => !LEVELS.some((l) => g.key === "mod:" + l.folder));

  return (
    <PageShell>
      <header className="mb-8 max-w-3xl">
        <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-track-blue-soft text-track-blue"><ShieldCheck className="size-6" /></div>
        <h1 className="text-3xl font-semibold tracking-tight">{track.title}</h1>
        <p className="mt-1 text-sm font-medium text-track-blue">{track.standard}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{track.description}</p>
        <p className="mt-3 text-sm text-muted">
          Perkiraan waktu: membaca {formatMinutes(track.readingMinutes)}, praktik 24 lab inti {formatMinutes(practice)}. Keahlian dibuktikan lewat proyek dan ulasan manusia, bukan jumlah artikel yang dibaca.
        </p>
      </header>
      <section aria-label="Pintu masuk" className="mb-12">
        <Doors
          start={{ href: doc(PLACEMENT_DOC), minutes: "Sekitar 15 menit untuk tes, 8–12 jam untuk Tingkat A beserta praktiknya." }}
          tools={{ href: doc(TOOLS_INDEX), count: tools }}
          labs={labs.map(({ id, href, title }) => ({ id, href, title }))}
        />
      </section>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-12">
          <section aria-labelledby="map-h">
            <h2 id="map-h" className="text-xl font-semibold tracking-tight">Peta enam tingkat</h2>
            <p className="mb-4 mt-1 text-sm text-muted">Setiap modul memiliki materi dan satu lab. Gunakan <Link href="/blue-team/lab" className="text-link hover:underline">Peta Praktik</Link> untuk menyaring menurut waktu, OS, alat, atau status.</p>
            <ol className="space-y-4">
              {LEVELS.map((l) => (
                <li key={l.id} className="rounded-2xl border border-border bg-surface p-5">
                  <h3 className="font-semibold">{l.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{l.outcome}</p>
                  <ul className="mt-3 divide-y divide-border">
                    {l.modules.map((m) => {
                      const docs = idx.docs.filter((d) => d.track === "blue" && d.frontmatter.moduleId === m);
                      const lab = labs.find((x) => x.module === m && x.kind === "lab");
                      return (
                        <li key={m} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                          <div className="min-w-0">
                            {docs.map((d) => (
                              <Link key={d.id} href={d.href} className="block text-sm font-medium hover:text-link hover:underline">{d.title}</Link>
                            ))}
                          </div>
                          {lab && (
                            <Link href={lab.href} className="inline-flex shrink-0 items-center gap-1.5 text-[13px] text-track-blue hover:underline">
                              <FlaskConical className="size-3.5" /> {lab.id} <Clock className="ml-1 size-3.5" /> {lab.practiceMinutes} menit
                            </Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="more-h">
            <h2 id="more-h" className="mb-4 text-xl font-semibold tracking-tight">Panduan, kasus, dan pendalaman</h2>
            <div className="space-y-6">
              {others.map((g) => (
                <div key={g.key}>
                  <h3 className="font-semibold">{g.label}</h3>
                  {g.description && <p className="text-sm text-muted">{g.description}</p>}
                  <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                    {g.docs.map((d) => <li key={d.id}><Link href={d.href} className="text-sm text-link hover:underline">{d.title}</Link></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <TrackProgressHeader trackId="blue" />
          <div className="space-y-2">{interactiveTools.filter((t) => t.track === "blue").map((t) => <ToolCard key={t.href} tool={t} compact />)}</div>
        </aside>
      </div>
    </PageShell>
  );
}
