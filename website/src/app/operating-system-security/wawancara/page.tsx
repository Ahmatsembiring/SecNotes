import type { Metadata } from "next";
import { MessagesSquare } from "lucide-react";
import { getInterview } from "@/lib/os/data";
import { InterviewClient } from "@/components/os/interview-client";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Persiapan Wawancara", description: "Pertanyaan wawancara menurut bidang dan tingkat beserta kerangka jawaban." };

export default function InterviewPage() {
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Persiapan Wawancara" icon={MessagesSquare}>
        Jawab dengan suara lebih dulu, baru buka kerangkanya. Ceritakan pengalaman nyata; lab boleh disebut sebagai latihan, dengan jujur.
      </ToolHeading>
      <InterviewClient items={getInterview()} />
    </PageShell>
  );
}
