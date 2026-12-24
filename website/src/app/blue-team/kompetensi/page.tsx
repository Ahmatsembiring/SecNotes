import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";
import { getContentIndex } from "@/lib/content";
import { getLabs } from "@/lib/blue/data";
import { LEVELS } from "@/lib/blue/levels";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { CompetencyClient, type CompetencyRow } from "@/components/blue/competency-client";

export const metadata: Metadata = { title: "Kompetensi Blue Team", description: "Status dibaca, praktik selesai, lulus otomatis, dan menunggu ulasan." };

export default function CompetencyPage() {
  const idx = getContentIndex();
  const { labs } = getLabs();
  const quizOf = (level: string) => idx.docs.find((d) => d.track === "blue" && d.frontmatter.quizLevel === level)?.quizIds ?? [];
  const groups: { title: string; quizIds: string[]; rows: CompetencyRow[] }[] = LEVELS.map((l) => ({
    title: l.title,
    quizIds: quizOf(l.id),
    rows: l.modules.map((m): CompetencyRow => {
      const doc = idx.docs.find((d) => d.track === "blue" && d.frontmatter.moduleId === m);
      const lab = labs.find((x) => x.module === m && x.kind === "lab");
      return { id: m, title: doc?.title.replace(/^[A-F]\d — /, "") ?? m, competency: String(doc?.frontmatter.competency ?? lab?.question ?? ""), article: doc && { id: doc.id, href: doc.href }, lab: lab && { id: lab.id, href: lab.href } };
    }),
  }));
  for (const [kind, title] of [["proyek", "Proyek akhir"], ["pendalaman", "Pendalaman peran"]] as const) {
    groups.push({
      title,
      quizIds: [],
      rows: labs.filter((l) => l.kind === kind).map((l) => {
        const doc = l.article ? idx.byId.get(l.article) : undefined;
        return { id: l.id, title: l.title, competency: l.question, article: doc && { id: doc.id, href: doc.href }, lab: { id: l.id, href: l.href } };
      }),
    });
  }
  return (
    <PageShell>
      <ToolHeading track="blue" trackTitle="Blue Team" trackHref="/blue-team" title="Kompetensi & Status Belajar" icon={BadgeCheck}>
        “Dibaca” berarti Anda menandai materi selesai. “Lulus otomatis” hanya mencakup soal objektif. Mutu argumen tetap memerlukan ulasan manusia dengan rubrik.
      </ToolHeading>
      <CompetencyClient groups={groups} />
    </PageShell>
  );
}
