import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { toJsxRuntime, type Components } from "hast-util-to-jsx-runtime";
import type { DocRecord } from "@/types/content";
import { renderDocToHast } from "@/lib/content/render-pipeline";
import { Heading } from "./heading";
import { MdLink } from "./md-link";
import { Blockquote, Paragraph } from "./callout";
import { TableBlock } from "./table-block";
import { CodeBlock } from "./code-block";
import { MermaidDiagram } from "./mermaid-diagram";
import { QuizBlock } from "@/components/quiz/quiz-block";

type AnyProps = Record<string, unknown> & { children?: React.ReactNode };

const heading = (as: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") =>
  function H({ id, children }: AnyProps) {
    return (
      <Heading as={as} id={id as string | undefined}>
        {children}
      </Heading>
    );
  };

const components: Partial<Components> = {
  h1: heading("h1"),
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  h5: heading("h5"),
  h6: heading("h6"),
  a: MdLink as Components["a"],
  blockquote: Blockquote as Components["blockquote"],
  p: Paragraph as Components["p"],
  table: ({ children }: AnyProps) => <TableBlock>{children}</TableBlock>,
  pre: (props: AnyProps) => (
    <CodeBlock lang={String(props["data-lang"] ?? "text")} code={String(props["data-code"] ?? "")}>
      {props.children}
    </CodeBlock>
  ),
  div: (props: AnyProps) =>
    props["data-mermaid"] !== undefined ? (
      <MermaidDiagram code={typeof props.children === "string" ? props.children : String(props.children ?? "")} />
    ) : props["data-quiz"] !== undefined ? (
      <QuizBlock source={typeof props.children === "string" ? props.children : String(props.children ?? "")} />
    ) : (
      <div>{props.children}</div>
    ),
  img: ({ src, alt, title }: AnyProps) =>
    src ? (
      // eslint-disable-next-line @next/next/no-img-element -- dimensi gambar Markdown tidak diketahui saat build
      <img src={String(src)} alt={String(alt ?? "")} title={title as string | undefined} loading="lazy" decoding="async" />
    ) : (
      <span className="text-sm text-muted">[gambar tidak tersedia: {String(alt ?? "")}]</span>
    ),
  input: (props: AnyProps) => <input type="checkbox" checked={!!props.checked} disabled readOnly aria-label="Item checklist" />,
};

/** Server component: render isi Markdown lengkap sebuah dokumen. */
export async function MarkdownContent({ doc }: { doc: DocRecord }) {
  const { hast } = await renderDocToHast(doc);
  return <div className="doc-prose">{toJsxRuntime(hast, { Fragment, jsx, jsxs, components })}</div>;
}
