import type { Metadata } from "next";
import { ListChecks } from "lucide-react";
import { getOsQuizDocs } from "@/lib/os/data";
import { QuizHub } from "@/components/quiz/quiz-hub";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Uji Pemahaman OS", description: "Soal per modul dan per command, dari beginner sampai expert." };

export default function AssessmentPage() {
  const items = getOsQuizDocs();
  const modules = items.filter((i) => !i.command);
  const commands = items.length - modules.length;
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Uji Pemahaman OS" icon={ListChecks}>
        {modules.length} uji modul berisi {modules.reduce((s, i) => s + i.quizIds.length, 0)} soal. Selain itu, {commands} halaman command masing-masing memiliki satu soal.
      </ToolHeading>
      <QuizHub items={modules} />
    </PageShell>
  );
}
