"use client";

import { QnErrorState } from "@/qn-kit/react";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <QnErrorState title="Something went wrong" error={error} onRetry={reset} />;
}
