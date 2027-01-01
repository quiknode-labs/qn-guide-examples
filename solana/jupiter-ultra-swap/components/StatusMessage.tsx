"use client";

import type { SwapStatus } from "@/lib/types";
import { QnAlert, QnErrorState } from "../qn-kit/react";

interface StatusMessageProps {
  status: SwapStatus;
  error: string | null;
  txSignature: string | null;
  estimatedOutput: string | null;
}

const Spinner = () => (
  <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
  </svg>
);

export function StatusMessage({
  status,
  error,
  txSignature,
  estimatedOutput,
}: StatusMessageProps) {
  if (status === "idle") {
    return null;
  }

  if (status === "success" && txSignature) {
    const explorerUrl = `https://solscan.io/tx/${txSignature}`;
    return (
      <QnAlert tone="success" title="Swap complete!">
        {estimatedOutput && (
          <p>
            Estimated output: <span className="font-mono">{estimatedOutput}</span>
          </p>
        )}
        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="qn-link qn-link--inline mt-1"
        >
          View transaction on Solscan →
        </a>
      </QnAlert>
    );
  }

  if (status === "error" && error) {
    return <QnErrorState title="Swap failed" error={error} />;
  }

  if (status === "quoting" || status === "executing") {
    return (
      <div className="qn-alert" role="status">
        <span className="qn-alert__icon"><Spinner /></span>
        <div className="qn-alert__body">
          <p className="qn-alert__title">
            {status === "quoting"
              ? "Fetching best route..."
              : "Swapping..."}
          </p>
        </div>
      </div>
    );
  }

  if (status === "signing") {
    return <QnAlert tone="warning" title="Please approve in your wallet" />;
  }

  return null;
}
