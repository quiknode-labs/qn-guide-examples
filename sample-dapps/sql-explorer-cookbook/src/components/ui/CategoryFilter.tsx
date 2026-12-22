"use client";

import clsx from "clsx";
import { QUERY_CATEGORIES, type QueryCategory } from "@/types";

interface CategoryFilterProps {
  selected: QueryCategory | "All";
  onSelect: (category: QueryCategory | "All") => void;
}

export default function CategoryFilter({
  selected,
  onSelect,
}: CategoryFilterProps) {
  const categories: (QueryCategory | "All")[] = ["All", ...QUERY_CATEGORIES];

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onSelect(cat)}
          aria-pressed={selected === cat}
          className={clsx(
            "qn-btn qn-btn--size-xs",
            selected === cat ? "qn-btn--default" : "qn-btn--secondary"
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
