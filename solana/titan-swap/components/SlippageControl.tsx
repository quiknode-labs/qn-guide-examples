"use client";

import { useState } from "react";

interface SlippageControlProps {
  slippageBps: number;
  onChange: (bps: number) => void;
}

const PRESETS = [10, 50, 100]; // 0.1%, 0.5%, 1.0%

export function SlippageControl({ slippageBps, onChange }: SlippageControlProps) {
  const [custom, setCustom] = useState("");
  const isPreset = PRESETS.includes(slippageBps);

  return (
    <div className="flex items-center gap-2">
      <span className="qn-label qn-label--muted">Slippage</span>
      <span className="qn-segmented" role="group" aria-label="Slippage tolerance">
        {PRESETS.map((bps) => (
          <button
            key={bps}
            type="button"
            aria-pressed={slippageBps === bps && (isPreset || custom === "")}
            onClick={() => {
              setCustom("");
              onChange(bps);
            }}
          >
            {(bps / 100).toFixed(bps < 100 ? 1 : 0)}%
          </button>
        ))}
      </span>
      {/* Width on a wrapper: the kit's qn-input is unlayered and would win over a Tailwind 4 width utility. */}
      <span className="w-24">
      <input
        type="text"
        inputMode="decimal"
        placeholder="Custom %"
        aria-label="Custom slippage in percent"
        value={custom}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "" || /^\d*\.?\d*$/.test(v)) {
            setCustom(v);
            const pct = parseFloat(v);
            if (!isNaN(pct) && pct > 0) onChange(Math.round(pct * 100));
          }
        }}
        className="qn-input qn-input--sm"
      />
      </span>
    </div>
  );
}
