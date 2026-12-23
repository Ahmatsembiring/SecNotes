import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContentIndex, getDocBySlug, getPrevNext, getRelated, getTrack } from "@/lib/content";
import { MarkdownContent } from "@/components/markdown/markdown-content";
import { ReaderShell } from "@/components/documentation/reader-shell";
import { Breadcrumb, DocMeta, PrevNext, RelatedDocs } from "@/components/documentation/doc-parts";
import { CompletionCard, DocActions } from "@/components/documentation/doc-actions";

// true: dokumen baru langsung bisa dibuka di dev tanpa restart. Aman — slug hanya
// dicocokkan ke indeks hasil discovery; slug tak dikenal → notFound() (404).
export const dynamicParams = true;

export function generateStaticParams() {
  return getContentIndex().docs.map((d) => ({ slug: d.slug }));
}

type Props = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) return { title: "Dokumen tidak ditemukan" };
  return { title: doc.title, description: doc.description };
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) notFound();
  const track = getTrack(doc.track);
  const { prev, next } = getPrevNext(doc);
  const related = getRelated(doc);

  return (
    <ReaderShell docId={doc.id} trackId={doc.track} toc={doc.toc} prevHref={prev?.href} nextHref={next?.href}>
      <article data-doc-id={doc.id} data-testid="doc-article">
        <Breadcrumb doc={doc} track={track} />
        <header className="mb-8 space-y-4 border-b border-border pb-6">
          <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight sm:text-[2.1rem]" data-testid="doc-title">
            {doc.title}
          </h1>
          <DocMeta doc={doc} track={track} />
          <DocActions docId={doc.id} />
        </header>
        <MarkdownContent doc={doc} />
        <div className="mt-14 space-y-10">
          <CompletionCard docId={doc.id} />
          <RelatedDocs outgoing={related.outgoing} incoming={related.incoming} />
          <PrevNext prev={prev} next={next} track={track} />
        </div>
      </article>
    </ReaderShell>
  );
}
