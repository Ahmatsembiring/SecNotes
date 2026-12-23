import type { Metadata } from "next";
import Link from "next/link";
import { Hash } from "lucide-react";
import { getReferenceData } from "@/lib/content/reference";
import { getContentIndex } from "@/lib/content";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { StatusDictionary } from "@/components/reference/status-dictionary";

export const metadata: Metadata = {
  title: "Status Code Dictionary",
  description: "Kamus status code HTTP: definisi, analogi, contoh response, perbandingan, dan referensi RFC.",
};

export default function StatusCodesPage() {
  const { statuses, registry } = getReferenceData();
  const overview = getContentIndex().byId.get("http-reference/status-codes/INDEX.md");
  return (
    <PageShell wide>
      <ToolHeading track="http" trackTitle="HTTP Reference" trackHref="/http-reference" title="Status Code Dictionary" icon={Hash}>
        Cari status code berdasarkan nomor atau nama. Data diambil dari artikel Markdown di <code className="font-mono text-[13px]">http-reference/status-codes/</code>.
        {overview && (
          <>
            {" "}
            Penjelasan konsep kelas status ada di{" "}
            <Link href={overview.href} className="text-link hover:underline">
              {overview.title}
            </Link>
            .
          </>
        )}
      </ToolHeading>
      <StatusDictionary statuses={statuses} registry={registry} />
    </PageShell>
  );
}
