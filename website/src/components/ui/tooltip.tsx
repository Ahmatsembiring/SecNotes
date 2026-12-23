"use client";

import * as React from "react";
import { Tooltip as TP } from "radix-ui";
import { cn } from "@/lib/utils";

export const TooltipProvider = TP.Provider;

export function Tooltip({
  content,
  children,
  side = "bottom",
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}) {
  return (
    <TP.Root>
      <TP.Trigger asChild>{children}</TP.Trigger>
      <TP.Portal>
        <TP.Content
          side={side}
          sideOffset={6}
          className={cn("z-50 rounded-md border border-border bg-surface px-2 py-1 text-xs text-fg shadow-lg")}
        >
          {content}
        </TP.Content>
      </TP.Portal>
    </TP.Root>
  );
}
