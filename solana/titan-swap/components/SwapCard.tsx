"use client";

import { ReactNode } from "react";

/** The swap screen's column inside QnAppShell (the shell owns the page chrome and texture). */
export function SwapCard({ children }: { children: ReactNode }) {
  return <div className="w-full space-y-4">{children}</div>;
}
