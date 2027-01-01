"use client";

import { OrderbookLadder } from "./OrderbookLadder";
import type { L2BookState } from "@/types/orderbook";
import type { StreamStatus } from "@/types/stream";

interface L2PanelProps {
  data: L2BookState | null;
  prevData: L2BookState | null;
  coin: string;
  status: StreamStatus;
  className?: string;
}

export function L2Panel({ data, prevData, coin, status, className = "" }: L2PanelProps) {
  return (
    <section className={`qn-card qn-card--app hb-panel ${className}`} aria-labelledby="l2-title">
      <div className="hb-panel__head">
        <h2 id="l2-title" className="text-[14px] text-foreground">Order book</h2>
        <span className="qn-badge qn-badge--outline hb-badge">L2</span>
        <span className="qn-mono text-muted-foreground ml-auto">
          {coin} · {data?.bids.length ?? 0} levels
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        <OrderbookLadder data={data} prevData={prevData} coin={coin} status={status} />
      </div>
    </section>
  );
}
