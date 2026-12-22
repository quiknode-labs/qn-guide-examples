"use client";

import useSWR from "swr";
import { fmtTime, fmtUsd } from "@/lib/format";
import { qs } from "@/lib/query";
import { fetcher } from "@/lib/fetcher";
import { TimeRangeMinutes } from "@/components/TimeRangePills";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "../../qn-kit/react";

type Row = {
  id: string;
  coin: string;
  side: "B" | "A";
  notionalUsd: number;
  px: number;
  sz: number;
  tid: string | null;
  tradeTime: number;
  hash?: string | null;
  liquidatedUser?: string | null;
  markPx?: string | null;
  method?: string | null;
};

function ExternalIcon() {
  return (
    <svg className="inline-block ml-1 w-3 h-3 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  );
}

function ExplorerLink({ hash, children }: { hash: string | null | undefined; children: React.ReactNode }) {
  if (!hash) return <>{children}</>;

  const url = `https://app.hyperliquid.xyz/explorer/tx/${hash}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:text-foreground"
      title="View on Hyperliquid Explorer"
    >
      {children}
      <ExternalIcon />
    </a>
  );
}

export default function LiquidationsTable(props: { windowMin: TimeRangeMinutes }) {
  const key = `/api/liquidations?${qs({ windowMin: props.windowMin })}`;
  const { data, error, isLoading, mutate } = useSWR<{ rows: Row[] }>(key, fetcher, { refreshInterval: 2000 });

  if (error) {
    return (
      <div className="p-4">
        <QnErrorState title="Couldn't load liquidations" error={error} onRetry={() => mutate()} />
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="p-4">
        <QnSkeletonRows rows={8} />
      </div>
    );
  }

  const rows = data?.rows ?? [];

  if (rows.length === 0) {
    return (
      <QnEmptyState
        bordered={false}
        title="No liquidations in this window"
        description={
          <>
            Check back when volatility picks up, or switch to the 1h window. Keep{" "}
            <code className="qn-mono">npm run worker</code> running.
          </>
        }
      />
    );
  }

  return (
    <div className="qn-table-wrap">
      <table className="qn-table qn-table--dense min-w-[760px]">
        <thead>
          <tr>
            <th>Time</th>
            <th>Coin</th>
            <th>Side</th>
            <th className="is-numeric">Notional</th>
            <th>Liquidated user</th>
            <th className="is-numeric">Mark px</th>
            <th>Method</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isBuy = r.side === "B";
            return (
              <tr key={r.id}>
                <td className="qn-mono whitespace-nowrap text-muted-foreground">
                  <ExplorerLink hash={r.hash}>
                    {fmtTime(r.tradeTime)}
                  </ExplorerLink>
                </td>
                <td className="qn-mono">{r.coin}</td>
                <td>
                  <span className={`qn-mono text-[11px] ${isBuy ? "text-up" : "text-down"}`}>
                    {isBuy ? "BUY" : "SELL"}
                  </span>
                </td>
                <td className="is-numeric qn-mono">{fmtUsd(r.notionalUsd)}</td>
                <td className="qn-mono text-muted-foreground whitespace-nowrap">
                  {r.liquidatedUser ? (
                    <a
                      href={`https://app.hyperliquid.xyz/explorer/address/${r.liquidatedUser}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-foreground"
                      title="View user on Hyperliquid Explorer"
                    >
                      {`${r.liquidatedUser.slice(0, 6)}…${r.liquidatedUser.slice(-4)}`}
                      <ExternalIcon />
                    </a>
                  ) : "—"}
                </td>
                <td className="is-numeric qn-mono text-muted-foreground">{r.markPx ?? "—"}</td>
                <td className="text-muted-foreground capitalize">{r.method ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
