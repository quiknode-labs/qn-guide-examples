import React, { useState } from "react";
import { ExtendedResult } from "../interfaces.ts";
import ExpandableCell from "./ExpandableCell";
import { exportAsCSV, copyAsCSV } from "../helpers/convertToCsv.ts";
import { QnAddress, QnEmptyState, QnMetric } from "../qn-kit/react";

interface ResultsTableProps {
  data: ExtendedResult;
}

const ROWS_PER_PAGE = 25;
const formatCount = (n: number | string) => Number(n).toLocaleString("en-US");
const formatBtc = (sats: string) =>
  (parseFloat(sats) / 1e8).toLocaleString("en-US", { maximumFractionDigits: 8 });

const ResultsTable: React.FC<ResultsTableProps> = ({ data }) => {
  const [page, setPage] = useState(0);

  // A new report starts on its first page.
  const [shownFor, setShownFor] = useState(data);
  if (shownFor !== data) {
    setShownFor(data);
    setPage(0);
  }

  const rows = data.extendedTransactions;
  const pageCount = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
  const pageRows = rows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);
  const range = `${data.startDate.toISODate()} to ${data.endDate.toISODate()}`;

  return (
    <>
      <section className="qn-section">
        <div className="qn-section__head">
          <div>
            <h2 className="qn-section__title">Address summary</h2>
            <p className="qn-section__desc">
              <QnAddress value={data.address} chars={12} href={`https://mempool.space/address/${data.address}`} />
            </p>
          </div>
        </div>
        <div className="qn-metrics">
          <QnMetric label="Current balance" value={formatBtc(data.balance)} unit="BTC" />
          <QnMetric label="Total received" value={formatBtc(data.totalReceived)} unit="BTC" />
          <QnMetric label="Total sent" value={formatBtc(data.totalSent)} unit="BTC" />
          <QnMetric label="Total transactions" value={formatCount(data.txs)} />
        </div>
      </section>

      <section className="qn-card qn-card--app">
        <div className="qn-row qn-row--between" style={{ alignItems: "flex-start" }}>
          <div className="qn-card__header">
            <h2 className="qn-card__title">Transactions</h2>
            <p className="qn-card__description">
              From <code className="qn-mono">bb_getaddress</code>, between {range}.
              USD values from <code className="qn-mono">bb_gettickers</code> at each block time.
            </p>
          </div>
          <div className="qn-row" style={{ gap: 8 }}>
            <button
              type="button"
              onClick={() => exportAsCSV(data.extendedTransactions)}
              className="qn-btn qn-btn--secondary qn-btn--size-sm"
            >
              Export as CSV
            </button>
            <button
              type="button"
              onClick={() => copyAsCSV(data.extendedTransactions)}
              className="qn-btn qn-btn--secondary qn-btn--size-sm"
            >
              Copy as CSV
            </button>
          </div>
        </div>

        <div className="qn-card__content">
          {!rows.length ? (
            <QnEmptyState
              title="No transactions in this date range"
              description={`Blockbook returned this address's latest transactions, none between ${range}. Try an earlier start date.`}
            />
          ) : (
            <>
              <div className="qn-table-wrap">
                <table className="qn-table">
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Time</th>
                      <th>Transaction ID</th>
                      <th>Type</th>
                      <th>Direction</th>
                      <th>From addresses</th>
                      <th>To addresses</th>
                      <th className="is-numeric">Amount (BTC)</th>
                      <th className="is-numeric">Amount (USD)</th>
                      <th className="is-numeric">Fees (BTC)</th>
                      <th className="is-numeric">Fees (USD)</th>
                      <th className="is-numeric">Pre balance (BTC)</th>
                      <th className="is-numeric">Post balance (BTC)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((tx) => (
                      <tr key={tx.txid}>
                        <td className="qn-mono whitespace-nowrap align-top">{tx.day}</td>
                        <td className="qn-mono qn-muted whitespace-nowrap align-top">
                          {new Date(tx.timestamp).toLocaleTimeString("en-US", {
                            timeZone: tx.userTimezone,
                            timeZoneName: "short",
                          })}
                        </td>
                        <td className="align-top">
                          <QnAddress value={tx.txid} chars={4} href={`https://mempool.space/tx/${tx.txid}`} />
                        </td>
                        <td className="align-top">
                          <span className={`qn-badge ${tx.type === "Confirmed" ? "qn-badge--success" : "qn-badge--warning"}`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className={`align-top ${tx.direction === "Incoming" ? "qn-up" : "qn-muted"}`}>
                          {tx.direction}
                        </td>
                        <ExpandableCell content={tx.fromAddresses} />
                        <ExpandableCell content={tx.toAddresses} />
                        <td className="is-numeric qn-mono whitespace-nowrap align-top">{tx.btcAmount.toFixed(8)}</td>
                        <td className="is-numeric qn-mono whitespace-nowrap align-top">{tx.usdAmount.toFixed(2)}</td>
                        <td className="is-numeric qn-mono whitespace-nowrap align-top">{tx.btcFees.toFixed(8)}</td>
                        <td className="is-numeric qn-mono whitespace-nowrap align-top">{tx.usdFees.toFixed(2)}</td>
                        <td className="is-numeric qn-mono whitespace-nowrap align-top">{tx.balanceBeforeTx.toFixed(8)}</td>
                        <td className="is-numeric qn-mono whitespace-nowrap align-top">{tx.balanceAfterTx.toFixed(8)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="qn-row qn-row--between" style={{ marginTop: 16 }}>
                <span className="qn-toolbar__count">
                  {formatCount(rows.length)} transactions · page {page + 1} of {pageCount}
                </span>
                <div className="qn-row" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="qn-btn qn-btn--secondary qn-btn--size-sm"
                    onClick={() => setPage((p) => p - 1)}
                    disabled={page === 0}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="qn-btn qn-btn--secondary qn-btn--size-sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page + 1 >= pageCount}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default ResultsTable;
