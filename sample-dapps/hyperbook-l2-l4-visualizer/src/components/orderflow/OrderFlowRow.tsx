"use client";

import { memo } from "react";
import { formatPrice, formatSize, truncateAddress } from "@/lib/utils";
import { DiffType, type L4DiffEvent } from "@/types/orderflow";
import { getWhaleThreshold } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";

interface OrderFlowRowProps {
  event: L4DiffEvent;
}

const TYPE_LABELS: Record<DiffType, string> = {
  [DiffType.NEW]: "NEW",
  [DiffType.UPDATED]: "UPD",
  [DiffType.REMOVED]: "RMV",
  [DiffType.FILLED]: "FILL",
  [DiffType.CANCELED]: "CXL",
};

const TYPE_BADGE_VARIANT: Record<DiffType, "new" | "updated" | "removed" | "filled" | "canceled"> = {
  [DiffType.NEW]: "new",
  [DiffType.UPDATED]: "updated",
  [DiffType.REMOVED]: "removed",
  [DiffType.FILLED]: "filled",
  [DiffType.CANCELED]: "canceled",
};

const DOT_COLORS: Record<DiffType, string> = {
  [DiffType.NEW]: "bg-up",
  [DiffType.UPDATED]: "bg-warning",
  [DiffType.REMOVED]: "bg-down",
  [DiffType.FILLED]: "bg-foreground",
  [DiffType.CANCELED]: "bg-muted-foreground",
};

export const OrderFlowRow = memo(function OrderFlowRow({ event }: OrderFlowRowProps) {
  const sz = parseFloat(event.sz);
  const isWhale = !isNaN(sz) && sz >= getWhaleThreshold(event.coin);
  const isSell = event.side !== "Buy";

  const flashClass = isWhale ? "whale-glow" : isSell ? "flash-ask" : "flash-bid";

  return (
    <div
      className={`of-row h-[28px] qn-mono border-b border-border hover:bg-accent transition-colors duration-100 ${flashClass}`}
    >
      {/* Dot */}
      <div className={`w-[6px] h-[6px] rounded-full ${DOT_COLORS[event.type]}`} />

      {/* Type */}
      <Badge variant={TYPE_BADGE_VARIANT[event.type]}>
        {TYPE_LABELS[event.type]}
      </Badge>

      {/* Side */}
      <Badge variant={isSell ? "sell" : "buy"}>
        {isSell ? "SELL" : "BUY"}
      </Badge>

      {/* Price */}
      <span className={`text-right tabular-nums ${isSell ? "text-down" : "text-up"}`}>
        {formatPrice(event.px, event.coin)}
      </span>

      {/* Size */}
      <span className="text-right tabular-nums text-foreground">
        {event.type === DiffType.UPDATED && event.origSz && event.newSz ? (
          <>
            <span className="text-muted-foreground">{formatSize(event.origSz)}</span>
            <span className="text-muted-foreground mx-0.5">&rarr;</span>
            {formatSize(event.newSz)}
          </>
        ) : (
          formatSize(event.sz)
        )}
      </span>

      {/* Wallet */}
      <span className="text-muted-foreground truncate pl-2 text-right">
        {event.user ? truncateAddress(event.user) : ""}
      </span>
    </div>
  );
});
