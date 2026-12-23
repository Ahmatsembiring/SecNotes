import type { Metadata } from "next";
import { ScanSearch } from "lucide-react";
import { getReferenceData, GLOSSARY_DOC, METHODS_DOC } from "@/lib/content/reference";
import { getContentIndex } from "@/lib/content";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { HttpExplorer } from "@/components/reference/http-explorer";

export const metadata: Metadata = {
  title: "HTTP Message Explorer",
  description: "Klik method, URL, status code, header, dan body sebuah pesan HTTP statis untuk melihat definisi, fungsi, dan cara kerjanya.",
};

export default function ExplorerPage() {
  const ref = getReferenceData();
  const idx = getContentIndex();
  const bola = idx.docs.find((d) => d.track === "api" && d.code === "API1");
  const statusHref = new Map(ref.statuses.map((s) => [s.code, s.href]));
  const statuses = [
    ...ref.statuses.map((s) => ({ code: s.code, name: s.name, description: s.description, href: s.href })),
    ...ref.registry.filter((r) => !statusHref.has(r.code)).map((r) => ({ code: r.code, name: r.name, description: r.summary, href: r.href })),
  ];
  return (
    <PageShell wide>
      <ToolHeading track="http" trackTitle="HTTP Reference" trackHref="/http-reference" title="HTTP Message Explorer" icon={ScanSearch}>
        Pesan di sini adalah contoh statis dengan domain fiktif <code className="font-mono text-[13px]">.example</code>. Explorer hanya membaca teks — tidak ada request yang dikirim ke server mana
        pun.
      </ToolHeading>
      <HttpExplorer
        messages={ref.messages}
        statuses={statuses}
        headers={ref.headers}
        methods={ref.methods}
        glossary={ref.glossary}
        links={{ bola: bola?.href, glossary: idx.byId.get(GLOSSARY_DOC)?.href, methods: idx.byId.get(METHODS_DOC)?.href }}
      />
    </PageShell>
  );
}
