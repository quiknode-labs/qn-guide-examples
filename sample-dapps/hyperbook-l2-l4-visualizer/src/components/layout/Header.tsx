"use client";

import { CoinSelector } from "@/components/selectors/CoinSelector";
import { ConnectionStatus } from "./ConnectionStatus";
import type { StreamStatus } from "@/types/stream";

interface HeaderProps {
  coin: string;
  onCoinSelect: (coin: string) => void;
  l2Status: StreamStatus;
  l4Status: StreamStatus;
  blockNumber: string;
}

// The app toolbar. The Quicknode chrome (brand, network, links) lives in QnAppShell's header.
export function Header({ coin, onCoinSelect, l2Status, l4Status, blockNumber }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 shrink-0">
      <div className="flex items-center gap-4 min-w-0">
        <CoinSelector coin={coin} onSelect={onCoinSelect} />
        <p className="hidden md:block text-[13px] text-muted-foreground truncate">
          L2 depth and L4 orders from <span className="qn-mono">StreamL2Book</span> and{" "}
          <span className="qn-mono">StreamL4Book</span> over Hyperliquid gRPC
        </p>
      </div>
      <ConnectionStatus l2Status={l2Status} l4Status={l4Status} blockNumber={blockNumber} />
    </div>
  );
}
