import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-none whitespace-nowrap", {
  variants: {
    variant: {
      default: "border-border bg-surface-2 text-muted",
      web: "border-transparent bg-track-web-soft text-track-web",
      android: "border-transparent bg-track-android-soft text-track-android",
      api: "border-transparent bg-track-api-soft text-track-api",
      http: "border-transparent bg-track-http-soft text-track-http",
      os: "border-transparent bg-track-os-soft text-track-os",
      blue: "border-transparent bg-track-blue-soft text-track-blue",
      general: "border-transparent bg-track-general-soft text-track-general",
      success: "border-transparent bg-success/12 text-success",
      warning: "border-transparent bg-warning/12 text-warning",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
