"use client";

import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { DocSummary, TrackMeta } from "@/types/content";
import { ContentProvider } from "./content-provider";
import { PrefsApplier } from "./prefs-applier";
import { SearchProvider } from "@/components/search/search-provider";

export function Providers({ docs, tracks, children }: { docs: DocSummary[]; tracks: TrackMeta[]; children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={300}>
          <ContentProvider docs={docs} tracks={tracks}>
            <SearchProvider>
              <PrefsApplier />
              {children}
            </SearchProvider>
          </ContentProvider>
        </TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
