import React, { useState } from "react";
import { ExtendedResult } from "../interfaces.ts";
import { exportAsCSV, copyAsCSV } from "../helpers/convertToCsv.ts";
import { QnAddress, QnEmptyState, QnMetric } from "../qn-kit/react";

interface ResultsTableProps {
  data: ExtendedResult;
}

const ROWS_PER_PAGE = 25;
const formatCount = (n: number | string) => Number(n).toLocaleString("en-US");

const ResultsTable: React.FC<ResultsTableProps> = ({ data }) => {
  const [page, setPage] = useState(0);

  // A new report starts on its first page.
  const [shownFor, setShownFor] = useState(data);
  if (shownFor !== data) {
    setShownFor(data);
    setPage(0);
  }

  const rows = data.extractedTransaction;
  const pageCount = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
  const pageRows = rows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);
  const balance = parseFloat(data.balance) / 1e18;
  const range = `${data.startDate.toISODate()} to ${data.endDate.toISODate()}`;

  return (
    <>
      <section className="qn-section">
        <div className="qn-section__head">
          <div>
            <h2 className="qn-section__title">Address summary</h2>
            <p className="qn-section__desc">
              <QnAddress value={data.address} chars={12} href={`https://etherscan.io/address/${data.address}`} />
            </p>
          </div>
        </div>
        <div className="qn-metrics">
          <QnMetric
            label="Current balance"
            value={<span title={`${balance} ETH`}>{balance.toLocaleString("en-US", { maximumFractionDigits: 6 })}</span>}
            unit="ETH"
          />
          <QnMetric label="Nonce" value={formatCount(data.nonce)} />
          <QnMetric label="Total transactions" value={formatCount(data.txs)} />
          <QnMetric label="Non-token transactions" value={formatCount(data.nonTokenTxs)} />
          <QnMetric label="Internal transactions" value={formatCount(data.internalTxs)} />
        </div>
      </section>

      <section className="qn-card qn-card--app">
        <div className="qn-row qn-row--between" style={{ alignItems: "flex-start" }}>
          <div className="qn-card__header">
            <h2 className="qn-card__title">Transactions</h2>
            <p className="qn-card__description">
              From <code className="qn-mono">bb_getAddress</code>, between {range}.
              One row per ETH, internal or token transfer.
            </p>
          </div>
          <div className="qn-row" style={{ gap: 8 }}>
            <button
              type="button"
              onClick={() => copyAsCSV(rows)}
              disabled={!rows.length}
              className="qn-btn qn-btn--secondary qn-btn--size-sm"
            >
              Copy as CSV
            </button>
            <button
              type="button"
              onClick={() => exportAsCSV(rows)}
              disabled={!rows.length}
              className="qn-btn qn-btn--secondary qn-btn--size-sm"
            >
              Export as CSV
            </button>
          </div>
        </div>

        <div className="qn-card__content">
          {!rows.length ? (
            <QnEmptyState
              title="No transactions in this date range"
              description={`Blockbook returned ${formatCount(data.transactions?.length ?? 0)} of this address's transactions, none between ${range}. Try an earlier start date.`}
            />
          ) : (
            <>
              <div className="qn-table-wrap">
                <table className="qn-table">
                  <thead>
                    <tr>
                      <th>Day and time</th>
                      <th className="is-numeric">Block</th>
                      <th>Transaction</th>
                      <th>Status</th>
                      <th>Type</th>
                      <th>Asset</th>
                      <th>Sender</th>
                      <th>Direction</th>
                      <th>Receiver</th>
                      <th className="is-numeric">Amount</th>
                      <th>Token ID</th>
                      <th className="is-numeric">Fee</th>
                      <th>Method name/ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((tx, index) => (
                      <tr key={page * ROWS_PER_PAGE + index}>
                        <td className="qn-mono whitespace-nowrap py-2 leading-snug">
                          {tx.day}
                          <br />
                          <span className="qn-muted">
                            {new Date(tx.timestamp).toLocaleTimeString("en-US", {
                              timeZone: tx.userTimezone,
                              timeZoneName: "short",
                            })}
                          </span>
                        </td>
                        <td className="is-numeric qn-mono">{tx.blockHeight}</td>
                        <td>
                          <QnAddress value={tx.txid} chars={4} href={`https://etherscan.io/tx/${tx.txid}`} />
                        </td>
                        <td>
                          <span className={`qn-badge ${tx.status === "Confirmed" ? "qn-badge--success" : "qn-badge--warning"}`}>
                            {tx.status}
                          </span>
                        </td>
                        <td>{tx.txType}</td>
                        <td className="max-w-[180px] truncate" title={tx.assetType}>
                          {(tx.txType === "ERC20" ||
                            tx.txType === "ERC721" ||
                            tx.txType === "ERC1155") &&
                          tx.contract ? (
                            <a
                              href={`https://etherscan.io/token/${tx.contract}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-border underline-offset-4 hover:decoration-foreground"
                            >
                              {tx.assetType}
                            </a>
                          ) : (
                            tx.assetType
                          )}
                        </td>
                        <td>
                          <QnAddress value={tx.senderAddress} chars={4} />
                        </td>
                        <td className={tx.direction === "Incoming" ? "qn-up" : "qn-muted"}>
                          {tx.direction}
                        </td>
                        <td>
                          <QnAddress value={tx.receiverAddress} chars={4} />
                        </td>
                        <td className="is-numeric qn-mono whitespace-nowrap">{tx.value}</td>
                        <td>
                          {tx.tokenId ? (
                            <QnAddress value={tx.tokenId} chars={4} />
                          ) : (
                            <span className="qn-muted">N/A</span>
                          )}
                        </td>
                        <td className="is-numeric qn-mono whitespace-nowrap">{tx.fee + " ETH"}</td>
                        <td className="qn-mono whitespace-nowrap">{tx.methodNameOrId}</td>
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
