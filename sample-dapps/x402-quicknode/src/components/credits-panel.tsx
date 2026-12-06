"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { Coins, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { QnErrorState } from "@/qn-kit/react";

type CreditsPanelProps = {
  credits: number;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
};

export function CreditsPanel({
  credits,
  isLoading,
  error,
  onRefresh,
}: CreditsPanelProps) {
  const prevCredits = useRef(credits);
  const [delta, setDelta] = useState<number | null>(null);
  const flashTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const diff = credits - prevCredits.current;
    prevCredits.current = credits;

    if (diff === 0) return;

    setDelta(diff);

    if (flashTimeout.current) clearTimeout(flashTimeout.current);
    flashTimeout.current = setTimeout(() => setDelta(null), 1500);

    return () => {
      if (flashTimeout.current) clearTimeout(flashTimeout.current);
    };
  }, [credits]);

  const flash = delta !== null;

  return (
    <Card variant="white">
      <Card.Content>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="qn-label qn-label--muted">Credits</span>
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={isLoading}
              className="qn-btn qn-btn--ghost qn-btn--size-icon"
              aria-label="Refresh credits"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isLoading && "animate-spin")}
                strokeWidth={1.6}
              />
            </button>
          </div>

          <div className="flex items-baseline gap-2">
            <Coins className="h-4 w-4 self-center text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
            <span
              className={cn(
                "font-mono text-[28px] leading-none tabular-nums transition-colors duration-700",
                flash
                  ? delta > 0
                    ? "text-up"
                    : "text-down"
                  : "text-foreground",
              )}
            >
              {credits.toLocaleString()}
            </span>
            {flash && (
              <span
                className={cn(
                  "font-mono text-sm",
                  delta > 0 ? "text-up" : "text-down",
                )}
              >
                {delta > 0 ? `+${delta}` : delta}
              </span>
            )}
            {!flash && (
              <span className="text-sm text-muted-foreground">
                available
              </span>
            )}
          </div>

          {error && <QnErrorState title="Couldn't load credits" error={error} onRetry={() => void onRefresh()} />}
        </div>
      </Card.Content>
    </Card>
  );
}
