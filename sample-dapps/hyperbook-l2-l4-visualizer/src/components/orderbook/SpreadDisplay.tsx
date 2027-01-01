"use client";

import { NumberTransition } from "@/components/ui/NumberTransition";

interface SpreadDisplayProps {
  spread: number;
  spreadBps: number;
  midPrice: number;
  coin: string;
}

export function SpreadDisplay({ spread, spreadBps, midPrice }: SpreadDisplayProps) {
  if (midPrice === 0) return null;

  return (
    <div className="flex items-center justify-center gap-3 h-8 shrink-0 border-y border-border bg-muted">
      <span className="qn-label qn-label--muted">Spread</span>
      <NumberTransition
        value={spread}
        format={(n) => `$${n.toFixed(2)}`}
        className="qn-mono text-foreground"
      />
      <NumberTransition
        value={spreadBps}
        format={(n) => `${n.toFixed(1)} bps`}
        className="qn-mono text-muted-foreground"
      />
    </div>
  );
}
