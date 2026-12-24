import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import { getLabs } from "@/lib/blue/data";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { LabMap } from "@/components/blue/lab-map";

export const metadata: Metadata = { title: "Peta Praktik Blue Team", description: "Saring lab, proyek, dan pendalaman menurut tingkat, OS, waktu, alat, dan status." };

export default function LabIndexPage() {
  const labs = getLabs().labs.map(({ id, href, title, question, kind, level, module, practiceMinutes, tools, os, mode, install }) => ({ id, href, title, question, kind, level, module, practiceMinutes, tools, os, mode, install }));
  return (
    <PageShell>
      <ToolHeading track="blue" trackTitle="Blue Team" trackHref="/blue-team" title="Peta Praktik" icon={FlaskConical}>
        Semua praktik memakai data sintetis dan dapat dikerjakan tanpa server SIEM atau akun cloud. Durasi adalah perkiraan penulis.
      </ToolHeading>
      <LabMap labs={labs} />
    </PageShell>
  );
}
