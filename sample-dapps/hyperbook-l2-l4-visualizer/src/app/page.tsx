"use client";

import { Header } from "@/components/layout/Header";
import { MetricsBar } from "@/components/layout/MetricsBar";
import { L2Panel } from "@/components/orderbook/L2Panel";
import { L4Panel } from "@/components/orderflow/L4Panel";
import { useL2Stream } from "@/hooks/useL2Stream";
import { useL4Stream } from "@/hooks/useL4Stream";
import { useMetrics } from "@/hooks/useMetrics";
import { useCoinSelector } from "@/hooks/useCoinSelector";

export default function Home() {
  const { coin, selectCoin } = useCoinSelector("BTC");
  const { data: l2Data, prevData: l2PrevData, status: l2Status, blockNumber } = useL2Stream(coin);
  const { feedEvents, snapshotInfo, status: l4Status } = useL4Stream(coin);
  const metrics = useMetrics(l2Data, feedEvents);

  return (
    <div className="hb-screen">
      <Header
        coin={coin}
        onCoinSelect={selectCoin}
        l2Status={l2Status}
        l4Status={l4Status}
        blockNumber={blockNumber}
      />

      <MetricsBar metrics={metrics} coin={coin} />

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3">
        <L2Panel
          data={l2Data}
          prevData={l2PrevData}
          coin={coin}
          status={l2Status}
          className="h-[620px] lg:h-auto lg:w-[380px] shrink-0"
        />
        <L4Panel
          events={feedEvents}
          snapshotInfo={snapshotInfo}
          coin={coin}
          status={l4Status}
          className="h-[620px] lg:h-auto lg:flex-1 min-w-0"
        />
      </div>
    </div>
  );
}
