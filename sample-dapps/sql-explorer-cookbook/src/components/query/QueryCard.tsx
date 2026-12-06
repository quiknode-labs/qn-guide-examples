"use client";

import clsx from "clsx";
import type { PrebuiltQuery } from "@/types";
import QueryRunner from "./QueryRunner";

interface QueryCardProps {
  query: PrebuiltQuery;
  isExpanded: boolean;
  onToggle: () => void;
}

export default function QueryCard({
  query,
  isExpanded,
  onToggle,
}: QueryCardProps) {
  return (
    <div
      className={clsx(
        "qn-card qn-card--app p-0 transition-colors",
        isExpanded ? "border-foreground" : "hover:border-input"
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex w-full items-start justify-between gap-4 p-4 text-left"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="qn-badge">
              {query.category}
            </span>
            {query.parameterizable && (
              <span className="qn-badge qn-badge--outline">
                Parameterized
              </span>
            )}
          </div>
          <h3 className="mt-2 text-base">{query.title}</h3>
          <p className="mt-0.5 text-sm text-muted-foreground line-clamp-1">
            {query.description}
          </p>
        </div>
        <svg
          className={clsx(
            "mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform",
            isExpanded && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="border-t border-border p-4">
          <QueryRunner query={query} />
        </div>
      )}
    </div>
  );
}
