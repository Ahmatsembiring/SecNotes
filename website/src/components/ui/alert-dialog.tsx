"use client";

import * as React from "react";
import { AlertDialog as AlertPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";

export const AlertDialog = AlertPrimitive.Root;
export const AlertDialogTrigger = AlertPrimitive.Trigger;

export function AlertDialogContent({ className, ...props }: React.ComponentProps<typeof AlertPrimitive.Content>) {
  return (
    <AlertPrimitive.Portal>
      <AlertPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--overlay)]" />
      <AlertPrimitive.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-50 grid w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-border bg-surface p-6 shadow-2xl",
          className,
        )}
        {...props}
      />
    </AlertPrimitive.Portal>
  );
}

export const AlertDialogTitle = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Title>) => (
  <AlertPrimitive.Title className={cn("text-lg font-semibold", className)} {...p} />
);
export const AlertDialogDescription = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Description>) => (
  <AlertPrimitive.Description className={cn("text-sm leading-relaxed text-muted", className)} {...p} />
);
export const AlertDialogFooter = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...p} />
);
export const AlertDialogCancel = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Cancel>) => (
  <AlertPrimitive.Cancel className={cn(buttonVariants({ variant: "secondary" }), className)} {...p} />
);
export const AlertDialogAction = ({
  className,
  destructive,
  ...p
}: React.ComponentProps<typeof AlertPrimitive.Action> & { destructive?: boolean }) => (
  <AlertPrimitive.Action className={cn(buttonVariants({ variant: destructive ? "danger" : "default" }), className)} {...p} />
);
