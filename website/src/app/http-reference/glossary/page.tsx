import type { Metadata } from "next";
import Link from "next/link";
import { BookA } from "lucide-react";
import { getReferenceData, GLOSSARY_DOC } from "@/lib/content/reference";
import { getContentIndex } from "@/lib/content";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { GlossaryClient } from "@/components/reference/glossary-client";

export const metadata: Metadata = {
  title: "Glosarium API & HTTP",
  description: "Istilah API dan HTTP — definisi, fungsi, cara kerja, contoh, dan istilah terkait.",
};

export default function GlossaryPage() {
  const { glossary } = getReferenceData();
  const doc = getContentIndex().byId.get(GLOSSARY_DOC);
  return (
    <PageShell>
      <ToolHeading track="http" trackTitle="HTTP Reference" trackHref="/http-reference" title="Glosarium API & HTTP" icon={BookA}>
        Klik sebuah istilah untuk melihat penjelasan lengkapnya. Istilah terkait bisa diklik untuk berpindah.
        {doc && (
          <>
            {" "}
            Versi artikel lengkap:{" "}
            <Link href={doc.href} className="text-link hover:underline">
              {doc.title}
            </Link>
            .
          </>
        )}
      </ToolHeading>
      <GlossaryClient terms={glossary} />
    </PageShell>
  );
}
