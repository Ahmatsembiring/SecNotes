import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, Laptop, Package, Wrench } from "lucide-react";
import { getContentIndex } from "@/lib/content";
import { getLab, getLabs, readLabDoc } from "@/lib/blue/data";
import { LabMarkdown } from "@/lib/blue/render";
import { labSchema } from "@/lib/blue/schema";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { LabClient } from "@/components/blue/lab-client";

export const dynamicParams = true;
export function generateStaticParams() {
  return getLabs().labs.map((l) => ({ id: l.slug }));
}
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lab = getLab((await params).id);
  return lab ? { title: `${lab.id} — ${lab.title}`, description: lab.question } : { title: "Lab tidak ditemukan" };
}

export default async function LabPage({ params }: Props) {
  const lab = getLab((await params).id);
  if (!lab) notFound();
  const { labs } = getLabs();
  const idx = getContentIndex();
  const article = lab.article ? idx.byId.get(lab.article) : undefined;
  const hints = readLabDoc(lab, "hints.md").split(/^## Petunjuk \d+\s*$/m).slice(1);
  const at = labs.findIndex((l) => l.id === lab.id);
  const next = labs[at + 1];
  const meta = [
    { icon: Clock, text: `Baca ± ${lab.readMinutes} menit, praktik ± ${lab.practiceMinutes} menit` },
    { icon: Laptop, text: lab.os.join(", ") },
    { icon: Wrench, text: lab.tools.join(", ") },
    { icon: Package, text: `Mode ${lab.mode}, ${lab.install}` },
  ];
  return (
    <PageShell>
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-[13px] text-muted">
        <Link href="/" className="hover:text-fg">Beranda</Link>
        <ChevronRight className="size-3.5" />
        <Link href="/blue-team" className="hover:text-fg">Blue Team</Link>
        <ChevronRight className="size-3.5" />
        <Link href="/blue-team/lab" className="hover:text-fg">Peta Praktik</Link>
        <ChevronRight className="size-3.5" />
        <span className="text-fg">{lab.id}</span>
      </nav>
      <header className="mb-6">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="blue">{lab.id}</Badge>
          {lab.module && <Badge>Modul {lab.module}</Badge>}
          <Badge>Simulasi sintetis</Badge>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl" data-testid="lab-title">{lab.title}</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed">{lab.question}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
          {meta.map((m) => <li key={m.text} className="inline-flex items-center gap-1.5"><m.icon className="size-3.5" /> {m.text}</li>)}
        </ul>
        {(article || lab.prerequisites.length > 0) && (
          <p className="mt-2 text-sm text-muted">
            {article && <>Materi: <Link href={article.href} className="text-link hover:underline">{article.title}</Link>. </>}
            {lab.prerequisites.length > 0 && <>Prasyarat: {lab.prerequisites.join("; ")}.</>}
          </p>
        )}
      </header>
      <LabClient
        lab={labSchema.parse(lab)}
        brief={<LabMarkdown lab={lab} name="brief.md" />}
        walkthrough={<LabMarkdown lab={lab} name="walkthrough.md" />}
        hints={hints.map((h, i) => <LabMarkdown key={i} lab={lab} name="hints.md" body={h} />)}
        solution={<LabMarkdown lab={lab} name="solution.md" />}
        rubric={<LabMarkdown lab={lab} name="rubric.md" />}
      />
      {next && <p className="mt-12 border-t border-border pt-5 text-sm">Berikutnya: <Link href={next.href} className="text-link hover:underline">{next.id} — {next.title}</Link></p>}
    </PageShell>
  );
}
