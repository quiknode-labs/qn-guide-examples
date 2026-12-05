"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import type { Question, Dashboard } from "@/lib/types";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import Badge from "@/components/shared/Badge";
import { QnEmptyState, QnErrorState } from "@/qn-kit/react";

export default function CollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [loading, setLoading] = useState(true);
  // UI only: show the API route's error (e.g. the local database could not open) instead of an empty list.
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/questions").then((r) => r.json()),
      fetch("/api/dashboards").then((r) => r.json()),
    ])
      .then(([q, d]) => {
        const failed = [q, d].find((r) => r && !Array.isArray(r) && r.error);
        setError(failed ? String(failed.error) : null);
        setQuestions(Array.isArray(q) ? q : []);
        setDashboards(Array.isArray(d) ? d : []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner className="h-64" />;
  if (error) return <QnErrorState title="Couldn't load saved questions and dashboards" error={error} onRetry={() => window.location.reload()} />;

  // Filter by collection (root shows all for now)
  const collectionId = id === "root" ? null : parseInt(id);
  const filteredQuestions = collectionId
    ? questions.filter((q) => q.collection_id === collectionId)
    : questions;
  const filteredDashboards = collectionId
    ? dashboards.filter((d) => d.collection_id === collectionId)
    : dashboards;

  const isEmpty = filteredQuestions.length === 0 && filteredDashboards.length === 0;

  return (
    <div>
      <div className="qn-label qn-label--muted mb-4">{id === "root" ? "Our analytics" : `Collection #${id}`}</div>

      {isEmpty ? (
        <QnEmptyState
          title="No saved items yet"
          description="Build a question from a table, or write SQL, then save it here. Try the hyperliquid_trades table first."
          action={
            <>
              <Link href="/question/new" className="qn-btn qn-btn--default qn-btn--size-sm">
                New question
              </Link>
              <Link href="/dashboard/new" className="qn-btn qn-btn--secondary qn-btn--size-sm">
                New dashboard
              </Link>
            </>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDashboards.map((d) => (
            <Link key={`d-${d.id}`} href={`/dashboard/${d.id}`} className="card p-4 hover:bg-accent transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <Badge color="blue">Dashboard</Badge>
              </div>
              <div className=" text-sm">{d.name}</div>
              {d.description && (
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{d.description}</div>
              )}
              <div className="text-[11px] text-muted-foreground mt-2 font-mono">
                {new Date(d.updated_at).toLocaleDateString()}
              </div>
            </Link>
          ))}
          {filteredQuestions.map((q) => (
            <Link key={`q-${q.id}`} href={`/question/${q.id}`} className="card p-4 hover:bg-accent transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <Badge color="green">{q.viz_type}</Badge>
                <Badge>{q.query_type}</Badge>
              </div>
              <div className=" text-sm">{q.name}</div>
              {q.description && (
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{q.description}</div>
              )}
              <div className="text-[11px] text-muted-foreground mt-2 font-mono">
                {new Date(q.updated_at).toLocaleDateString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
