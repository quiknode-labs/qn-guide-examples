"use client";

interface SimulationToggleProps {
  simulate: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

export function SimulationToggle({ simulate, onChange, disabled }: SimulationToggleProps) {
  const options: { value: boolean; label: string }[] = [
    { value: true, label: "Accurate" },
    { value: false, label: "Fast" },
  ];

  return (
    <div className="flex items-center gap-2">
      <span className="qn-label qn-label--muted">Routing</span>

      <span className="qn-segmented" role="group" aria-label="Routing mode">
        {options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            disabled={disabled}
            aria-pressed={simulate === opt.value}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </span>

      {/* Help tooltip: shows on hover and keyboard focus */}
      <span className="qn-tooltip group">
        <button
          type="button"
          className="inline-grid place-items-center w-7 h-7 rounded border-0 bg-transparent text-muted-foreground hover:text-foreground cursor-default"
          aria-label="What Accurate and Fast mean"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeWidth={2} />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v.01M12 11v5" />
          </svg>
        </button>
        <span
          role="tooltip"
          className="absolute top-full right-0 mt-2 w-64 z-50 rounded-sm border border-border bg-popover p-3 text-[13px] leading-relaxed text-popover-foreground invisible group-hover:visible group-focus-within:visible pointer-events-none"
        >
          <span className="block"><span className="text-foreground">Accurate:</span> Titan simulates each route against live onchain state before returning it. Fewer failed transactions, slightly slower.</span>
          <span className="block mt-1.5"><span className="text-foreground">Fast:</span> skips simulation. Lower latency, but the route is unverified; execution may fail if liquidity shifted.</span>
        </span>
      </span>
    </div>
  );
}
