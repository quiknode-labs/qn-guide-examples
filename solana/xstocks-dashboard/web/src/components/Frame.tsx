import type { ReactNode } from "react";
import { cn } from "../ui.tsx";

/**
 * Dashboard panel: a flush kit card with a title bar, the live answer, the content, and a
 * collapsed "How this is worked out" note.
 */
export function Frame({ id, label, answer, how, action, children, className, bodyClassName }: {
  /** Anchor for the summary cards to scroll to. */
  id?: string;
  label: string;
  /** What the panel shows right now, written from the live data. Shown above the chart. */
  answer?: ReactNode;
  /** How the numbers are worked out. Collapsed until the reader asks. */
  how?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Kept for older call sites; the kit has no texture behind charts. */
  dots?: boolean;
}) {
  return (
    <section id={id} className={cn("qn-card qn-card--app qn-card--flush flex min-w-0 scroll-mt-20 flex-col", className)}>
      <div className="qn-card__bar">
        <h2 className="qn-card__title">{label}</h2>
        {action ? <span className="ml-auto shrink-0">{action}</span> : null}
      </div>
      <div className={cn("xs-panel-body relative flex min-h-0 flex-1 flex-col gap-3", bodyClassName)}>
        {answer ? <p className="m-0 text-base text-(--foreground)">{answer}</p> : null}
        {children}
        {how ? (
          <details className="mt-auto text-sm text-(--foreground-medium)">
            <summary className="qn-label qn-label--muted w-fit cursor-pointer hover:text-(--foreground)">How this is worked out</summary>
            <div className="mt-2 flex max-w-[80ch] flex-col gap-2">{how}</div>
          </details>
        ) : null}
      </div>
    </section>
  );
}

/** Shown while a panel has too little data to chart: what it is waiting for, and since when. */
export function WarmingUp({ since, detail, height = 220 }: { since: number; detail: string; height?: number }) {
  return (
    <div className="qn-empty qn-empty--bordered content-center" style={{ minHeight: height }}>
      <p className="qn-empty__title text-base">
        Collecting data since <span className="xs-num">{new Date(since).toLocaleTimeString("en-US", { hour12: false })}</span>
      </p>
      <p className="qn-empty__description xs-num">{detail}</p>
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[13px] text-(--foreground-medium)">{children}</p>;
}

/** A series colour mark for legends and labels (the only place series colours appear outside charts). */
export function Swatch({ color }: { color: string }) {
  return <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0" style={{ background: color }} />;
}

/** Wrapper around a chart. The kit allows no texture behind data, so this is a plain block. */
export function Plot({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}
