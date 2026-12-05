"use client";

import useSWR from "swr";
import { fmtTime, fmtUsd, fmtNum } from "@/lib/format";
import { qs } from "@/lib/query";
import { fetcher } from "@/lib/fetcher";
import { TimeRangeMinutes } from "@/components/TimeRangePills";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "../../qn-kit/react";

type WhaleRow = {
  id: string;
  coin: string;
  side: "B" | "A";
  notionalUsd: number;
  px: number;
  sz: number;
  tid: string | null;
  tradeTime: number;
  hash?: string | null;
  isLiquidation: boolean;
};

function ExplorerLink({ hash, children }: { hash: string | null | undefined; children: React.ReactNode }) {
  if (!hash) return <>{children}</>;

  const url = `https://app.hyperliquid.xyz/explorer/tx/${hash}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 hover:text-foreground"
      title="View on Hyperliquid Explorer"
    >
      {children}
      <svg className="w-3 h-3 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  );
}

export default function WhaleTable(props: {
  coin: string;
  windowMin: TimeRangeMinutes;
  thresholdUsd: number;
  limit?: number;
}) {
  const limit = props.limit ?? 5;

  const key = `/api/whales?${qs({
    coin: props.coin,
    windowMin: props.windowMin,
    thresholdUsd: props.thresholdUsd
  })}`;

  const { data, error, isLoading, mutate } = useSWR<{ rows: WhaleRow[] }>(key, fetcher, {
    refreshInterval: 2000
  });

  if (error) {
    return (
      <div className="p-4">
        <QnErrorState title="Couldn't load whale trades" error={error} onRetry={() => mutate()} />
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="p-4">
        <QnSkeletonRows rows={limit} height={20} />
      </div>
    );
  }

  const rows = (data?.rows ?? []).slice(0, limit);

  if (rows.length === 0) {
    return (
      <QnEmptyState
        bordered={false}
        title="No whale trades yet"
        description={
          <>
            Waiting for {props.coin || "a coin"} trades of ${(props.thresholdUsd / 1000).toFixed(0)}K or more. Keep{" "}
            <code className="qn-mono">npm run worker</code> running, or pick a longer window.
          </>
        }
      />
    );
  }

  return (
    <div className="qn-table-wrap">
      <table className="qn-table qn-table--dense">
        <thead>
          <tr>
            <th className="w-8">#</th>
            <th>Side</th>
            <th>Time</th>
            <th className="is-numeric">Notional</th>
            <th className="is-numeric">Size @ price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => {
            const isBuy = r.side === "B";
            return (
              <tr key={r.id}>
                <td className="qn-mono text-muted-foreground">{idx + 1}</td>
                <td className="whitespace-nowrap">
                  <span className={`qn-mono text-[11px] ${isBuy ? "text-up" : "text-down"}`}>
                    {isBuy ? "BUY" : "SELL"}
                  </span>
                  {r.isLiquidation && (
                    <span className="qn-badge qn-badge--warning ml-2">Liq</span>
                  )}
                </td>
                <td className="qn-mono whitespace-nowrap text-muted-foreground">
                  <ExplorerLink hash={r.hash}>
                    {fmtTime(r.tradeTime)}
                  </ExplorerLink>
                </td>
                <td className="is-numeric qn-mono">{fmtUsd(r.notionalUsd)}</td>
                <td className="is-numeric qn-mono whitespace-nowrap text-muted-foreground">
                  {fmtNum(r.sz)} @ ${fmtNum(r.px)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
