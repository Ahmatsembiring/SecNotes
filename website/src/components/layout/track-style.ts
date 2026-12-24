import { Globe, Smartphone, BookOpen, Network, Library, SquareTerminal, ShieldCheck, type LucideIcon } from "lucide-react";
import type { TrackId } from "@/types/content";

type BadgeVariant = "web" | "android" | "api" | "http" | "os" | "blue" | "general";

/** Identitas visual per jalur: Web = biru, Android = emerald, API = oranye, HTTP Reference = violet, OS Security = magenta, Blue Team = cyan, Umum = slate. */
export const trackStyle: Record<TrackId, { icon: LucideIcon; text: string; bg: string; soft: string; border: string; bar: string; hoverSoft: string; badge: BadgeVariant }> = {
  web: { icon: Globe, text: "text-track-web", bg: "bg-track-web", soft: "bg-track-web-soft", border: "border-track-web/40", bar: "bg-track-web", hoverSoft: "hover:bg-track-web-soft", badge: "web" },
  android: { icon: Smartphone, text: "text-track-android", bg: "bg-track-android", soft: "bg-track-android-soft", border: "border-track-android/40", bar: "bg-track-android", hoverSoft: "hover:bg-track-android-soft", badge: "android" },
  api: { icon: Network, text: "text-track-api", bg: "bg-track-api", soft: "bg-track-api-soft", border: "border-track-api/40", bar: "bg-track-api", hoverSoft: "hover:bg-track-api-soft", badge: "api" },
  http: { icon: Library, text: "text-track-http", bg: "bg-track-http", soft: "bg-track-http-soft", border: "border-track-http/40", bar: "bg-track-http", hoverSoft: "hover:bg-track-http-soft", badge: "http" },
  os: { icon: SquareTerminal, text: "text-track-os", bg: "bg-track-os", soft: "bg-track-os-soft", border: "border-track-os/40", bar: "bg-track-os", hoverSoft: "hover:bg-track-os-soft", badge: "os" },
  blue: { icon: ShieldCheck, text: "text-track-blue", bg: "bg-track-blue", soft: "bg-track-blue-soft", border: "border-track-blue/40", bar: "bg-track-blue", hoverSoft: "hover:bg-track-blue-soft", badge: "blue" },
  general: { icon: BookOpen, text: "text-track-general", bg: "bg-track-general", soft: "bg-track-general-soft", border: "border-track-general/40", bar: "bg-track-general", hoverSoft: "hover:bg-track-general-soft", badge: "general" },
};

/** Hapus prefiks kode standar dari judul, mis. "A01:2021 — X" → "X", "API1:2023 - Y" → "Y". */
export function stripCodePrefix(title: string): string {
  return title.replace(/^(?:[A-Z]\d{2}|API\d{1,2}):\d{4}\s*[—–-]\s*/, "");
}
