"use client";

import type { Token, TitanSwapRoute } from "@/lib/types";
import { QnEmptyState, QnSkeletonRows } from "../qn-kit/react";

interface ProviderRaceProps {
  quotes: TitanSwapRoute[];
  expectedWinner: string | null;
  toToken: Token;
  latencyMs: number | null;
  loading: boolean;
}

/**
 * The headline of the demo: Titan sources quotes from multiple competing
 * providers and we show every one of them racing for the best output — the
 * thing an execute-for-you aggregator hides behind a single number.
 */
export function ProviderRace({
  quotes,
  expectedWinner,
  toToken,
  latencyMs,
  loading,
}: ProviderRaceProps) {
  // Baseline is the actual highest output across all quotes, not quotes[0]:
  // the server pins the expected winner to index 0, which may not be the
  // best output. Measuring against the true max keeps bars ≤100% and bps ≥0.
  const best = quotes.reduce((m, q) => Math.max(m, parseInt(q.outAmount)), 0);
  const winnerId = expectedWinner ?? (quotes[0]?.provider || null);

  return (
    <section className="qn-card qn-card--app qn-card--flush" aria-labelledby="race-title">
      <div className="qn-card__bar">
        <h2 id="race-title" className="qn-card__title">Provider race</h2>
        <span className="qn-card__bar-meta">
          {latencyMs != null && `${latencyMs} ms · `}
          {quotes.length} {quotes.length === 1 ? "quote" : "quotes"}
        </span>
      </div>

      <div className="p-4 grid gap-3">
        {loading && quotes.length === 0 && (
          <div aria-busy="true" aria-label="Polling providers…">
            <QnSkeletonRows rows={4} height={22} />
          </div>
        )}

        {!loading && quotes.length === 0 && (
          <QnEmptyState
            bordered={false}
            title="No quotes yet"
            description="Enter an amount to see providers compete. If it stays empty, try a larger amount or the SOL/USDC pair."
          />
        )}

        {quotes.map((q) => {
          const out = parseInt(q.outAmount) / Math.pow(10, toToken.decimals);
          const pct = best > 0 ? (parseInt(q.outAmount) / best) * 100 : 0;
          const isWinner = q.provider === winnerId;
          // basis points behind the best output
          const bpsBehind =
            best > 0 ? ((best - parseInt(q.outAmount)) / best) * 10000 : 0;

          return (
            <div key={q.provider} className="grid gap-1.5">
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <div className="flex items-center gap-2">
                  <span className={`qn-mono ${isWinner ? "text-foreground" : "text-muted-foreground"}`}>
                    {q.provider}
                  </span>
                  {isWinner && <span className="qn-badge qn-badge--success">Best</span>}
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span className={isWinner ? "text-foreground" : "text-muted-foreground"}>
                    {out.toFixed(toToken.decimals > 6 ? 6 : toToken.decimals)}
                  </span>
                  <span className="text-muted-foreground w-20 text-right">
                    {isWinner ? "—" : `-${bpsBehind.toFixed(1)} bps`}
                  </span>
                </div>
              </div>
              <div className="h-1.5 rounded-sm bg-muted overflow-hidden">
                <div
                  className="h-full rounded-sm"
                  style={{
                    width: `${Math.max(pct, 2)}%`,
                    background: isWinner ? "var(--qn-chart-1)" : "var(--qn-input)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
