"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { QnEmptyState } from "@/qn-kit/react";
import type { MethodExecutionResult } from "@/lib/types";
import { ResultCard } from "./result-card";

type ResultsFeedProps = {
  results: MethodExecutionResult[];
  onClear: () => void;
};

export function ResultsFeed({ results, onClear }: ResultsFeedProps) {
  return (
    <Card variant="white">
      <Card.Content>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="qn-label qn-label--muted">Results</span>
            {results.length > 0 && (
              <Button variant="secondary" onClick={onClear} className="qn-btn--size-xs">
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                Clear
              </Button>
            )}
          </div>

          {results.length === 0 ? (
            <QnEmptyState
              title="Execute a method to see results here"
              description="Try eth_blockNumber on Base Sepolia. Each response shows the payment details x402 returned with it."
            />
          ) : (
            <div className="flex max-h-[400px] flex-col gap-2 overflow-y-auto">
              {results.map((result) => (
                <ResultCard key={result.id} result={result} />
              ))}
            </div>
          )}
        </div>
      </Card.Content>
    </Card>
  );
}
