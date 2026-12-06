import React, { useState } from "react";
import { TokenPerformance } from "../interfaces/TokenPerformance";

interface TokenPerformanceTableProps {
  performance: TokenPerformance[];
}

const TokenPerformanceTable: React.FC<TokenPerformanceTableProps> = ({
  performance,
}) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (tokenAddress: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(tokenAddress)) {
      newExpandedRows.delete(tokenAddress);
    } else {
      newExpandedRows.add(tokenAddress);
    }
    setExpandedRows(newExpandedRows);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const getEtherscanUrl = (tokenAddress: string) => {
    return `https://etherscan.io/token/${tokenAddress}`;
  };

  const usd = (value: number, maximumFractionDigits = 2) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits,
    }).format(value);

  const tone = (value: number) => (value >= 0 ? "qn-up" : "qn-down");

  return (
    <div className="qn-table-wrap">
      <table className="qn-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col" className="is-numeric">PnL</th>
            <th scope="col" className="is-numeric">Total trades</th>
            <th scope="col" className="is-numeric">Total buy</th>
            <th scope="col" className="is-numeric">Total sell</th>
            <th scope="col" className="is-numeric">Avg buy price</th>
            <th scope="col" className="is-numeric">Current price</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {performance.map((token) => {
            const expanded = expandedRows.has(token.token_address);
            return (
              <React.Fragment key={token.token_address}>
                <tr>
                  <td className="whitespace-nowrap">
                    <a
                      href={getEtherscanUrl(token.token_address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="qn-mono underline decoration-border underline-offset-4 hover:decoration-foreground"
                    >
                      {token.token_symbol}
                    </a>{" "}
                    <span className="qn-muted">{token.token_name}</span>
                  </td>
                  <td className={`is-numeric qn-mono whitespace-nowrap ${tone(token.pnl)}`}>{usd(token.pnl)}</td>
                  <td className="is-numeric qn-mono">{token.total_trades}</td>
                  <td className="is-numeric qn-mono">{token.total_buy_amount.toFixed(4)}</td>
                  <td className="is-numeric qn-mono">{token.total_sell_amount.toFixed(4)}</td>
                  <td className="is-numeric qn-mono whitespace-nowrap">{usd(token.avg_buy_price, 4)}</td>
                  <td className="is-numeric qn-mono whitespace-nowrap">{usd(token.current_price, 4)}</td>
                  <td className="whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleRow(token.token_address)}
                      className="qn-btn qn-btn--ghost qn-btn--size-xs"
                      aria-expanded={expanded}
                    >
                      {expanded ? "Hide" : "Show"} details
                    </button>
                  </td>
                </tr>
                {expanded && (
                  <tr>
                    <td colSpan={8}>
                      <dl className="grid gap-x-8 gap-y-1 py-2 sm:grid-cols-2" style={{ fontSize: 13 }}>
                        <div className="flex justify-between gap-4"><dt className="qn-muted">First trade</dt><dd className="qn-mono">{formatDate(token.first_trade_timestamp)}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="qn-muted">Realized profit</dt><dd className={`qn-mono ${tone(token.realized_profit)}`}>{usd(token.realized_profit)}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="qn-muted">Last trade</dt><dd className="qn-mono">{formatDate(token.last_trade_timestamp)}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="qn-muted">Unrealized profit</dt><dd className={`qn-mono ${tone(token.unrealized_profit)}`}>{usd(token.unrealized_profit)}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="qn-muted">Total buy volume</dt><dd className="qn-mono">{usd(token.total_buy_volume)}</dd></div>
                        <div />
                        <div className="flex justify-between gap-4"><dt className="qn-muted">Total sell volume</dt><dd className="qn-mono">{usd(token.total_sell_volume)}</dd></div>
                      </dl>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TokenPerformanceTable;
