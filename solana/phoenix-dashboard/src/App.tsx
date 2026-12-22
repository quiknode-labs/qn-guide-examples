import { useEffect, useState } from "react";
import { PhoenixProvider } from "./ws/PhoenixWebSocket";
import { MarketOverview } from "./components/MarketOverview";
import { PriceChart } from "./components/PriceChart";
import { Orderbook } from "./components/Orderbook";
import { TradeFeed } from "./components/TradeFeed";
import { MarketInfo } from "./components/MarketInfo";
import { fetchCandles, fetchMarketConfig } from "./api";
import type { Candle, MarketConfig } from "./types";
import { QnAppShell, QnErrorState } from "./qn-kit/react";

export default function App() {
  const [marketConfig, setMarketConfig] = useState<MarketConfig | null>(null);
  const [seedCandles, setSeedCandles] = useState<Candle[]>([]);
  const [seedError, setSeedError] = useState<string | null>(null);
  // Bumped by "Try again" on the seed error to re-run the REST seed.
  const [seedAttempt, setSeedAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchMarketConfig("SOL"), fetchCandles("SOL", "1m", 500)])
      .then(([cfg, candles]) => {
        if (cancelled) return;
        setSeedError(null);
        setMarketConfig(cfg);
        setSeedCandles(candles);
      })
      .catch((err) => {
        if (cancelled) return;
        setSeedError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, [seedAttempt]);

  return (
    <QnAppShell
      appId="phoenix-dashboard"
      name="Phoenix SOL-PERP dashboard"
      description="Watch the Phoenix SOL-PERP market live: candles, order book, trade prints and funding, from Phoenix's public REST and WebSocket API."
      chain={{ name: "Solana", network: "Mainnet", color: "#9945ff" }}
      guideUrl="https://www.quicknode.com/guides/solana-development/3rd-party-integrations/build-a-real-time-perps-dashboard-with-phoenix-api"
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/solana/phoenix-dashboard"
      width="full"
      intro={false}
    >
      <PhoenixProvider initialCandles={seedCandles}>
        <div className="flex flex-col gap-4">
          {seedError && (
            <QnErrorState
              title="Couldn't load the market from the Phoenix REST API"
              error={seedError}
              onRetry={() => setSeedAttempt((n) => n + 1)}
            />
          )}
          <MarketOverview config={marketConfig} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
              <PriceChart config={marketConfig} />
              <MarketInfo config={marketConfig} />
            </div>
            <div className="lg:col-span-4 flex flex-col gap-4 min-w-0">
              <Orderbook />
              <TradeFeed />
            </div>
          </div>
          <p className="px-caption">
            Data from <code>perp-api.phoenix.trade</code> (REST and WebSocket).
          </p>
        </div>
      </PhoenixProvider>
    </QnAppShell>
  );
}
