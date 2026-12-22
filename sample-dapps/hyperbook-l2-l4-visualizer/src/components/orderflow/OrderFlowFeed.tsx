"use client";

import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { OrderFlowRow } from "./OrderFlowRow";
import type { L4DiffEvent } from "@/types/orderflow";
import type { StreamStatus } from "@/types/stream";
import { QnEmptyState, QnErrorState, QnSkeletonRows } from "@/qn-kit/react";

interface OrderFlowFeedProps {
  events: L4DiffEvent[];
  status: StreamStatus;
}

export function OrderFlowFeed({ events, status }: OrderFlowFeedProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: events.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 28,
    overscan: 20,
  });

  if (events.length === 0) {
    if (status === "error" || status === "disconnected") {
      return (
        <div className="p-4">
          <QnErrorState
            title="The L4 stream stopped"
            error={
              status === "error"
                ? "StreamL4Book worker crashed. Check the dev server log for the gRPC error."
                : "StreamL4Book connection closed."
            }
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }

    if (status === "connected") {
      return (
        <div className="p-4">
          <QnEmptyState
            title="Waiting for order activity"
            description="This market is quiet right now. Try BTC, ETH or DOGE for a busy book."
          />
        </div>
      );
    }

    // connecting / reconnecting: rows shaped like the feed
    return (
      <div className="p-4">
        <QnSkeletonRows rows={14} height={18} />
      </div>
    );
  }

  return (
    <div ref={parentRef} className="h-full overflow-auto">
      <div
        className="relative w-full"
        style={{ height: `${virtualizer.getTotalSize()}px` }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const event = events[virtualRow.index];
          return (
            <div
              key={event.id}
              className="absolute top-0 left-0 w-full"
              style={{
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              <OrderFlowRow event={event} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
