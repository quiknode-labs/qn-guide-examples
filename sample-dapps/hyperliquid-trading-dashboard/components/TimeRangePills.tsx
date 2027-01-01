"use client";

export type TimeRangeMinutes = 15 | 30 | 60;

const OPTIONS: Array<{ v: TimeRangeMinutes; label: string }> = [
  { v: 15, label: "15m" },
  { v: 30, label: "30m" },
  { v: 60, label: "1h" }
];

export default function TimeRangePills(props: {
  value: TimeRangeMinutes;
  onChange: (v: TimeRangeMinutes) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="qn-label qn-label--muted">Window</span>
      <span className="qn-segmented" role="group" aria-label="Time window">
        {OPTIONS.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={o.v === props.value}
            onClick={() => props.onChange(o.v)}
          >
            {o.label}
          </button>
        ))}
      </span>
    </div>
  );
}
