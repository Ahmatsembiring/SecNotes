import Link from "next/link";
import { BookOpen, Clock, Code2, Layers, ListChecks, Table2, Workflow } from "lucide-react";
import { getContentIndex } from "@/lib/content";
import { getClientContent } from "@/lib/content/client-data";
import { interactiveTools, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/format";
import { PageShell } from "@/components/layout/page-shell";
import { SearchTrigger } from "@/components/layout/search-trigger";
import { trackStyle } from "@/components/layout/track-style";
import { PathCard } from "@/components/dashboard/path-card";
import { BookmarkedArticles, ContinueReading, OverallProgress, RecentlyOpened } from "@/components/dashboard/activity";
import { LearningRoadmap } from "@/components/dashboard/roadmap";
import { ToolCard } from "@/components/learning/tool-card";

export default function HomePage() {
  const idx = getContentIndex();
  const { tracks } = getClientContent();
  const learningTracks = tracks.filter((t) => t.id !== "general");
  const total = idx.docs.reduce(
    (a, d) => ({
      minutes: a.minutes + d.stats.readingMinutes,
      tables: a.tables + d.stats.tables,
      code: a.code + d.stats.codeBlocks,
      diagrams: a.diagrams + d.stats.diagrams,
      quizzes: a.quizzes + d.stats.quizzes,
    }),
    { minutes: 0, tables: 0, code: 0, diagrams: 0, quizzes: 0 },
  );
  const stats = [
    { icon: BookOpen, label: "Dokumen", value: idx.docs.length },
    { icon: Layers, label: "Kategori OWASP", value: idx.docs.filter((d) => d.code).length },
    { icon: Clock, label: "Total waktu baca", value: formatMinutes(total.minutes) },
    { icon: Table2, label: "Tabel", value: total.tables },
    { icon: Code2, label: "Code block", value: total.code },
    { icon: Workflow, label: "Diagram", value: total.diagrams },
    { icon: ListChecks, label: "Soal kuis", value: total.quizzes },
  ];
  const codedTracks = learningTracks.filter((t) => idx.docs.some((d) => d.track === t.id && d.code));
  const supporting = [
    ...idx.docs.filter((d) => d.group === "supporting" || d.group === "roadmap"),
    ...idx.docs.filter((d) => d.track === "general" && d.group !== "supporting"),
  ];

  return (
    <PageShell wide>
      {/* Welcome */}
      <section className="relative mb-10 overflow-hidden rounded-3xl border border-border bg-surface px-6 py-10 sm:px-10 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:radial-gradient(circle_at_1px_1px,var(--border)_1px,transparent_0)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        />
        <div className="relative max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Personal Knowledge Base</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Selamat datang di {siteConfig.name}</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            Catatan belajar keamanan aplikasi Web, Android, dan API — plus pusat referensi HTTP — dibaca langsung dari file Markdown di repositori ini.
            Lanjutkan dari posisi terakhir, cari materi apa pun, kerjakan kuis, dan simpan catatan pribadi tanpa mengubah dokumen aslinya.
          </p>
          <SearchTrigger large className="mt-6 max-w-xl" />
        </div>
      </section>

      {/* Statistik */}
      <section aria-label="Statistik dokumentasi" className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-surface px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <s.icon className="size-3.5" /> {s.label}
            </p>
            <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight" data-testid={`stat-${s.label}`}>
              {s.value}
            </p>
          </div>
        ))}
      </section>

      {/* Learning paths */}
      <section aria-labelledby="paths-heading" className="mb-10">
        <h2 id="paths-heading" className="mb-4 text-lg font-semibold tracking-tight">
          Learning path
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {learningTracks.map((t) => (
            <PathCard key={t.id} track={t} />
          ))}
        </div>
      </section>

      {/* Alat interaktif */}
      <section aria-labelledby="tools-heading" className="mb-10">
        <h2 id="tools-heading" className="mb-1 text-lg font-semibold tracking-tight">
          Alat belajar interaktif
        </h2>
        <p className="mb-4 text-sm text-muted">Kamus, explorer, glosarium, dan kuis memakai data statis dari Markdown — tidak ada request jaringan ke sistem nyata.</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {interactiveTools.map((t) => (
            <ToolCard key={t.href} tool={t} />
          ))}
        </div>
      </section>

      {/* Aktivitas */}
      <section aria-label="Aktivitas belajar" className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <ContinueReading />
        <OverallProgress />
        <RecentlyOpened />
        <BookmarkedArticles />
      </section>

      {/* Roadmap */}
      <section aria-labelledby="roadmap-heading" className="mb-10">
        <h2 id="roadmap-heading" className="mb-1 text-lg font-semibold tracking-tight">
          Learning roadmap
        </h2>
        <p className="mb-5 text-sm text-muted">
          Urutan mengikuti tabel di INDEX.md tiap jalur. Jalur API Security dan HTTP Reference ditampilkan per modul/bagian beserta progresnya.
        </p>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {learningTracks.map((t) => {
            const st = trackStyle[t.id];
            return (
              <div key={t.id} className="min-w-0 rounded-2xl border border-border bg-surface p-5">
                <h3 className={cn("mb-4 flex items-center gap-2 text-sm font-semibold", st.text)}>
                  <st.icon className="size-4" /> {t.title}
                </h3>
                <LearningRoadmap track={t} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick navigation */}
      <section aria-labelledby="quick-heading">
        <h2 id="quick-heading" className="mb-4 text-lg font-semibold tracking-tight">
          Navigasi cepat
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {codedTracks.map((t) => {
            const st = trackStyle[t.id];
            const modules = idx.docs.filter((d) => d.track === t.id && d.code);
            return (
              <div key={t.id} className="rounded-2xl border border-border bg-surface p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{t.shortTitle} — kategori OWASP</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {modules.map((d) => (
                    <Link
                      key={d.id}
                      href={d.href}
                      title={d.title}
                      className={cn("rounded-md border border-border py-2 text-center font-mono text-xs font-semibold transition-colors hover:border-transparent", st.text, st.hoverSoft)}
                    >
                      {d.code ?? "•"}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Dokumentasi pendukung & umum</p>
            <ul className="space-y-1">
              {supporting.map((d) => {
                const st = trackStyle[d.track];
                return (
                  <li key={d.id}>
                    <Link href={d.href} className="flex items-center gap-2 rounded-md px-1.5 py-1 text-[13px] hover:bg-surface-2">
                      <st.icon className={cn("size-3.5 shrink-0", st.text)} />
                      <span className="truncate">{d.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[11px] text-muted">Warna ikon: biru = Web, hijau = Android, oranye = API, violet = HTTP Reference, abu-abu = umum.</p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
