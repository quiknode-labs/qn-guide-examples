"use client";

import { ReactNode } from "react";

// The swap panel: a kit card (hairline border, radius 2, no shadow), centred in the shell.
export function SwapCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-center">
      <section className="qn-card qn-card--app w-full max-w-[480px]">
        {children}
      </section>
    </div>
  );
}
