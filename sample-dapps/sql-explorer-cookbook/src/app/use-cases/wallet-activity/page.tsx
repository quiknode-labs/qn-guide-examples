"use client";

import { useState } from "react";
import Link from "next/link";
import { QUERIES } from "@/data/queries";
import type { SQLExplorerResponse } from "@/types";
import QueryRunner from "@/components/query/QueryRunner";
import InsightsBanner from "@/components/use-cases/InsightsBanner";
import StatHighlights, {
  type StatConfig,
} from "@/components/use-cases/StatHighlights";
import { formatNumber, formatUsd } from "@/lib/format";

const query = QUERIES.find((q) => q.useCaseSlug === "wallet-activity")!;

const insights = [
  "Analyze trading patterns — frequency, asset preferences, and position sizing for any wallet",
  "Break down volume by coin to see where a wallet concentrates its activity",
  "Track realized PnL across fills to gauge a wallet's trading performance",
];

const stats: StatConfig[] = [
  {
    label: "Total fills",
    extract: (d) => formatNumber(d.data.length),
  },
  {
    label: "Total volume",
    extract: (d) => {
      const sum = d.data.reduce(
        (acc, row) => acc + Number(row.notional ?? 0),
        0,
      );
      return formatUsd(sum);
    },
  },
  {
    label: "Coins traded",
    extract: (d) => {
      const coins = new Set(d.data.map((row) => row.coin));
      return formatNumber(coins.size);
    },
  },
  {
    label: "Realized PnL",
    extract: (d) => {
      const sum = d.data.reduce(
        (acc, row) => acc + Number(row.closed_pnl ?? 0),
        0,
      );
      return formatUsd(sum);
    },
    // Gains and losses take the kit's up/down colours; zero stays neutral.
    tone: (d) => {
      const sum = d.data.reduce((acc, row) => acc + Number(row.closed_pnl ?? 0), 0);
      return sum > 0 ? "up" : sum < 0 ? "down" : undefined;
    },
  },
];

export default function WalletActivityPage() {
  const [results, setResults] = useState<SQLExplorerResponse | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          &larr; Back to home
        </Link>
        <p className="qn-label qn-label--muted mt-4">Example implementation</p>
        <h2 className="qn-section__title mt-2">{query.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {query.description}
        </p>
      </div>

      <InsightsBanner insights={insights} />

      {results && <StatHighlights data={results} stats={stats} />}

      <QueryRunner query={query} defaultOpen onData={setResults} />

      <div className="border-t border-border pt-6">
        <Link
          href="/explorer"
          className="text-sm text-foreground underline underline-offset-2"
        >
          Browse more example queries &rarr;
        </Link>
      </div>
    </div>
  );
}
