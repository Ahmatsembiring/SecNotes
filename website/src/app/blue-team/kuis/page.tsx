import type { Metadata } from "next";
import { ListChecks } from "lucide-react";
import { getContentIndex } from "@/lib/content";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { QuizHub } from "@/components/quiz/quiz-hub";

export const metadata: Metadata = { title: "Kuis Blue Team", description: "Tes penempatan dan kuis beralasan untuk enam tingkat Blue Team." };

export default function BlueQuizPage() {
  const items = getContentIndex()
    .docs.filter((d) => d.track === "blue" && (d.quizIds?.length ?? 0) > 0)
    .map((d) => ({ id: d.id, title: d.title, href: d.href, description: d.description, quizIds: d.quizIds ?? [] }));
  return (
    <PageShell>
      <ToolHeading track="blue" trackTitle="Blue Team" trackHref="/blue-team" title="Kuis Blue Team" icon={ListChecks}>
        {items.length} set, {items.reduce((s, i) => s + i.quizIds.length, 0)} soal. Setiap pilihan memiliki alasan, termasuk yang keliru.
      </ToolHeading>
      <QuizHub items={items} />
    </PageShell>
  );
}
