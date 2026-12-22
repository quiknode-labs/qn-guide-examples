import { useMemo } from "react";
import { usePhoenix } from "../ws/PhoenixWebSocket";
import { fmtNotional, fmtPrice, fmtSize, fmtTime } from "../utils/format";
import type { TradePrint } from "../types";
import { QnEmptyState } from "../qn-kit/react";

const TRADE_DISPLAY_CAP = 25;

function isBuySide(t: TradePrint): boolean {
  return t.side === "buy" || t.side === "bid" || t.side === "long";
}

export function TradeFeed() {
  const { trades } = usePhoenix();

  return (
    <section className="qn-card qn-card--app qn-card--flush" aria-labelledby="trades-title">
      <div className="qn-card__bar">
        <h2 id="trades-title" className="qn-card__title">Trades</h2>
        <span className="qn-card__bar-meta">
          {trades.length} / {TRADE_DISPLAY_CAP}
        </span>
      </div>

      <TradeFlowStrip trades={trades} />

      <div className="qn-thead grid grid-cols-[4.5rem_3.5rem_1fr_1fr_1fr] gap-2 px-4 items-center">
        <span>Time</span>
        <span>Side</span>
        <span className="text-right">Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Notional</span>
      </div>

      <div>
        {trades.length === 0 ? (
          <QnEmptyState
            bordered={false}
            title="Waiting for trades"
            description="Prints arrive on the trades channel as they fill. On a quiet market the first one can take a minute; the order book keeps updating meanwhile."
          />
        ) : (
          trades.map((t) => {
            const isBuy = isBuySide(t);
            const sideColor = isBuy ? "qn-up" : "qn-down";
            return (
              <div
                key={t.id}
                className="grid grid-cols-[4.5rem_3.5rem_1fr_1fr_1fr] gap-2 px-4 px-row hover:bg-muted"
              >
                <span className="text-muted-foreground">{fmtTime(t.time)}</span>
                <span className={sideColor}>
                  {isBuy ? "Buy" : "Sell"}
                  {t.numFills && t.numFills > 1 ? "*" : ""}
                </span>
                <span className={`text-right ${sideColor}`}>{fmtPrice(t.price, 3)}</span>
                <span className="text-right text-foreground">{fmtSize(t.size, 2)}</span>
                <span className="text-right text-muted-foreground">{fmtNotional(t.notional)}</span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function TradeFlowStrip({ trades }: { trades: TradePrint[] }) {
  const analytics = useMemo(() => {
    let buyNotional = 0;
    let sellNotional = 0;
    for (const t of trades) {
      if (isBuySide(t)) buyNotional += t.notional;
      else sellNotional += t.notional;
    }
    const total = buyNotional + sellNotional;
    const buyPct = total > 0 ? (buyNotional / total) * 100 : 50;
    const sellPct = 100 - buyPct;

    const chrono = [...trades].sort((a, b) => a.time - b.time);
    const flow: number[] = [];
    let running = 0;
    for (const t of chrono) {
      running += isBuySide(t) ? t.notional : -t.notional;
      flow.push(running);
    }
    return { buyPct, sellPct, flow, net: running };
  }, [trades]);

  if (!trades.length) {
    return (
      <div className="border-b border-border px-4 py-2.5 flex flex-col gap-2" aria-busy="true">
        <span className="qn-stat__label">Flow · waiting for the first print</span>
        <span className="qn-skeleton h-2" />
      </div>
    );
  }

  const dominant = analytics.buyPct >= analytics.sellPct ? "BUY" : "SELL";
  const dominantPct = Math.max(analytics.buyPct, analytics.sellPct);
  const dominantTone = dominant === "BUY" ? "qn-up" : "qn-down";
  const netTone = analytics.net >= 0 ? "qn-up" : "qn-down";

  return (
    <div className="border-b border-border px-4 py-2.5 flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="qn-stat__label">Flow · window</span>
        <span className={`px-row ${dominantTone}`}>
          {dominantPct.toFixed(0)}% {dominant}
        </span>
      </div>

      <div className="h-2 flex bg-muted rounded-sm overflow-hidden">
        <div className="h-full bg-up" style={{ width: `${analytics.buyPct}%` }} />
        <div className="h-full bg-down" style={{ width: `${analytics.sellPct}%` }} />
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <span className="qn-stat__label">Net</span>
        <FlowSparkline flow={analytics.flow} />
        <span
          className={`px-row whitespace-nowrap ${netTone}`}
        >
          {analytics.net >= 0 ? "+" : ""}
          {fmtNotional(analytics.net)}
        </span>
      </div>
    </div>
  );
}

function FlowSparkline({ flow }: { flow: number[] }) {
  if (!flow.length) return <div className="flex-1 h-6" />;
  const W = 200;
  const H = 24;
  const min = Math.min(0, ...flow);
  const max = Math.max(0, ...flow);
  const span = Math.max(max - min, 1e-9);
  const x = (i: number) => (flow.length === 1 ? W / 2 : (i / (flow.length - 1)) * W);
  const y = (v: number) => H - 1 - ((v - min) / span) * (H - 2);
  const path = flow
    .map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(2)} ${y(v).toFixed(2)}`)
    .join(" ");
  const last = flow[flow.length - 1];
  const stroke = last >= 0 ? "var(--qn-up)" : "var(--qn-down)";
  const zeroY = 0 >= min && 0 <= max ? y(0) : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="flex-1 h-6" preserveAspectRatio="none">
      {zeroY != null && (
        <line
          x1={0}
          x2={W}
          y1={zeroY}
          y2={zeroY}
          style={{ stroke: "var(--qn-input)" }}
          strokeWidth="0.5"
          strokeDasharray="2 2"
        />
      )}
      <path
        d={path}
        fill="none"
        style={{ stroke }}
        strokeWidth="1.25"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={x(flow.length - 1)} cy={y(last)} r="1.6" style={{ fill: stroke }} />
    </svg>
  );
}
