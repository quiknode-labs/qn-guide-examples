import React from "react";
import { OverallStats } from "../interfaces/OverallStats";
import { QnAddress, QnMetric } from "../qn-kit/react";

interface OverallStatsDisplayProps {
  stats: OverallStats;
}

const OverallStatsDisplay: React.FC<OverallStatsDisplayProps> = ({ stats }) => {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const usd = (value: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);

  // Gains and losses use the kit's up/down tokens.
  const colorClass = (value: number) => (value >= 0 ? "qn-up" : "qn-down");

  const rows: { label: string; value: React.ReactNode; tone?: number }[] = [
    { label: "First trade", value: formatDate(stats.first_trade_timestamp) },
    { label: "Last trade", value: formatDate(stats.last_trade_timestamp) },
    { label: "Realized profit", value: usd(stats.realized_profit), tone: stats.realized_profit },
    { label: "Realized return", value: `${stats.realized_return.toFixed(2)}%`, tone: stats.realized_return },
    { label: "Unrealized profit", value: usd(stats.unrealized_profit), tone: stats.unrealized_profit },
    { label: "Unrealized return", value: `${stats.unrealized_return.toFixed(2)}%`, tone: stats.unrealized_return },
    { label: "Total buy volume", value: usd(stats.total_buy_volume) },
    { label: "Total sell volume", value: usd(stats.total_sell_volume) },
    { label: "Total buy txs", value: stats.total_buys },
    { label: "Total sell txs", value: stats.total_sells },
  ];

  return (
    <div className="qn-stack">
      <p className="qn-row" style={{ gap: 8 }}>
        <span className="qn-label qn-label--muted">Wallet</span>
        <QnAddress value={stats.wallet_address} chars={12} href={`https://etherscan.io/address/${stats.wallet_address}`} />
      </p>
      <div className="qn-metrics">
        <QnMetric label="PnL" value={<span className={colorClass(stats.pnl)}>{usd(stats.pnl)}</span>} />
        <QnMetric label="Win rate" value={(stats.win_rate * 100).toFixed(2)} unit="%" />
        <QnMetric label="Total value" value={usd(stats.total_value)} />
        <QnMetric label="Total trades" value={stats.total_trades} />
      </div>
      <div className="qn-card qn-card--app">
        <div className="qn-card__content">
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 border-b border-border py-3">
                <dt className="qn-muted" style={{ fontSize: 13 }}>{row.label}</dt>
                <dd className={`qn-mono ${row.tone === undefined ? "" : colorClass(row.tone)}`}>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
};

export default OverallStatsDisplay;
