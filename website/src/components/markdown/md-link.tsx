import Link from "next/link";
import { ExternalLink } from "lucide-react";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  "data-doc-id"?: string;
  "data-external"?: string;
  "data-broken-link"?: string;
  "data-unsafe-link"?: string;
  "data-code-ref"?: string;
};

export function MdLink({ href, children, ...rest }: Props) {
  if (rest["data-broken-link"] !== undefined) {
    return (
      <span className="cursor-help border-b border-dashed border-danger/70" title={`Tautan tidak ditemukan di repositori: ${rest["data-broken-link"]}`}>
        {children}
      </span>
    );
  }
  if (rest["data-unsafe-link"] !== undefined || !href) {
    return <span title="Tautan dinonaktifkan (protokol tidak diizinkan)">{children}</span>;
  }
  if (href.startsWith("#")) return <a href={href}>{children}</a>;
  if (rest["data-external"] !== undefined) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer nofollow">
        {children}
        <ExternalLink className="ml-0.5 inline size-[0.75em] -translate-y-px opacity-70" aria-hidden />
        <span className="sr-only"> (membuka tab baru)</span>
      </a>
    );
  }
  return (
    <Link href={href} data-doc-id={rest["data-doc-id"]} title={rest["data-code-ref"] !== undefined ? "Buka dokumen ini" : undefined}>
      {children}
    </Link>
  );
}
