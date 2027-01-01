import { usePhoenix } from "../ws/PhoenixWebSocket";
import { ConnectionStatus } from "./ConnectionStatus";
import { fmtNotional, fmtPct, fmtPrice, fmtUsd } from "../utils/format";
import type { MarketConfig } from "../types";

interface StatProps {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "bull" | "bear" | "muted";
}

function Stat({ label, value, sub, tone = "default" }: StatProps) {
  const toneClass =
    tone === "bull" ? " qn-up" : tone === "bear" ? " qn-down" : tone === "muted" ? " text-muted-foreground" : "";
  return (
    <div className="qn-stat min-w-[8rem]">
      <span className="qn-stat__label">{label}</span>
      <span className={`qn-stat__value${toneClass}`}>{value}</span>
      {sub && <span className="px-caption">{sub}</span>}
    </div>
  );
}

interface Props {
  config: MarketConfig | null;
}

export function MarketOverview({ config }: Props) {
  const { stats } = usePhoenix();

  const change =
    stats.markPx != null && stats.prevDayPx != null && stats.prevDayPx !== 0
      ? {
          abs: stats.markPx - stats.prevDayPx,
          pct: ((stats.markPx - stats.prevDayPx) / stats.prevDayPx) * 100,
        }
      : null;

  const changeTone: StatProps["tone"] = change ? (change.abs >= 0 ? "bull" : "bear") : "default";

  // OI usage. openInterest comes in base units (e.g. SOL); cap is in base lots.
  const oiCapBase = config
    ? Number(config.openInterestCapBaseLots) * Math.pow(10, -config.baseLotsDecimals)
    : null;
  const oiPct =
    stats.openInterest != null && oiCapBase && oiCapBase > 0
      ? (stats.openInterest / oiCapBase) * 100
      : null;
  const oiPctTone: StatProps["tone"] =
    oiPct == null ? "default" : oiPct > 80 ? "bear" : oiPct > 50 ? "default" : "muted";

  return (
    <header className="qn-statbar items-center">
      <div className="qn-stat qn-stat--lg min-w-[10rem]">
        <span className="qn-stat__label">Phoenix perp</span>
        <h1 className="qn-stat__value m-0">SOL-PERP</h1>
      </div>
      <Stat label="Mark" value={fmtUsd(stats.markPx, 3)} />
      <Stat
        label="24h change"
        value={change ? fmtPct(change.pct, 2) : "—"}
        sub={change ? fmtUsd(change.abs, 3) : undefined}
        tone={changeTone}
      />
      <Stat label="Oracle" value={fmtUsd(stats.oraclePx, 3)} tone="muted" />
      <Stat label="Mid" value={fmtUsd(stats.midPx, 3)} tone="muted" />
      <Stat label="24h volume" value={fmtNotional(stats.dayNtlVlm)} />
      <Stat
        label="Open interest"
        value={fmtPrice(stats.openInterest, 0) + " SOL"}
        sub={oiPct != null ? `${oiPct.toFixed(1)}% of cap` : undefined}
        tone={oiPctTone}
      />
      <div className="qn-stat ml-auto justify-center">
        <ConnectionStatus />
      </div>
    </header>
  );
}
