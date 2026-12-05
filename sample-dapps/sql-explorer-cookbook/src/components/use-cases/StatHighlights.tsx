import type { SQLExplorerResponse } from "@/types";
import { QnMetric } from "@/qn-kit/react";

export interface StatConfig {
  label: string;
  extract: (data: SQLExplorerResponse) => string;
  /** Optional gain/loss colour for the value. */
  tone?: (data: SQLExplorerResponse) => "up" | "down" | undefined;
}

interface StatHighlightsProps {
  data: SQLExplorerResponse;
  stats: StatConfig[];
}

export default function StatHighlights({ data, stats }: StatHighlightsProps) {
  return (
    <div className="qn-metrics">
      {stats.map((stat) => {
        const tone = stat.tone?.(data);
        const value = stat.extract(data);
        return (
          <QnMetric
            key={stat.label}
            label={stat.label}
            value={tone ? <span className={`qn-${tone}`}>{value}</span> : value}
          />
        );
      })}
    </div>
  );
}
