"use client";

import { OrderFlowFeed } from "./OrderFlowFeed";
import { SnapshotSummary } from "./SnapshotSummary";
import type { L4DiffEvent, L4SnapshotInfo } from "@/types/orderflow";
import type { StreamStatus } from "@/types/stream";

interface L4PanelProps {
  events: L4DiffEvent[];
  snapshotInfo: L4SnapshotInfo | null;
  coin: string;
  status: StreamStatus;
  className?: string;
}

export function L4Panel({ events, snapshotInfo, coin, status, className = "" }: L4PanelProps) {
  return (
    <section className={`qn-card qn-card--app hb-panel ${className}`} aria-labelledby="l4-title">
      <div className="hb-panel__head">
        <h2 id="l4-title" className="text-[14px] text-foreground">Order flow</h2>
        <span className="qn-badge qn-badge--outline hb-badge">L4</span>
        <span className="qn-mono text-muted-foreground ml-auto">
          {coin} · {events.length} events
        </span>
      </div>

      {/* Snapshot */}
      {snapshotInfo && <SnapshotSummary snapshot={snapshotInfo} />}

      {/* Column headers */}
      <div className="of-row hb-thead">
        <span />
        <span>Type</span>
        <span>Side</span>
        <span className="text-right">Price</span>
        <span className="text-right">Size</span>
        <span className="truncate pl-2 text-right">Wallet</span>
      </div>

      {/* Feed */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <OrderFlowFeed events={events} status={status} />
      </div>
    </section>
  );
}
