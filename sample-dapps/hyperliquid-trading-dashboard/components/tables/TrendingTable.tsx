"use client";

import useSWR from "swr";
import { fmtUsd } from "@/lib/format";
import { qs } from "@/lib/query";
import { fetcher } from "@/lib/fetcher";
import { TimeRangeMinutes } from "@/components/TimeRangePills";
import Sparkline from "@/components/Sparkline";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "../../qn-kit/react";

type Row = {
  coin: string;
  tradesCount: number;
  volumeUsd: number;
  buyVolumeUsd: number;
  sellVolumeUsd: number;
  liqCount: number;
};

export default function TrendingTable(props: { windowMin: TimeRangeMinutes }) {
  const key = `/api/trending?${qs({ windowMin: props.windowMin })}`;
  const { data, error, isLoading, mutate } = useSWR<{ rows: Row[] }>(key, fetcher, { refreshInterval: 2000 });

  const coins = data?.rows?.map(r => r.coin).join(",") || "";
  const sparklineKey = `/api/sparklines?${qs({ windowMin: props.windowMin, coins })}`;
  const { data: sparklineData } = useSWR<{ sparklines: Record<string, { volume: number[] }> }>(
    coins ? sparklineKey : null,
    fetcher,
    { refreshInterval: 5000 }
  );

  if (error) {
    return (
      <div className="p-4">
        <QnErrorState title="Couldn't load trending coins" error={error} onRetry={() => mutate()} />
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="p-4">
        <QnSkeletonRows rows={10} />
      </div>
    );
  }

  const rows = data?.rows ?? [];

  if (rows.length === 0) {
    return (
      <QnEmptyState
        bordered={false}
        title="No trending data yet"
        description={
          <>
            Start <code className="qn-mono">npm run worker</code> and give it a minute to aggregate trades.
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
            <th className="w-10">#</th>
            <th>Coin</th>
            <th>Trend</th>
            <th className="is-numeric">Trades</th>
            <th className="is-numeric">Volume</th>
            <th className="is-numeric">Buy vol</th>
            <th className="is-numeric">Sell vol</th>
            <th className="is-numeric">Liq</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => {
            const sparkData = sparklineData?.sparklines?.[r.coin]?.volume ?? [];
            const isUp = sparkData.length > 1 && sparkData[sparkData.length - 1] >= sparkData[0];
            const tone = isUp ? "var(--qn-up)" : "var(--qn-down)";

            return (
              <tr key={r.coin}>
                <td className="qn-mono text-muted-foreground">{idx + 1}</td>
                <td className="qn-mono">{r.coin}</td>
                <td>
                  <Sparkline
                    data={sparkData}
                    color={tone}
                    fillColor={tone}
                    width={64}
                    height={20}
                  />
                </td>
                <td className="is-numeric qn-mono text-muted-foreground">{r.tradesCount.toLocaleString()}</td>
                <td className="is-numeric qn-mono">{fmtUsd(r.volumeUsd)}</td>
                <td className="is-numeric qn-mono text-up">{fmtUsd(r.buyVolumeUsd)}</td>
                <td className="is-numeric qn-mono text-down">{fmtUsd(r.sellVolumeUsd)}</td>
                <td className="is-numeric qn-mono">
                  {r.liqCount > 0 ? (
                    <span className="text-warning">{r.liqCount}</span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
