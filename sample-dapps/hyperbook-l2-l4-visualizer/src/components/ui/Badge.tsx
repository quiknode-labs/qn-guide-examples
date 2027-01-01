"use client";

interface BadgeProps {
  variant: "buy" | "sell" | "new" | "updated" | "removed" | "filled" | "canceled" | "muted";
  children: React.ReactNode;
  className?: string;
}

// Kit badges (qn-badge), at order-flow row density (.hb-badge in globals.css).
// Buy/sell carry the up/down tokens as text only, so the price column stays the strongest colour.
const variantStyles: Record<BadgeProps["variant"], string> = {
  buy: "qn-badge--outline text-up",
  sell: "qn-badge--outline text-down",
  new: "qn-badge--success",
  updated: "qn-badge--warning",
  removed: "qn-badge--destructive",
  filled: "qn-badge--solid",
  canceled: "qn-badge--outline text-muted-foreground",
  muted: "qn-badge--outline text-muted-foreground",
};

export function Badge({ variant, children, className = "" }: BadgeProps) {
  return (
    <span className={`qn-badge hb-badge ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}
