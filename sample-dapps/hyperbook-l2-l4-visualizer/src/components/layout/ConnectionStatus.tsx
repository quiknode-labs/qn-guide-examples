"use client";

import type { StreamStatus } from "@/types/stream";
import { formatBlockHeight } from "@/lib/utils";

interface ConnectionStatusProps {
  l2Status: StreamStatus;
  l4Status: StreamStatus;
  blockNumber: string;
}

const STATUS_LABEL: Record<StreamStatus, string> = {
  connected: "Live",
  connecting: "Connecting",
  reconnecting: "Reconnecting",
  disconnected: "Disconnected",
  error: "Error",
};

function StreamDot({ label, status }: { label: string; status: StreamStatus }) {
  const dot =
    status === "connected"
      ? "qn-dot"
      : status === "connecting" || status === "reconnecting"
        ? "qn-dot qn-dot--warning"
        : "qn-dot qn-dot--down";

  return (
    <span className="flex items-center gap-2" title={`${label} stream: ${STATUS_LABEL[status]}`}>
      <span className={dot} aria-hidden="true" />
      <span className="qn-label qn-label--muted">{label}</span>
      <span className="text-[13px]">{STATUS_LABEL[status]}</span>
    </span>
  );
}

export function ConnectionStatus({ l2Status, l4Status, blockNumber }: ConnectionStatusProps) {
  return (
    <div className="flex items-center gap-5 whitespace-nowrap" role="status" aria-live="polite">
      {blockNumber && (
        <span className="flex items-center gap-2">
          <span className="qn-label qn-label--muted">Block</span>
          <span className="qn-mono">{formatBlockHeight(blockNumber)}</span>
        </span>
      )}
      <StreamDot label="L2" status={l2Status} />
      <StreamDot label="L4" status={l4Status} />
    </div>
  );
}
