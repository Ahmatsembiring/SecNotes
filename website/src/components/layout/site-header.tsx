"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Tooltip } from "@/components/ui/tooltip";
import { useSearchDialog } from "@/components/search/search-provider";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { SearchTrigger } from "./search-trigger";
import { learningNav, primaryNav, toolsNav } from "./nav-items";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

export function SiteHeader({ leading }: { leading?: React.ReactNode }) {
  const pathname = usePathname();
  const { open } = useSearchDialog();
  return (
    <header data-site-header className="no-print sticky top-0 z-40 h-[var(--header-h)] border-b border-border bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-full max-w-[100rem] items-center gap-2 px-3 sm:px-5">
        {leading}
        <Link href="/" className="mr-2 shrink-0 rounded-md" aria-label="Beranda SecNotes">
          <Logo />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition-colors xl:px-3",
                isActive(pathname, item.href) ? "bg-surface-2 text-fg" : "text-muted hover:text-fg",
              )}
            >
              <span className="xl:hidden">{item.short}</span>
              <span className="hidden xl:inline">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <SearchTrigger className="mr-1 hidden w-48 md:flex xl:w-64 2xl:w-72" />
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => open()} aria-label="Cari">
            <Search />
          </Button>
          <nav aria-label="Fitur belajar" className="hidden items-center lg:flex">
            {learningNav.slice(1).map((item) => (
              <Tooltip key={item.href} content={item.label}>
                <Link
                  href={item.href}
                  aria-label={item.label}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg transition-colors",
                    isActive(pathname, item.href) ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
                  )}
                >
                  <item.icon className="size-4" />
                </Link>
              </Tooltip>
            ))}
          </nav>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu" data-testid="mobile-menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" title="Menu">
              <nav className="flex flex-col gap-1 p-3" aria-label="Menu seluler">
                <p className="px-2 pb-1 pt-2 text-xs font-medium text-muted">Learning Path</p>
                {[{ href: "/", label: "Dashboard", icon: null }, ...primaryNav].map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className={cn("flex items-center gap-2 rounded-md px-2 py-2 text-sm", pathname === item.href ? "bg-surface-2 text-fg" : "text-muted hover:text-fg")}
                    >
                      {item.icon && <item.icon className="size-4" />}
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                <p className="px-2 pb-1 pt-4 text-xs font-medium text-muted">Alat interaktif</p>
                {toolsNav.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className={cn("flex items-center gap-2 rounded-md px-2 py-2 text-sm", isActive(pathname, item.href) ? "bg-surface-2 text-fg" : "text-muted hover:text-fg")}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
                <p className="px-2 pb-1 pt-4 text-xs font-medium text-muted">Belajar</p>
                {learningNav.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className={cn("flex items-center gap-2 rounded-md px-2 py-2 text-sm", isActive(pathname, item.href) ? "bg-surface-2 text-fg" : "text-muted hover:text-fg")}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
