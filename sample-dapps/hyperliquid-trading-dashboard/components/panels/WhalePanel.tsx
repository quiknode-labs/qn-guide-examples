"use client";

import { useState } from "react";
import useSWR from "swr";
import Tile from "@/components/Tile";
import WhaleTable from "@/components/tables/WhaleTable";
import Sparkline from "@/components/Sparkline";
import { TimeRangeMinutes } from "@/components/TimeRangePills";
import { qs } from "@/lib/query";
import { fetcher } from "@/lib/fetcher";

const DEFAULT_THRESHOLD = 50_000;

const WHALE_COINS = [
  { coin: "BTC", label: "Bitcoin" },
  { coin: "ETH", label: "Ethereum" },
  { coin: "USDC", label: "USDC" }
];

function getSparklineColor(data: number[]) {
  if (!data || data.length < 2) return { stroke: "var(--qn-up)", fill: "var(--qn-up)" };
  const isUp = data[data.length - 1] >= data[0];
  return isUp
    ? { stroke: "var(--qn-up)", fill: "var(--qn-up)" }
    : { stroke: "var(--qn-down)", fill: "var(--qn-down)" };
}

export default function WhalePanel(props: { windowMin: TimeRangeMinutes }) {
  const [customCoin, setCustomCoin] = useState("HYPE");
  const threshold = DEFAULT_THRESHOLD;

  const coins = [...new Set([...WHALE_COINS.map(c => c.coin), customCoin])].filter(Boolean);
  const sparklineKey = `/api/sparklines?${qs({ windowMin: props.windowMin, coins: coins.join(",") })}`;
  const { data: sparklineData } = useSWR<{ sparklines: Record<string, { volume: number[] }> }>(
    sparklineKey,
    fetcher,
    { refreshInterval: 5000 }
  );

  const customCoinData = sparklineData?.sparklines?.[customCoin]?.volume ?? [];
  const customCoinColors = getSparklineColor(customCoinData);

  return (
    // Two columns: each whale table needs ~560px for its five columns.
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {WHALE_COINS.map((t) => {
          const coinData = sparklineData?.sparklines?.[t.coin]?.volume ?? [];
          const colors = getSparklineColor(coinData);
          
          return (
            <Tile
              key={t.coin}
              title={`${t.coin} whales`}
              subtitle={`≥ $${(threshold / 1000).toFixed(0)}K notional`}
              right={
                <div className="flex flex-col items-end gap-0.5">
                  <Sparkline 
                    data={coinData}
                    color={colors.stroke}
                    fillColor={colors.fill}
                    width={72}
                    height={28}
                  />
                  <span className="qn-label qn-label--muted">Volume</span>
                </div>
              }
            >
              <WhaleTable 
                coin={t.coin} 
                windowMin={props.windowMin} 
                thresholdUsd={threshold}
                limit={5}
              />
            </Tile>
          );
        })}

      <Tile
        title="Track any coin"
        subtitle="Enter a Hyperliquid ticker (e.g., HYPE, DOGE, WIF, PEPE)"
        right={
          <div className="flex items-center gap-3">
            <Sparkline 
              data={customCoinData}
              color={customCoinColors.stroke}
              fillColor={customCoinColors.fill}
              width={72}
              height={28}
            />
            <input
              value={customCoin}
              onChange={(e) => setCustomCoin(e.target.value.toUpperCase().trim())}
              className="qn-input qn-input--sm qn-mono w-24 text-center"
              placeholder="HYPE"
              aria-label="Hyperliquid ticker"
            />
          </div>
        }
      >
        <WhaleTable 
          coin={customCoin} 
          windowMin={props.windowMin} 
          thresholdUsd={threshold}
          limit={5}
        />
      </Tile>
    </div>
  );
}