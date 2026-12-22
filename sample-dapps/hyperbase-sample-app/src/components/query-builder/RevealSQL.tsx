"use client";

import { useState } from "react";

interface RevealSQLProps {
  sql: string;
}

export default function RevealSQL({ sql }: RevealSQLProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="step-card">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs hover:underline"
      >
        {open ? "- Hide SQL" : "+ Show SQL"}
      </button>
      {open && (
        <pre className="qn-code mt-3 overflow-x-auto whitespace-pre-wrap">
          {sql}
        </pre>
      )}
    </div>
  );
}
