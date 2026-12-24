import type { Metadata } from "next";
import { BookA } from "lucide-react";
import { getGlossary } from "@/lib/content/reference";
import { BLUE_GLOSSARY_DOC } from "@/lib/blue/levels";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { GlossaryClient } from "@/components/reference/glossary-client";

export const metadata: Metadata = { title: "Kamus Blue Team", description: "Istilah operasi pertahanan beserta contoh dan materi terkait." };

export default function BlueGlossaryPage() {
  return (
    <PageShell>
      <ToolHeading track="blue" trackTitle="Blue Team" trackHref="/blue-team" title="Kamus Blue Team" icon={BookA}>
        Istilah yang dipakai di seluruh jalur. Istilah jaringan dan HTTP yang lebih rinci ada di glosarium API & HTTP.
      </ToolHeading>
      <GlossaryClient terms={getGlossary(BLUE_GLOSSARY_DOC)} />
    </PageShell>
  );
}
