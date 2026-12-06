"use client";

import { useState, useMemo } from "react";
import type { QueryCategory } from "@/types";
import { QUERIES } from "@/data/queries";
import CategoryFilter from "@/components/ui/CategoryFilter";
import QueryCard from "@/components/query/QueryCard";
import { QnEmptyState } from "@/qn-kit/react";

export default function ExplorerPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    QueryCategory | "All"
  >("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return QUERIES.filter((q) => {
      if (selectedCategory !== "All" && q.category !== selectedCategory) {
        return false;
      }
      if (searchTerm) {
        const lower = searchTerm.toLowerCase();
        return (
          q.title.toLowerCase().includes(lower) ||
          q.description.toLowerCase().includes(lower) ||
          q.category.toLowerCase().includes(lower)
        );
      }
      return true;
    });
  }, [selectedCategory, searchTerm]);

  return (
    <div>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="qn-section__title">Query explorer</h2>
          <p className="qn-section__desc">
            Browse {QUERIES.length} example queries. Each includes runnable SQL, curl, TypeScript, and Python snippets.
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search queries..."
            aria-label="Search queries"
            className="qn-input qn-input--sm w-full pl-10"
          />
        </div>

        {/* Category filter */}
        <CategoryFilter
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Results count */}
        <p className="text-[13px] text-muted-foreground">
          Showing {filtered.length} of {QUERIES.length} queries
        </p>

        {/* Query cards */}
        <div className="space-y-3">
          {filtered.map((query) => (
            <QueryCard
              key={query.id}
              query={query}
              isExpanded={expandedId === query.id}
              onToggle={() =>
                setExpandedId(expandedId === query.id ? null : query.id)
              }
            />
          ))}
          {filtered.length === 0 && (
            <QnEmptyState
              title="No queries match your search"
              description="Try a different term, such as “funding” or “liquidation”, or pick All."
              action={
                <button
                  type="button"
                  className="qn-btn qn-btn--secondary qn-btn--size-xs"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("All");
                  }}
                >
                  Clear search
                </button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
