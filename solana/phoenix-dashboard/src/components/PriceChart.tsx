import { useEffect, useMemo, useRef } from "react";
import {
  CandlestickSeries,
  LineSeries,
  createChart,
  type CandlestickData,
  type IChartApi,
  type ISeriesApi,
  type LineData,
  type UTCTimestamp,
} from "lightweight-charts";
import type { FundingPoint, MarketConfig, Timeframe } from "../types";
import { usePhoenix } from "../ws/PhoenixWebSocket";
import { fmtPct, fmtUsd } from "../utils/format";
import { formatCountdown, useFundingCountdown } from "../utils/useFundingCountdown";
import { onQnThemeChange, qnChartTheme, type QnChartTheme } from "../qn-kit/adapters/chart";

const TIMEFRAMES: Timeframe[] = ["1m", "5m", "15m", "1h", "4h", "1d"];
const MAX_OVERLAY_POINTS = 600;
const SPREAD_ALERT_BPS = 10; // 0.10%

// Chart colours come from the Quicknode kit tokens. The canvas can't read CSS variables, so
// qnChartTheme() resolves them to rgb() strings; onQnThemeChange() re-applies them when the
// reader switches light and dark. Mark price is series 2, the oracle overlay series 3.
function chartOptions(theme: QnChartTheme) {
  return {
    layout: {
      background: { color: "transparent" } as const,
      textColor: theme.mutedText,
      fontFamily: theme.fontMono,
    },
    grid: {
      vertLines: { color: theme.grid },
      horzLines: { color: theme.grid },
    },
    rightPriceScale: { borderColor: theme.axis },
    timeScale: { borderColor: theme.axis, timeVisible: true, secondsVisible: false },
    crosshair: { mode: 0 },
    autoSize: true,
  };
}

function candleColors(theme: QnChartTheme) {
  return {
    upColor: theme.up,
    downColor: theme.down,
    wickUpColor: theme.up,
    wickDownColor: theme.down,
  };
}

interface PriceChartProps {
  config: MarketConfig | null;
}

