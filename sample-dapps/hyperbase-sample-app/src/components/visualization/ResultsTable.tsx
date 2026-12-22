"use client";

import type { QueryResult } from "@/lib/types";
import { QnEmptyState } from "@/qn-kit/react";

interface ResultsTableProps {
  result: QueryResult;
}

export default function ResultsTable({ result }: ResultsTableProps) {
  const { columns, rows } = result;

  if (!columns.length) {
    return <QnEmptyState title="No results" description="The query returned no columns. Widen the time range or remove a filter, then run it again." bordered={false} />;
  }

  return (
    <div className="overflow-auto max-h-[500px]">
      <table className="qn-table qn-table--dense">
        <thead className="sticky top-0 z-10 bg-card">
          <tr>
            {columns.map((col) => (
              <th key={col} className="whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className={`qn-mono whitespace-nowrap${typeof cell === "number" ? " is-numeric" : ""}`}>
                  {cell === null ? (
                    <span className="text-muted-foreground text-xs">null</span>
                  ) : typeof cell === "number" ? (
                    <span className="text-foreground">{typeof cell === "number" && Number.isInteger(cell) ? cell.toLocaleString() : cell.toLocaleString(undefined, { maximumFractionDigits: 4 })}</span>
                  ) : (
                    <span className="text-muted-foreground">{String(cell)}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
