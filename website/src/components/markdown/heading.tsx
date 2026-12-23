import { Link2 } from "lucide-react";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export function Heading({ as: Tag, id, children }: { as: HeadingTag; id?: string; children?: React.ReactNode }) {
  return (
    <Tag id={id} className="group" data-heading={Tag}>
      {children}
      {id && (
        <a
          href={`#${id}`}
          className="no-print ml-2 inline-flex translate-y-[-0.1em] align-middle text-muted no-underline opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          aria-label="Salin tautan ke bagian ini"
        >
          <Link2 className="size-[0.8em]" />
        </a>
      )}
    </Tag>
  );
}