export function PriceChart({ config }: PriceChartProps) {
  const { candles, stats, timeframe, setTimeframe, fundingHistory } = usePhoenix();
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const markSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const oracleSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const markBufferRef = useRef<LineData<UTCTimestamp>[]>([]);
  const oracleBufferRef = useRef<LineData<UTCTimestamp>[]>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const theme = qnChartTheme();
    const chart = createChart(el, chartOptions(theme));
    chartRef.current = chart;

    candleSeriesRef.current = chart.addSeries(CandlestickSeries, {
      ...candleColors(theme),
      borderVisible: false,
    });
    markSeriesRef.current = chart.addSeries(LineSeries, {
      color: theme.series[1],
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    oracleSeriesRef.current = chart.addSeries(LineSeries, {
      color: theme.series[2],
      lineWidth: 1,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });

    const stopThemeSync = onQnThemeChange(() => {
      const next = qnChartTheme();
      chart.applyOptions(chartOptions(next));
      candleSeriesRef.current?.applyOptions(candleColors(next));
      markSeriesRef.current?.applyOptions({ color: next.series[1] });
      oracleSeriesRef.current?.applyOptions({ color: next.series[2] });
    });

    return () => {
      stopThemeSync();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      markSeriesRef.current = null;
      oracleSeriesRef.current = null;
    };
  }, []);

  // Push candles into the candle series whenever they change.
  useEffect(() => {
    const series = candleSeriesRef.current;
    if (!series) return;
    const data: CandlestickData<UTCTimestamp>[] = candles.map((c) => ({
      time: Math.floor(c.time / 1000) as UTCTimestamp,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));
    series.setData(data);
  }, [candles]);

  // Reset overlay buffers whenever the timeframe changes.
  useEffect(() => {
    markBufferRef.current = [];
    oracleBufferRef.current = [];
    markSeriesRef.current?.setData([]);
    oracleSeriesRef.current?.setData([]);
  }, [timeframe]);

  // Append mark/oracle points as fresh stats arrive.
  useEffect(() => {
    const t = Math.floor(Date.now() / 1000) as UTCTimestamp;
    if (stats.markPx != null) {
      const buf = markBufferRef.current;
      if (!buf.length || buf[buf.length - 1].time !== t) {
        buf.push({ time: t, value: stats.markPx });
      } else {
        buf[buf.length - 1] = { time: t, value: stats.markPx };
      }
      if (buf.length > MAX_OVERLAY_POINTS) buf.shift();
      markSeriesRef.current?.setData(buf);
    }
    if (stats.oraclePx != null) {
      const buf = oracleBufferRef.current;
      if (!buf.length || buf[buf.length - 1].time !== t) {
        buf.push({ time: t, value: stats.oraclePx });
      } else {
        buf[buf.length - 1] = { time: t, value: stats.oraclePx };
      }
      if (buf.length > MAX_OVERLAY_POINTS) buf.shift();
      oracleSeriesRef.current?.setData(buf);
    }
  }, [stats.markPx, stats.oraclePx]);

  const spread = useMemo(() => {
    if (stats.markPx == null || stats.oraclePx == null) return null;
    const abs = stats.markPx - stats.oraclePx;
    const bps = stats.oraclePx !== 0 ? (abs / stats.oraclePx) * 10_000 : 0;
    return { abs, bps };
  }, [stats.markPx, stats.oraclePx]);

  const spreadTone =
    spread && Math.abs(spread.bps) > SPREAD_ALERT_BPS ? "qn-down" : "text-muted-foreground";

  return (
    <section className="qn-card qn-card--app qn-card--flush" aria-labelledby="price-title">
      <div className="qn-card__bar flex-wrap py-2">
        <h2 id="price-title" className="qn-card__title">Price</h2>
        <span className="qn-segmented" role="group" aria-label="Candle timeframe">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={timeframe === tf}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-1 px-caption">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5" style={{ background: "var(--qn-chart-2)" }} aria-hidden="true" />
            <span>Mark</span>
            <span className="text-foreground">{fmtUsd(stats.markPx, 3)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-3 h-0"
              style={{ borderTop: "2px dashed var(--qn-chart-3)" }}
              aria-hidden="true"
            />
            <span>Oracle</span>
            <span className="text-foreground">{fmtUsd(stats.oraclePx, 3)}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span>Spread</span>
            <span className={spreadTone}>
              {spread ? `${fmtPct(spread.bps / 100, 3)} (${spread.bps.toFixed(1)} bps)` : "—"}
            </span>
          </span>
        </div>
      </div>
      <div className="relative h-[420px]">
        <div ref={containerRef} className="absolute inset-0" />
        {candles.length === 0 && (
          <div className="absolute inset-0 p-4 flex flex-col gap-3" aria-busy="true" aria-label="Loading candles">
            <span className="qn-skeleton flex-1" />
            <span className="qn-skeleton h-5 w-2/3" />
          </div>
        )}
      </div>
      <FundingHistoryStrip
        history={fundingHistory}
        currentRate={stats.funding}
        intervalSeconds={config?.fundingIntervalSeconds ?? null}
      />
    </section>
  );
}

function FundingHistoryStrip({
  history,
  currentRate,
  intervalSeconds,
}: {
  history: FundingPoint[];
  currentRate: number | null;
  intervalSeconds: number | null;
}) {
  const countdownMs = useFundingCountdown(intervalSeconds);
  const aprRate =
    currentRate != null && intervalSeconds && intervalSeconds > 0
      ? currentRate * (31_536_000 / intervalSeconds) * 100
      : null;
  const aprTone =
    aprRate == null ? "text-muted-foreground" : aprRate < 0 ? "qn-up" : "qn-down";

  if (!history.length) {
    return (
      <div className="border-t border-border px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex flex-col gap-1 min-w-[8rem]">
          <span className="qn-stat__label">Funding · this session</span>
          <span
            className={`qn-stat__value ${
              currentRate == null
                ? "text-muted-foreground"
                : currentRate < 0
                  ? "qn-up"
                  : "qn-down"
            }`}
          >
            {currentRate != null ? fmtPct(currentRate * 100, 4) : "—"}
          </span>
          <span className="px-caption">Waiting for the funding stream</span>
        </div>
        <FundingApr aprRate={aprRate} aprTone={aprTone} countdownMs={countdownMs} />
      </div>
    );
  }

  const last = history[history.length - 1];
  const rates = history.map((p) => p.rate);
  const min = Math.min(...rates);
  const max = Math.max(...rates);
  const span = Math.max(max - min, 1e-9);
  const W = 200;
  const H = 32;

  const x = (i: number) => (history.length === 1 ? W / 2 : (i / (history.length - 1)) * W);
  const y = (r: number) => H - 4 - ((r - min) / span) * (H - 8);

  // Step-line path
  const pathSteps: string[] = [];
  history.forEach((p, i) => {
    const px = x(i);
    const py = y(p.rate);
    if (i === 0) pathSteps.push(`M ${px} ${py}`);
    else pathSteps.push(`H ${px}`, `V ${py}`);
  });
  const stepPath = pathSteps.join(" ");

  // Zero baseline only if it sits inside the range.
  const zeroInRange = min <= 0 && max >= 0;
  const zeroY = zeroInRange ? y(0) : null;

  const firstSeen = history[0].time;
  const sessionMs = Date.now() - firstSeen;
  const sessionLabel =
    sessionMs > 3600_000
      ? `${Math.floor(sessionMs / 3600_000)}h`
      : sessionMs > 60_000
        ? `${Math.floor(sessionMs / 60_000)}m`
        : `${Math.floor(sessionMs / 1000)}s`;

  return (
    <div className="border-t border-border px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-3">
      <div className="flex flex-col gap-1 min-w-[8rem]">
        <span className="qn-stat__label">Funding · this session</span>
        <span
          className={`qn-stat__value ${last.rate < 0 ? "qn-up" : "qn-down"}`}
        >
          {fmtPct(last.rate * 100, 4)}
        </span>
        <span className="px-caption">
          {history.length} updates · {sessionLabel}
        </span>
      </div>

      <div className="flex-1 min-w-[14rem] flex items-center gap-3">
        <span className="px-caption whitespace-nowrap">
          min {fmtPct(min * 100, 4)}
        </span>
        <svg
          className="flex-1 h-[44px]"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
        >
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
            d={stepPath}
            fill="none"
            style={{ stroke: last.rate < 0 ? "var(--qn-up)" : "var(--qn-down)" }}
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={x(history.length - 1)}
            cy={y(last.rate)}
            r="1.6"
            style={{ fill: last.rate < 0 ? "var(--qn-up)" : "var(--qn-down)" }}
          />
        </svg>
        <span className="px-caption whitespace-nowrap">
          max {fmtPct(max * 100, 4)}
        </span>
      </div>

      <FundingApr aprRate={aprRate} aprTone={aprTone} countdownMs={countdownMs} />
    </div>
  );
}

function FundingApr({
  aprRate,
  aprTone,
  countdownMs,
}: {
  aprRate: number | null;
  aprTone: string;
  countdownMs: number | null;
}) {
  return (
    <div className="flex flex-col gap-1 items-end min-w-[7rem] border-l border-border pl-5">
      <span className="qn-stat__label">Annualized</span>
      <span className={`qn-stat__value ${aprTone}`}>
        {aprRate != null ? fmtPct(aprRate, 2) : "—"} APR
      </span>
      <span className="px-caption">
        Next in {formatCountdown(countdownMs)}
      </span>
    </div>
  );
}
