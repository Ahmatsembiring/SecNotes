import { Bookmark, LineChart, NotebookPen, Search, Globe, Smartphone, Network, Library, SquareTerminal, ShieldCheck, type LucideIcon } from "lucide-react";
import { interactiveTools } from "@/config/site";
import { toolIcons } from "@/components/learning/tool-card";

export const primaryNav: { href: string; label: string; short: string; icon: LucideIcon }[] = [
  { href: "/web-security", label: "Web Security", short: "Web", icon: Globe },
  { href: "/android-security", label: "Android Security", short: "Android", icon: Smartphone },
  { href: "/api-security", label: "API Security", short: "API", icon: Network },
  { href: "/http-reference", label: "HTTP Reference", short: "HTTP Ref", icon: Library },
  { href: "/operating-system-security", label: "OS Security", short: "OS", icon: SquareTerminal },
  { href: "/blue-team", label: "Blue Team", short: "Blue", icon: ShieldCheck },
];

export const learningNav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/search", label: "Pencarian", icon: Search },
  { href: "/bookmarks", label: "Bookmark", icon: Bookmark },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/notes", label: "Catatan", icon: NotebookPen },
];

export const toolsNav: { href: string; label: string; icon: LucideIcon }[] = interactiveTools.map((t) => ({
  href: t.href,
  label: t.title,
  icon: toolIcons[t.icon],
}));
