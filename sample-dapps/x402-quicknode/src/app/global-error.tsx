"use client";

import "../qn-kit/index.css";
import { QnErrorState, QnThemeScript } from "@/qn-kit/react";

// Replaces the root layout when it fails, so it loads the kit itself.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        <main className="qn-app__container" style={{ paddingBlock: 64 }}>
          <QnErrorState title="A critical error occurred. Please try refreshing the page." error={error} onRetry={reset} />
        </main>
      </body>
    </html>
  );
}
