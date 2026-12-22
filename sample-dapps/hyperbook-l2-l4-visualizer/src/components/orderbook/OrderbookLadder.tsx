"use client";

import { useMemo } from "react";
import { OrderbookRow } from "./OrderbookRow";
import { SpreadDisplay } from "./SpreadDisplay";
import type { L2BookState } from "@/types/orderbook";
import type { StreamStatus } from "@/types/stream";
import { useOrderbook } from "@/hooks/useOrderbook";
import { QnErrorState, QnSkeletonRows } from "@/qn-kit/react";

interface OrderbookLadderProps {
  data: L2BookState | null;
  prevData: L2BookState | null;
  coin: string;
  status: StreamStatus;
}

export function OrderbookLadder({ data, prevData, coin, status }: OrderbookLadderProps) {
  const { spread, spreadBps, midPrice, maxSize, bidsEnriched, asksEnriched } =
    useOrderbook(data);

  const prevBidMap = useMemo(() => {
    const map = new Map<string, string>();
    prevData?.bids.forEach((l) => map.set(l.px, l.sz));
    return map;
  }, [prevData]);

  const prevAskMap = useMemo(() => {
    const map = new Map<string, string>();
    prevData?.asks.forEach((l) => map.set(l.px, l.sz));
    return map;
  }, [prevData]);

  if (!data) {
    if (status === "error" || status === "disconnected") {
      return (
        <div className="p-4">
          <QnErrorState
            title="The L2 stream stopped"
            error={
              status === "error"
                ? "StreamL2Book worker crashed. Check the dev server log for the gRPC error."
                : "StreamL2Book connection closed."
            }
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }
    return (
      <div className="p-4">
        <QnSkeletonRows rows={14} height={18} />
      </div>
    );
  }

  const reversedAsks = [...asksEnriched].reverse();

  return (
    <div className="flex flex-col h-full">
      {/* Column headers */}
      <div className="ob-row hb-thead">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Cnt</span>
      </div>

      {/* Asks (anchored to bottom, best ask next to spread). shrink-0 lets the list overflow
          upward, so the far asks are clipped instead of the best ones. */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col justify-end">
        <div className="shrink-0">
          {reversedAsks.map((level) => (
            <OrderbookRow
              key={`a-${level.px}`}
              px={level.px}
              sz={level.sz}
              szFloat={level.szFloat}
              n={level.n}
              maxSize={maxSize}
              side="ask"
              coin={coin}
              prevSz={prevAskMap.get(level.px)}
            />
          ))}
        </div>
      </div>

      {/* Spread */}
      <SpreadDisplay spread={spread} spreadBps={spreadBps} midPrice={midPrice} coin={coin} />

      {/* Bids */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {bidsEnriched.map((level) => (
          <OrderbookRow
            key={`b-${level.px}`}
            px={level.px}
            sz={level.sz}
            szFloat={level.szFloat}
            n={level.n}
            maxSize={maxSize}
            side="bid"
            coin={coin}
            prevSz={prevBidMap.get(level.px)}
          />
        ))}
      </div>
    </div>
  );
}
