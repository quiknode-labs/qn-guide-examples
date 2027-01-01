export type TimeRange = "24h" | "7d" | "30d" | "365d";

const RANGES: { value: TimeRange; label: string }[] = [
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "365d", label: "1y" },
];

// The kit's segmented switch (qn-segmented) for the analytics time range.
export function TimeRangeSwitch({
  value,
  onChange,
}: {
  value: TimeRange;
  onChange: (value: TimeRange) => void;
}) {
  return (
    <div className="qn-segmented" role="group" aria-label="Time range">
      {RANGES.map((range) => (
        <button
          key={range.value}
          type="button"
          aria-pressed={value === range.value}
          onClick={() => onChange(range.value)}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}
