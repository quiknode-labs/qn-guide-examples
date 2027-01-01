"use client";

import { useState, useMemo } from "react";
import clsx from "clsx";
import type { ColumnMeta } from "@/types";
import { formatNumber, formatUsd, isUsdColumn } from "@/lib/format";
import { QnEmptyState } from "@/qn-kit/react";

interface ResultsTableProps {
  meta: ColumnMeta[];
  data: Record<string, unknown>[];
}

const PAGE_SIZE = 50;

function isNumericType(type: string): boolean {
  const lower = type.toLowerCase();
  return (
    lower.includes("int") ||
    lower.includes("float") ||
    lower.includes("decimal") ||
    lower.includes("double")
  );
}

function formatCell(value: unknown, colName: string, colType: string): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "number") {
    if (isUsdColumn(colName)) return formatUsd(value);
    if (isNumericType(colType)) return formatNumber(value);
  }
  return String(value);
}

export default function ResultsTable({ meta, data }: ResultsTableProps) {
  const [visibleRows, setVisibleRows] = useState(PAGE_SIZE);
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);

  const sorted = useMemo(() => {
    if (!sortCol) return data;
    return [...data].sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      const cmp = typeof av === "number" && typeof bv === "number"
        ? av - bv
        : String(av).localeCompare(String(bv));
      return sortAsc ? cmp : -cmp;
    });
  }, [data, sortCol, sortAsc]);

  const displayed = sorted.slice(0, visibleRows);

  function handleSort(colName: string) {
    if (sortCol === colName) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(colName);
      setSortAsc(true);
    }
  }

  if (data.length === 0) {
    return (
      <QnEmptyState
        title="The query returned no rows"
        description="Try another parameter value, or use Try sample to fill in a recent onchain value."
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-sm border border-border">
        <table className="qn-table qn-table--dense">
          <thead>
            <tr>
              {meta.map((col) => (
                <th
                  key={col.name}
                  onClick={() => handleSort(col.name)}
                  aria-sort={sortCol === col.name ? (sortAsc ? "ascending" : "descending") : undefined}
                  className={clsx(
                    "cursor-pointer whitespace-nowrap hover:text-foreground",
                    isNumericType(col.type) && "is-numeric"
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.name}
                    {sortCol === col.name && (
                      <span className="text-foreground">
                        {sortAsc ? "↑" : "↓"}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayed.map((row, i) => (
              <tr key={i}>
                {meta.map((col) => (
                  <td
                    key={col.name}
                    className={clsx(
                      "whitespace-nowrap font-mono text-[13px]",
                      isNumericType(col.type) && "is-numeric"
                    )}
                    title={String(row[col.name] ?? "")}
                  >
                    {formatCell(row[col.name], col.name, col.type)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visibleRows < data.length && (
        <button
          type="button"
          onClick={() => setVisibleRows((v) => v + PAGE_SIZE)}
          className="qn-btn qn-btn--secondary qn-btn--size-xs"
        >
          Show more ({data.length - visibleRows} remaining)
        </button>
      )}
    </div>
  );
}
