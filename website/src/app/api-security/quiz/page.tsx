import type { Metadata } from "next";
import { ListChecks } from "lucide-react";
import { getContentIndex } from "@/lib/content";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { QuizHub } from "@/components/quiz/quiz-hub";

export const metadata: Metadata = {
  title: "Kuis Interaktif",
  description: "Kuis per modul API Security dan HTTP Reference: pilihan ganda, benar/salah, mencocokkan, interpretasi pesan HTTP statis, dan studi kasus desain keamanan.",
};

export default function QuizHubPage() {
  const idx = getContentIndex();
  const items = idx.docs
    .filter((d) => (d.track === "api" || d.track === "http") && (d.quizIds?.length ?? 0) > 0)
    .map((d) => ({ id: d.id, title: d.title, href: d.href, description: d.description, quizIds: d.quizIds ?? [] }));
  const total = items.reduce((s, i) => s + i.quizIds.length, 0);
  return (
    <PageShell>
      <ToolHeading track="api" trackTitle="API Security" trackHref="/api-security" title="Kuis Interaktif" icon={ListChecks}>
        {items.length} set kuis · {total} soal. Setiap soal menjelaskan mengapa jawaban benar dan mengapa pilihan lain kurang tepat. Soal ditulis di file Markdown (blok <code className="font-mono text-[13px]">```quiz</code>) sehingga bisa
        ditambah atau diperbaiki langsung dari VS Code.
      </ToolHeading>
      <QuizHub items={items} />
    </PageShell>
  );
}
