"use client";

import { QnSkeletonRows } from "@/qn-kit/react";

// Kept under its original name; the kit standard shows skeleton rows instead of a spinner.
export default function LoadingSpinner({ className = "" }: { className?: string }) {
  return (
    <div className={`p-3 ${className}`}>
      <QnSkeletonRows rows={4} height={16} />
    </div>
  );
}
