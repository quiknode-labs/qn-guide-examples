"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { CheckCircle, XCircle } from "lucide-react";
import type { MethodExecutionResult } from "@/lib/types";

type ResultCardProps = {
  result: MethodExecutionResult;
};

export function ResultCard({ result }: ResultCardProps) {
  const time = new Date(result.requestedAt).toLocaleTimeString();

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-sm border p-3",
        result.ok ? "border-border" : "border-destructive",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        {result.ok ? (
          <CheckCircle className="h-4 w-4 shrink-0 text-up" strokeWidth={1.6} aria-label="Succeeded" />
        ) : (
          <XCircle className="h-4 w-4 shrink-0 text-destructive" strokeWidth={1.6} aria-label="Failed" />
        )}
        <span className="font-mono text-sm text-foreground">
          {result.methodName}
        </span>
        <Badge>{result.protocol}</Badge>
        <span className="text-[13px] text-muted-foreground">
          {result.networkDisplay}
        </span>
        <span className="ml-auto font-mono text-[13px] text-muted-foreground">
          {time}
        </span>
      </div>

      <div className="qn-code">
        <pre className="max-h-32 overflow-auto">{JSON.stringify(result.data, null, 2)}</pre>
      </div>

      {result.error && (
        <p className="text-sm text-destructive">{result.error}</p>
      )}

      {result.paymentResponse != null && (
        <details className="text-sm text-muted-foreground">
          <summary className="cursor-pointer hover:text-foreground">
            Payment details
          </summary>
          <div className="qn-code mt-2">
            <pre className="overflow-auto">{JSON.stringify(result.paymentResponse, null, 2)}</pre>
          </div>
        </details>
      )}

      <div className="flex items-center gap-2 font-mono text-[13px] text-muted-foreground">
        <span>HTTP {result.status}</span>
      </div>
    </div>
  );
}
