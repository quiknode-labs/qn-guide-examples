"use client";

import { useState, useEffect, useCallback, use } from "react";
import type { Question, QueryResult, VizType } from "@/lib/types";
import VisualizationRenderer from "@/components/visualization/VisualizationRenderer";
import ChartTypePicker from "@/components/visualization/ChartTypePicker";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { detectVizType, ensureValidVizType } from "@/lib/auto-viz";
import { generateSql } from "@/lib/sql-generator";
import Link from "next/link";
import { QnEmptyState, QnErrorState } from "@/qn-kit/react";

export default function QuestionViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [question, setQuestion] = useState<Question | null>(null);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [vizType, setVizType] = useState<VizType>("table");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSql, setShowSql] = useState(false);

  useEffect(() => {
    fetch(`/api/questions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setQuestion(data);
        setVizType(data.viz_type || "table");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const runQuery = useCallback(async () => {
    if (!question) return;
    setLoading(true);
    setError(null);
    try {
      let sql = question.sql_text;
      if (!sql && question.query_json) {
        const queryState = JSON.parse(question.query_json);
        sql = generateSql(queryState);
      }
      if (!sql) throw new Error("No query defined");

      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      setVizType(vizType === "table" ? detectVizType(data) : ensureValidVizType(data, vizType));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
    } finally {
      setLoading(false);
    }
  }, [question, vizType]);

  useEffect(() => {
    if (question) runQuery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  if (loading && !result) return <LoadingSpinner className="h-64" />;
  if (error && !question) return <QnErrorState title="Couldn't load this question" error={error} onRetry={() => window.location.reload()} />;
  if (!question) return null;

  const sqlText = question.sql_text || (question.query_json ? generateSql(JSON.parse(question.query_json)) : "");

  return (
    <div>
      {/* Back button */}
      <Link href="/collection/root" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="10,3 5,8 10,13" /></svg>
        Back
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="qn-label qn-label--muted mb-1">Question</div>
          <h1 className="text-[28px] leading-tight">{question.name}</h1>
          {question.description && (
            <p className="text-base text-muted-foreground mt-1">{question.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSql(!showSql)}
            className="qn-btn qn-btn--secondary qn-btn--size-sm"
          >
            {showSql ? "Hide SQL" : "Show SQL"}
          </button>
          <Link href={`/question/new${question.query_type === "builder" && question.query_json ? `?table=${JSON.parse(question.query_json).table}` : ""}`} className="qn-btn qn-btn--secondary qn-btn--size-sm">
            Edit
          </Link>
          <button onClick={runQuery} disabled={loading} className="qn-btn qn-btn--default qn-btn--size-sm">
            {loading ? "Running..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* SQL */}
      {showSql && sqlText && (
        <pre className="qn-code mb-4 overflow-x-auto">
          {sqlText}
        </pre>
      )}

      {/* Error */}
      {error && <div className="mb-4"><QnErrorState error={error} onRetry={runQuery} /></div>}

      {/* Results */}
      {result && result.rows.length === 0 && !error && (
        <QnEmptyState title="No rows returned" description="The query ran but matched nothing. Widen its time range or remove a filter, then refresh." />
      )}

      {result && result.rows.length > 0 && (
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
    </div>
  );
}
