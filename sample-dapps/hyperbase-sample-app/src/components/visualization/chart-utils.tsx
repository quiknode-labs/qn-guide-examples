"use client";

import type { CSSProperties } from "react";
import { useQnChartTheme, type QnChartTheme } from "@/qn-kit/adapters/chart";

// ── Number Formatting ─────────────────────────────────────

export function formatTooltipValue(value: unknown): string {
  const num = Number(value);
  if (isNaN(num)) return String(value);
  if (Math.abs(num) >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (Math.abs(num) >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  if (Number.isInteger(num)) return num.toLocaleString();
  return num.toFixed(2);
}

export function formatAxisLabel(value: unknown): string {
  const str = String(value);

  // DateTime like "2026-02-12 00:00:00" → "Feb 12 14:00"
  const dtMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (dtMatch) {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const month = months[parseInt(dtMatch[2]) - 1];
    const day = parseInt(dtMatch[3]);
    const hour = dtMatch[4];
    if (hour !== "00") return `${month} ${day} ${hour}:${dtMatch[5]}`;
    return `${month} ${day}`;
  }

  // Date like "2026-02-12" → "Feb 12"
  const dateMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateMatch) {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${months[parseInt(dateMatch[2]) - 1]} ${parseInt(dateMatch[3])}`;
  }

  if (str.length > 12) return str.slice(0, 11) + "…";
  return str;
}

export function formatBigNumber(value: unknown, columnName?: string): string {
  const num = Number(value);
  if (isNaN(num)) return String(value);

  // Don't abbreviate block numbers, heights, IDs, etc. — show full integer with commas
  if (columnName && /^(block|height|id|number|nonce|index|slot|epoch)/i.test(columnName.replace(/_/g, ""))) {
    return Number.isInteger(num) ? num.toLocaleString() : num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  if (Math.abs(num) >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (Math.abs(num) >= 10_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

// ── Nivo Theme ────────────────────────────────────────────
// Built from the kit's chart tokens, read at runtime with useQnChartTheme() so the charts
// re-colour when the reader switches light and dark.

/** Blend two rgb()/rgba() colours; used to extend the kit's five series colours for long pies. */
function mix(a: string, b: string, t: number): string {
  const pa = a.match(/[\d.]+/g)?.map(Number);
  const pb = b.match(/[\d.]+/g)?.map(Number);
  if (!pa || !pb || pa.length < 3 || pb.length < 3) return a;
  const c = [0, 1, 2].map((k) => Math.round(pa[k] * (1 - t) + pb[k] * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Series colour i: --qn-chart-1…5 in order, then the same five blended towards the background. */
export function seriesColor(theme: QnChartTheme, i: number): string {
  const base = theme.series[i % theme.series.length];
  const round = Math.floor(i / theme.series.length);
  return round === 0 ? base : mix(base, theme.background, Math.min(0.25 * round + 0.2, 0.7));
}

export function makeNivoTheme(theme: QnChartTheme) {
  const mono = { fontSize: 11, fill: theme.mutedText, fontFamily: theme.fontMono };
  return {
    background: "transparent",
    text: mono,
    axis: {
      ticks: { line: { stroke: "transparent" }, text: mono },
      domain: { line: { stroke: "transparent" } },
    },
    grid: { line: { stroke: theme.grid, strokeWidth: 1 } },
    crosshair: { line: { stroke: theme.mutedText, strokeWidth: 1, strokeOpacity: 0.5 } },
    legends: { text: { ...mono, fill: theme.mutedText } },
    tooltip: {
      container: {
        background: theme.tooltipBackground,
        color: theme.text,
        border: `1px solid ${theme.tooltipBorder}`,
        borderRadius: "2px",
        fontSize: "11px",
        fontFamily: theme.fontMono,
        padding: "8px 12px",
      },
    },
  };
}

/** The chart theme and series colours for nivo, updated on theme change. */
export function useChartColors() {
  const theme = useQnChartTheme();
  return { theme, nivoTheme: makeNivoTheme(theme), color: (i: number) => seriesColor(theme, i) };
}

// ── Tooltip Styles (for custom slice/bar tooltips) ────────
// HTML tooltips, so CSS variables work directly.

export const tt = {
  wrap: {
    background: "var(--qn-popover)",
    color: "var(--qn-popover-foreground)",
    border: "1px solid var(--qn-border)",
    borderRadius: "2px",
    padding: "8px 12px",
    fontFamily: "var(--qn-font-mono)",
  } as CSSProperties,
  label: {
    color: "var(--qn-muted-foreground)",
    fontSize: "11px",
    marginBottom: "4px",
  } as CSSProperties,
  row: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    lineHeight: "1.6",
  } as CSSProperties,
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  } as CSSProperties,
  name: {
    color: "var(--qn-muted-foreground)",
    fontSize: "11px",
  } as CSSProperties,
  val: {
    color: "var(--qn-foreground)",
    fontSize: "11px",
    fontVariantNumeric: "tabular-nums",
  } as CSSProperties,
};

// ── Helpers ───────────────────────────────────────────────

/** Sort rows by x-axis and deduplicate — keeps last value per x. */
export function sortAndDedup(rows: unknown[][]): unknown[][] {
  const sorted = [...rows].sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const seen = new Map<string, unknown[]>();
  for (const row of sorted) {
    seen.set(String(row[0]), row);
  }
  return Array.from(seen.values());
}

/** Compute evenly-spaced tick values from a list of x-axis strings */
export function computeTickValues(allX: string[], maxTicks = 7): string[] {
  if (allX.length <= maxTicks) return allX;
  const interval = Math.ceil(allX.length / maxTicks);
  return allX.filter((_, i) => i % interval === 0);
}

/** Extract only the numeric y-axis column names from a result set.
 *  Skips column 0 (x-axis) and any columns whose values are non-numeric strings. */
export function getNumericYKeys(columns: string[], rows: unknown[][]): string[] {
  if (columns.length < 2 || !rows.length) return [];
  return columns.slice(1).filter((_, i) => {
    const colIdx = i + 1;
    const sample = rows.slice(0, 10).map((r) => r[colIdx]).filter((v) => v !== null && v !== undefined);
    if (!sample.length) return false;
    return sample.every((v) => {
      if (typeof v === "number") return true;
      if (typeof v === "string") {
        // Reject hex addresses (0x...), UUIDs, and anything that doesn't look like a plain number
        if (/^0x/i.test(v) || /[a-df-z]/i.test(v)) return false;
        return v !== "" && !isNaN(Number(v));
      }
      return false;
    });
  });
}
