/**
 * Tipe & label bersama untuk data HTTP Reference (aman dipakai di server
 * maupun client). Data aslinya dibangun di lib/content/reference.ts.
 */
export const HEADER_KINDS = ["request", "response", "representation", "security", "auth", "caching", "cors", "fetch-metadata"] as const;
export type HeaderKind = (typeof HEADER_KINDS)[number];
export const RELEVANCE_LEVELS = ["tinggi", "sedang", "rendah", "tidak relevan"] as const;
export type Relevance = (typeof RELEVANCE_LEVELS)[number];
export type Lifecycle = "standard" | "legacy" | "deprecated" | "experimental";

export interface StatusEntry {
  code: number;
  name: string;
  cls: string;
  description: string;
  analogy: string;
  client: string;
  compare: { code: number; note: string; href?: string }[];
  spec: { label: string; url: string }[];
  example?: string;
  href: string;
  docId: string;
}

/** Baris tabel registry (IANA) dari dokumen ikhtisar kelas status code. */
export interface RegistryEntry {
  code: number;
  name: string;
  cls: string;
  spec: string;
  summary: string;
  /** true bila kode ini punya artikel detail (StatusEntry). */
  focused: boolean;
  href: string;
}

export interface HeaderEntry {
  name: string;
  description: string;
  kinds: HeaderKind[];
  example: string;
  relevance: { web: Relevance; android: Relevance; webview: Relevance };
  lifecycle: Lifecycle;
  spec: { label: string; url: string }[];
  href: string;
  docId: string;
}

export interface LabeledField {
  label: string;
  text: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  aliases: string[];
  summary: string;
  fields: LabeledField[];
  /** tautan dari paragraf **Materi lengkap:** — sudah diubah menjadi URL situs */
  links: { label: string; href: string }[];
  href: string;
}

export interface MethodEntry {
  method: string;
  anchor: string;
  summary: string;
  fields: LabeledField[];
  href: string;
}

export interface MessageExample {
  id: string;
  title: string;
  context: string;
  kind: "request" | "response";
  message: string;
  href: string;
}

export const KIND_LABEL: Record<HeaderKind, string> = {
  request: "Request header",
  response: "Response header",
  representation: "Representation",
  security: "Security header",
  auth: "Authentication",
  caching: "Caching",
  cors: "CORS",
  "fetch-metadata": "Fetch Metadata",
};

export const LIFECYCLE_LABEL: Record<Lifecycle, string> = {
  standard: "Standar aktif",
  legacy: "Legacy (masih didukung, ada pengganti)",
  deprecated: "Deprecated",
  experimental: "Eksperimental / dukungan terbatas",
};

export const relevanceClass: Record<Relevance, string> = {
  tinggi: "bg-success/12 text-success",
  sedang: "bg-warning/12 text-warning",
  rendah: "bg-surface-2 text-muted",
  "tidak relevan": "bg-surface-2 text-muted line-through decoration-1",
};

export const STATUS_CLASS_LABEL: Record<string, string> = {
  "1xx": "Informational",
  "2xx": "Successful",
  "3xx": "Redirection",
  "4xx": "Client Error",
  "5xx": "Server Error",
};
