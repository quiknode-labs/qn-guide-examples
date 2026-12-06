"use client";

import type { L4SnapshotInfo } from "@/types/orderflow";
import { formatBlockHeight } from "@/lib/utils";

interface SnapshotSummaryProps {
  snapshot: L4SnapshotInfo;
}

export function SnapshotSummary({ snapshot }: SnapshotSummaryProps) {
  return (
    <div className="flex items-center gap-3 h-8 px-4 shrink-0 qn-mono whitespace-nowrap overflow-hidden border-b border-border bg-muted">
      <span className="qn-label qn-label--muted hidden sm:flex">Snapshot</span>
      <span className="text-up">{snapshot.bidCount.toLocaleString()} bids</span>
      <span className="text-muted-foreground">/</span>
      <span className="text-down">{snapshot.askCount.toLocaleString()} asks</span>
      <span className="text-muted-foreground ml-auto">
        <span className="hidden sm:inline">Block </span>{formatBlockHeight(snapshot.height)}
      </span>
    </div>
  );
}
