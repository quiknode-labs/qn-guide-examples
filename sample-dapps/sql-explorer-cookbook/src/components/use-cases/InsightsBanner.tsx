interface InsightsBannerProps {
  insights: string[];
}

export default function InsightsBanner({ insights }: InsightsBannerProps) {
  return (
    <div className="qn-card qn-card--app p-5">
      <p className="qn-label qn-label--muted mb-3">What to look for</p>
      <ul className="space-y-2">
        {insights.map((insight, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <span className="mt-2 block h-1 w-1 shrink-0 bg-foreground" aria-hidden="true" />
            {insight}
          </li>
        ))}
      </ul>
    </div>
  );
}
