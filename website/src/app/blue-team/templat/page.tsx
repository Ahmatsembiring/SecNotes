import type { Metadata } from "next";
import { Download, FileStack } from "lucide-react";
import { getTemplates } from "@/lib/blue/data";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Templat Kerja & Portofolio", description: "Templat Blue Team kosong dan contoh terisi dengan data fiktif." };
const url = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/blue-team/berkas/templat/${p}`;

export default function TemplatesPage() {
  const list = getTemplates();
  return (
    <PageShell>
      <ToolHeading track="blue" trackTitle="Blue Team" trackHref="/blue-team" title="Templat Kerja & Portofolio" icon={FileStack}>
        {list.length} templat, masing-masing dalam versi kosong dan satu contoh terisi. Contoh merujuk ID bukti yang ada di lab. Samarkan identitas sebelum membagikan hasil kerja.
      </ToolHeading>
      <ul className="space-y-4">
        {list.map((t) => (
          <li key={t.slug} id={t.slug} className="scroll-mt-24 rounded-xl border border-border bg-surface p-5" data-testid="template-item">
            <h2 className="font-semibold">{t.title}</h2>
            <p className="mt-1 text-sm text-muted">{t.description}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={url(`kosong/${t.file}`)} download className={buttonVariants({ size: "sm" })}><Download /> Kosong</a>
              <a href={url(`terisi/${t.file}`)} download className={buttonVariants({ size: "sm", variant: "secondary" })}><Download /> Contoh terisi</a>
            </div>
            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-muted">Pratinjau contoh terisi</summary>
              <pre tabIndex={0} className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-surface-2 p-4 font-mono text-[12.5px]">{t.filled}</pre>
            </details>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
