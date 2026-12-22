"use client";

import { useState, useCallback } from "react";
import type { PrebuiltQuery, SQLExplorerResponse } from "@/types";
import { useQueryExecution } from "@/lib/hooks/useQueryExecution";
import { executeQuery } from "@/lib/sql-explorer";
import { substituteParams } from "@/lib/params";
import QueryStats from "./QueryStats";
import ResultsTable from "./ResultsTable";
import ResultsChart from "./ResultsChart";
import CodeSnippets from "./CodeSnippets";
import { hasChartableData } from "@/lib/chart-utils";
import { QnErrorState, QnSkeletonRows } from "@/qn-kit/react";

interface QueryRunnerProps {
  query: PrebuiltQuery;
  defaultOpen?: boolean;
  onData?: (data: SQLExplorerResponse) => void;
}

export default function QueryRunner({
  query,
  defaultOpen,
  onData,
}: QueryRunnerProps) {
  const { data, error, isLoading, run } = useQueryExecution(onData);

  // Parameter state
  const [params, setParams] = useState<Record<string, string>>(() => {
    if (!query.parameters) return {};
    const initial: Record<string, string> = {};
    for (const p of query.parameters) {
      initial[p.name] = p.default;
    }
    return initial;
  });

  // Track which params are currently fetching a sample
  const [fetchingSample, setFetchingSample] = useState<Record<string, boolean>>(
    {},
  );

  // Results view tab
  const [activeView, setActiveView] = useState<"table" | "chart">("table");

  const resolvedSql = query.parameterizable
    ? substituteParams(query.sql, params)
    : query.sql;

  const handleRun = useCallback(() => {
    run(resolvedSql);
  }, [run, resolvedSql]);

  const fetchSampleValue = useCallback(
    async (paramName: string, sampleQuery: string) => {
      setFetchingSample((prev) => ({ ...prev, [paramName]: true }));
      try {
        const result = await executeQuery(sampleQuery);
        if (result.data.length > 0 && result.meta.length > 0) {
          const firstCol = result.meta[0].name;
          const value = String(result.data[0][firstCol] ?? "");
          if (value) {
            setParams((prev) => ({ ...prev, [paramName]: value }));
          }
        }
      } catch {
        // silently fail — sample fetch is best-effort
      } finally {
        setFetchingSample((prev) => ({ ...prev, [paramName]: false }));
      }
    },
    [],
  );

  return (
    <div className="space-y-4">
      {/* Parameter inputs */}
      {query.parameterizable && query.parameters && (
        <div className="flex flex-wrap gap-3">
          {query.parameters.map((param) => (
            <div key={param.name} className="qn-field flex-1 min-w-[200px]">
              <label
                className="qn-field__label"
                htmlFor={`${query.id}-${param.name}`}
              >
                {param.label}
              </label>
              <div className="flex gap-2">
                <input
                  id={`${query.id}-${param.name}`}
                  type={param.type === "number" ? "number" : "text"}
                  value={params[param.name] || ""}
                  onChange={(e) =>
                    setParams((prev) => ({
                      ...prev,
                      [param.name]: e.target.value,
                    }))
                  }
                  placeholder={param.placeholder}
                  className="qn-input qn-input--sm w-full font-mono"
                />
                {param.sampleQuery && (
                  <button
                    type="button"
                    onClick={() =>
                      fetchSampleValue(param.name, param.sampleQuery!)
                    }
                    disabled={fetchingSample[param.name]}
                    className="qn-btn qn-btn--secondary qn-btn--size-sm shrink-0"
                    title="Fetch a real address from recent onchain data"
                  >
                    {fetchingSample[param.name] ? "Fetching…" : "Try sample"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Run button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleRun}
          disabled={isLoading}
          className="qn-btn qn-btn--default qn-btn--size-sm"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {isLoading ? "Running…" : "Run query"}
        </button>
      </div>

      {/* Loading */}
      {isLoading && <QnSkeletonRows rows={6} />}

      {/* Error: the message as SQL Explorer returned it */}
      {error && !isLoading && (
        <QnErrorState title="The query failed" error={error} onRetry={handleRun} />
      )}

      {/* Results */}
      {data && !isLoading && (
        <div className="space-y-4">
          <QueryStats
            statistics={data.statistics}
            rowCount={data.rows}
            totalRows={data.rows_before_limit_at_least}
          />

          {/* View tabs — only show chart tab when data is chartable */}
          {hasChartableData(query.chartConfig, data.meta, data.data) ? (
            <div className="qn-segmented" role="group" aria-label="Results view">
              <button
                type="button"
                onClick={() => setActiveView("table")}
                aria-pressed={activeView === "table"}
              >
                Table
              </button>
              <button
                type="button"
                onClick={() => setActiveView("chart")}
                aria-pressed={activeView === "chart"}
              >
                Chart
              </button>
            </div>
          ) : null}

          {activeView === "table" && (
            <ResultsTable meta={data.meta} data={data.data} />
          )}

          {activeView === "chart" && (
            <ResultsChart
              meta={data.meta}
              data={data.data}
              chartConfig={query.chartConfig}
            />
          )}
        </div>
      )}

      {/* Code snippets */}
      <CodeSnippets sql={resolvedSql} />
    </div>
  );
}
