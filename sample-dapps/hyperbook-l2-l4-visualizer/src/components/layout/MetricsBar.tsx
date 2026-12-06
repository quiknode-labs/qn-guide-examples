"use client";

import { useCallback } from "react";
import { NumberTransition } from "@/components/ui/NumberTransition";
import type { Metrics } from "@/hooks/useMetrics";

interface MetricsBarProps {
  metrics: Metrics;
  coin: string;
}

// A dense stat strip. QnMetric (40px values) is sized for dashboards, so a trading
// screen uses the kit label + mono value pattern at 14px instead.
function Metric({
  label,
  value,
  format,
  color,
}: {
  label: string;
  value: number;
  format: (n: number) => string;
  color?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <span className="qn-label qn-label--muted whitespace-nowrap">{label}</span>
      <NumberTransition
        value={value}
        format={format}
        className={`qn-mono text-[14px] leading-none whitespace-nowrap ${color || "text-foreground"}`}
        springConfig={{ stiffness: 120, damping: 20 }}
      />
    </div>
  );
}

function Divider() {
  return <div className="hidden md:block w-px h-8 bg-border shrink-0" aria-hidden="true" />;
}

export function MetricsBar({ metrics, coin }: MetricsBarProps) {
  const fmtPrice = useCallback(
    (n: number) => {
      if (n === 0) return "—";
      if (coin === "BTC" || coin === "ETH" || n >= 100)
        return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      if (n >= 1) return `$${n.toFixed(4)}`;
      return `$${n.toFixed(6)}`;
    },
    [coin]
  );

  const fmtSize = useCallback((n: number) => {
    if (n === 0) return "—";
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toFixed(1);
  }, []);

  const fmtBps = useCallback((n: number) => `${n.toFixed(1)} bps`, []);
  const fmtRatio = useCallback((n: number) => (n === 0 ? "—" : n.toFixed(2)), []);
  const fmtImbalance = useCallback((n: number) => `${n > 0 ? "+" : ""}${(n * 100).toFixed(1)}%`, []);
  const fmtRate = useCallback((n: number) => `${n.toFixed(1)}/s`, []);
  const fmtInt = useCallback((n: number) => Math.round(n).toLocaleString(), []);

  const ratioPercent =
    metrics.bidAskRatio > 0
      ? Math.min(Math.max((metrics.bidAskRatio / (metrics.bidAskRatio + 1)) * 100, 10), 90)
      : 50;

  return (
    <div className="qn-card qn-card--app shrink-0 !py-3 !px-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Mid price: the headline number */}
        <div className="flex flex-col gap-1.5 shrink-0">
          <span className="qn-label qn-label--muted">Mid price</span>
          <NumberTransition
            value={metrics.midPrice}
            format={fmtPrice}
            className="qn-mono !text-[22px] leading-none text-foreground whitespace-nowrap"
            springConfig={{ stiffness: 120, damping: 20 }}
          />
        </div>

        <Divider />

        <Metric label="Best bid" value={metrics.bestBid} format={fmtPrice} color="text-up" />
        <Metric label="Best ask" value={metrics.bestAsk} format={fmtPrice} color="text-down" />
        <Metric label="Spread" value={metrics.spreadBps} format={fmtBps} />

        <Divider />

        {/* Depth with bid/ask ratio bar */}
        <div className="flex flex-col gap-1.5 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <NumberTransition
              value={metrics.totalBidDepth}
              format={fmtSize}
              className="qn-mono text-up whitespace-nowrap leading-none"
            />
            <span className="qn-label qn-label--muted">Depth</span>
            <NumberTransition
              value={metrics.totalAskDepth}
              format={fmtSize}
              className="qn-mono text-down whitespace-nowrap leading-none"
            />
          </div>
          <div className="flex w-32 h-1 rounded-sm overflow-hidden" aria-hidden="true">
            <div
              className="h-full bg-up transition-all duration-500 ease-out"
              style={{ width: `${ratioPercent}%` }}
            />
            <div className="h-full flex-1 bg-down" />
          </div>
        </div>

        <Metric label="Ratio" value={metrics.bidAskRatio} format={fmtRatio} />
        <Metric
          label="Imbalance"
          value={metrics.bookImbalance}
          format={fmtImbalance}
          color={metrics.bookImbalance >= 0 ? "text-up" : "text-down"}
        />

        <Divider />

        <Metric label="Flow" value={metrics.flowRate} format={fmtRate} />
        <Metric label="New" value={metrics.newOrders} format={fmtInt} />
        <Metric label="Filled" value={metrics.filledOrders} format={fmtInt} />
        <Metric label="Canceled" value={metrics.canceledOrders} format={fmtInt} />
      </div>
    </div>
  );
}
