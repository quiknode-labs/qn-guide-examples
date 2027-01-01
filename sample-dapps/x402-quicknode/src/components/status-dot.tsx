"use client";

import { cn } from "@/lib/cn";

type StatusDotProps = {
  variant: "active" | "inactive" | "error";
  label: string;
  className?: string;
};

export function StatusDot({ variant, label, className }: StatusDotProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[13px]", className)}>
      {variant === "error" ? (
        // The kit's qn-dot has no destructive tone (Tailwind 4 utilities can't recolour qn-* elements).
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden="true" />
      ) : (
        <span className={cn("qn-dot", variant === "inactive" && "qn-dot--idle")} aria-hidden="true" />
      )}
      <span
        className={cn(
          variant === "active" && "text-foreground",
          variant === "inactive" && "text-muted-foreground",
          variant === "error" && "text-destructive",
        )}
      >
        {label}
      </span>
    </span>
  );
}
