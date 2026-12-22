"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { QueryState, QueryResult, TableInfo, VizType } from "@/lib/types";
import { generateSql } from "@/lib/sql-generator";
import { detectVizType } from "@/lib/auto-viz";
import TablePicker from "./TablePicker";
import ColumnPicker from "./ColumnPicker";
import FilterBuilder from "./FilterBuilder";
import SummarizeStep from "./SummarizeStep";
import GroupByPicker from "./GroupByPicker";
import SortStep from "./SortStep";
import LimitStep from "./LimitStep";
import RevealSQL from "./RevealSQL";
import VisualizationRenderer from "@/components/visualization/VisualizationRenderer";
import ChartTypePicker from "@/components/visualization/ChartTypePicker";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import Modal from "@/components/shared/Modal";
import { QnEmptyState, QnErrorState } from "@/qn-kit/react";

interface QueryBuilderProps {
  initialTable?: string;
  initialQuery?: QueryState;
}

const emptyQuery: QueryState = {
  table: "",
  columns: [],
  filters: [],
  summarize: [],
  groupBy: [],
  sort: [],
  limit: null,
};

export default function QueryBuilder({ initialTable, initialQuery }: QueryBuilderProps) {
  const router = useRouter();
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [query, setQuery] = useState<QueryState>(initialQuery || { ...emptyQuery, table: initialTable || "" });
  const [result, setResult] = useState<QueryResult | null>(null);
  const [vizType, setVizType] = useState<VizType>("table");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/schema")
      .then((r) => r.json())
      .then((data) => setTables(data.tables || []))
      .catch(() => {});
  }, []);

  const selectedTable = tables.find((t) => t.name === query.table);
  const columns = selectedTable?.columns || [];
  const sql = query.table ? generateSql(query) : "";

  const executeQuery = useCallback(async () => {
    if (!sql) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      setVizType(detectVizType(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [sql]);

  const handleSave = async () => {
    if (!saveName.trim()) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: saveName,
          query_type: "builder",
          query_json: query,
          sql_text: sql,
          viz_type: vizType,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to save question");
      }
      setSaveOpen(false);
      setSaveName("");
      router.push(`/question/${data.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl">
      {/* Steps */}
      <div className="space-y-4 mb-6">
        <TablePicker
          tables={tables}
          selected={query.table}
          onChange={(table) => setQuery({ ...emptyQuery, table })}
        />

        {query.table && (
          <>
            <ColumnPicker
              columns={columns}
              selected={query.columns}
              onChange={(cols) => setQuery({ ...query, columns: cols })}
            />

            <FilterBuilder
              filters={query.filters}
              columns={columns}
              onChange={(filters) => setQuery({ ...query, filters })}
            />

            <SummarizeStep
              aggregations={query.summarize}
              columns={columns}
              onChange={(summarize) => setQuery({ ...query, summarize })}
            />

            {query.summarize.length > 0 && (
              <GroupByPicker
                groupBy={query.groupBy}
                columns={columns}
                onChange={(groupBy) => setQuery({ ...query, groupBy })}
              />
            )}

            <SortStep
              sort={query.sort}
              columns={columns}
              onChange={(sort) => setQuery({ ...query, sort })}
            />

            <LimitStep
              limit={query.limit}
              onChange={(limit) => setQuery({ ...query, limit })}
            />

            <RevealSQL sql={sql} />

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button onClick={executeQuery} disabled={loading} className="qn-btn qn-btn--default qn-btn--size-sm">
                {loading ? "Running..." : "Visualize"}
              </button>
              <button onClick={() => { setSaveOpen(true); setSaveError(null); }} className="qn-btn qn-btn--secondary qn-btn--size-sm">
                Save
              </button>
            </div>
          </>
        )}
      </div>

      {/* Results */}
      {loading && <LoadingSpinner className="h-32" />}
      {error && !loading && <QnErrorState error={error} onRetry={executeQuery} />}
      {result && !loading && result.rows.length === 0 && (
        <QnEmptyState title="No rows returned" description="Nothing matched. Remove a filter or raise the limit, then visualize again." />
      )}
      {result && !loading && result.rows.length > 0 && (
        <div className="step-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="text-xs text-muted-foreground font-mono tabular-nums">
              {result.metadata.row_count} rows · {result.metadata.execution_time_ms}ms
            </div>
            <ChartTypePicker value={vizType} onChange={setVizType} result={result} />
          </div>
          <div className={vizType !== "table" && vizType !== "number" ? "h-[420px]" : ""}>
            <VisualizationRenderer result={result} vizType={vizType} />
          </div>
        </div>
      )}

      {/* Save Modal */}
      <Modal open={saveOpen} onClose={() => setSaveOpen(false)} title="Save question">
        <div className="space-y-3">
          <input
            type="text"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="Question name..."
            className="qn-input qn-input--sm"
            aria-label="Question name"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
          {saveError && (
            <p className="qn-field__error qn-mono">{saveError}</p>
          )}
          <div className="flex justify-end gap-2">
            <button onClick={() => setSaveOpen(false)} className="qn-btn qn-btn--secondary qn-btn--size-sm" disabled={saving}>
              Cancel
            </button>
            <button onClick={handleSave} className="qn-btn qn-btn--default qn-btn--size-sm" disabled={saving || !saveName.trim()}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
