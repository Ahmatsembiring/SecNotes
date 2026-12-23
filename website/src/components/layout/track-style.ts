import { Globe, Smartphone, BookOpen, type LucideIcon } from "lucide-react";
import type { TrackId } from "@/types/content";

/** Identitas visual per jalur: Web = biru, Android = emerald, Umum = violet. */
export const trackStyle: Record<TrackId, { icon: LucideIcon; text: string; bg: string; soft: string; border: string; bar: string; hoverSoft: string; badge: "web" | "android" | "general" }> = {
  web: { icon: Globe, text: "text-track-web", bg: "bg-track-web", soft: "bg-track-web-soft", border: "border-track-web/40", bar: "bg-track-web", hoverSoft: "hover:bg-track-web-soft", badge: "web" },
  android: { icon: Smartphone, text: "text-track-android", bg: "bg-track-android", soft: "bg-track-android-soft", border: "border-track-android/40", bar: "bg-track-android", hoverSoft: "hover:bg-track-android-soft", badge: "android" },
  general: { icon: BookOpen, text: "text-track-general", bg: "bg-track-general", soft: "bg-track-general-soft", border: "border-track-general/40", bar: "bg-track-general", hoverSoft: "hover:bg-track-general-soft", badge: "general" },
};
