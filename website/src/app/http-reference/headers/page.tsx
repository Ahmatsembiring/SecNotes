import type { Metadata } from "next";
import { Tags } from "lucide-react";
import { getReferenceData } from "@/lib/content/reference";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { HeaderDictionary } from "@/components/reference/header-dictionary";

export const metadata: Metadata = {
  title: "Header Dictionary",
  description: "Kamus HTTP header: request, response, security, authentication, caching, dan CORS — beserta relevansinya untuk website, Android native, dan WebView.",
};

export default function HeadersPage() {
  const { headers } = getReferenceData();
  return (
    <PageShell wide>
      <ToolHeading track="http" trackTitle="HTTP Reference" trackHref="/http-reference" title="Header Dictionary" icon={Tags}>
        Filter berdasarkan kategori dan relevansi platform. Relevansi menggambarkan siapa yang <em>memproses</em> header tersebut: banyak security header hanya ditegakkan oleh browser, sehingga
        tidak berpengaruh pada client Android native yang memakai HTTP library biasa. Tidak semua header wajib dipasang di semua API.
      </ToolHeading>
      <HeaderDictionary headers={headers} />
    </PageShell>
  );
}
