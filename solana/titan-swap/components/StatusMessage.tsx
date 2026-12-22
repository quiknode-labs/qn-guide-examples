"use client";

import type { SwapStatus } from "@/lib/types";

interface StatusMessageProps {
  status: SwapStatus;
  error: string | null;
  txSignature: string | null;
  estimatedOutput: string | null;
}

import { QnAlert, QnErrorState } from "../qn-kit/react";

export function StatusMessage({
  status,
  error,
  txSignature,
  estimatedOutput,
}: StatusMessageProps) {
  if (status === "idle") return null;

  if (status === "success" && txSignature) {
    return (
      <QnAlert
        tone="success"
        title="Swap complete"
        action={
          <a
            href={`https://solscan.io/tx/${txSignature}`}
            target="_blank"
            rel="noopener noreferrer"
            className="qn-btn qn-btn--secondary qn-btn--size-xs"
          >
            View on Solscan
          </a>
        }
      >
        {estimatedOutput && <p className="qn-mono">Output ≈ {estimatedOutput}</p>}
      </QnAlert>
    );
  }

  if (status === "error" && error) {
    return (
      <QnErrorState title="Swap failed" error={error} />
    );
  }

  const labels: Partial<Record<SwapStatus, string>> = {
    quoting: "Fetching routes…",
    building: "Building transaction from Titan instructions…",
    sending: "Submitting via Quicknode RPC…",
    confirming: "Confirming onchain…",
  };

  if (status === "signing") {
    return (
      <div className="rounded-sm border border-border bg-muted p-4 flex items-center gap-2" role="status">
        <span className="qn-dot qn-dot--warning" aria-hidden="true" />
        <span className="text-sm">Approve the transaction in your wallet</span>
      </div>
    );
  }

  if (labels[status]) {
    return (
      <div className="rounded-sm border border-border bg-muted p-4 grid gap-2" role="status" aria-busy="true">
        <span className="text-sm">{labels[status]}</span>
        <span className="qn-skeleton h-1.5" aria-hidden="true" />
      </div>
    );
  }

  return null;
}
