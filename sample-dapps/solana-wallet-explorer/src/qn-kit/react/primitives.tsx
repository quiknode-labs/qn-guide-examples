"use client";
// Quicknode sample app kit: the states every data view needs, plus onchain values.
// Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
//
// Buttons, inputs, cards, tables and badges are plain classes (qn-btn, qn-input, qn-card--app,
// qn-table, qn-badge); see the gallery. These components exist where markup or behaviour
// must not drift between apps.
import { useId, useState, type ReactNode, type SelectHTMLAttributes } from "react";
import { IconAlert, IconCheck, IconChevronDown, IconCopy, IconInfo } from "./icons";

type Tone = "info" | "success" | "warning" | "destructive";

export function QnAlert({ tone = "info", title, children, action }: { tone?: Tone; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  const Icon = tone === "info" || tone === "success" ? IconInfo : IconAlert;
  return (
    <div className={`qn-alert qn-alert--${tone}`} role={tone === "destructive" ? "alert" : "status"}>
      <Icon className="qn-icon qn-alert__icon" />
      <div className="qn-alert__body">
        <p className="qn-alert__title">{title}</p>
        {children ? <div className="qn-alert__text">{children}</div> : null}
      </div>
      {action ? <div className="qn-alert__action">{action}</div> : null}
    </div>
  );
}

/**
 * Shown instead of the app when required environment variables are missing.
 * Pass the names that are missing; the server decides (never send secret values to the client).
 */
export function QnConfigNotice({
  missing,
  envFile = ".env.local",
  docsUrl,
  title = "Add your Quicknode endpoint to run this app",
  children,
}: {
  missing: string[];
  envFile?: string;
  docsUrl?: string;
  /** Override when the app needs more than an endpoint, e.g. "Add your Quicknode endpoint and WalletConnect project ID". */
  title?: ReactNode;
  /** Replaces "Set X in .env.local, then restart the dev server." for apps configured another way (shell exports, a custom server). */
  children?: ReactNode;
}) {
  if (!missing.length) return null;
  return (
    <QnAlert
      tone="warning"
      title={title}
      action={
        docsUrl ? (
          <a className="qn-btn qn-btn--secondary qn-btn--size-xs" href={docsUrl} target="_blank" rel="noreferrer">
            Setup steps
          </a>
        ) : undefined
      }
    >
      {children ?? <p>
        Set {missing.map((m, i) => (
          <span key={m}>
            {i ? ", " : ""}
            <code className="qn-mono">{m}</code>
          </span>
        ))}{" "}
        in <code className="qn-mono">{envFile}</code>, then restart the dev server.
      </p>}
    </QnAlert>
  );
}

/** Nothing to show yet: say what to do next, not just that it's empty. */
export function QnEmptyState({ title, description, action, bordered = true }: { title: ReactNode; description?: ReactNode; action?: ReactNode; bordered?: boolean }) {
  return (
    <div className={`qn-empty${bordered ? " qn-empty--bordered" : ""}`}>
      <p className="qn-empty__title">{title}</p>
      {description ? <p className="qn-empty__description">{description}</p> : null}
      {action ? <div className="qn-empty__actions">{action}</div> : null}
    </div>
  );
}

/** A request failed. Show the RPC error as returned, so readers can search it in the docs. */
export function QnErrorState({ title = "The request failed", error, onRetry }: { title?: ReactNode; error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    <QnAlert
      tone="destructive"
      title={title}
      action={onRetry ? <button type="button" className="qn-btn qn-btn--secondary qn-btn--size-xs" onClick={onRetry}>Try again</button> : undefined}
    >
      <p className="qn-mono">{message}</p>
    </QnAlert>
  );
}

export function QnMetric({ label, value, unit, meta, delta, mono }: { label: ReactNode; value: ReactNode; unit?: ReactNode; meta?: ReactNode; delta?: { value: ReactNode; good: boolean }; /** Onchain amount (balance, volume, price): set in mono. */ mono?: boolean }) {
  return (
    <div className={`qn-metric qn-metric--flat${mono ? " qn-metric--mono" : ""}`}>
      <div className="qn-metric__head">
        <span>{label}</span>
        {delta ? <span className={`qn-delta ${delta.good ? "qn-delta--good" : "qn-delta--bad"}`}>{delta.value}</span> : null}
      </div>
      <div className="qn-metric__value">
        <b title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}>{value}</b>
        {unit ? <span className="qn-metric__unit">{unit}</span> : null}
      </div>
      {meta ? <div className="qn-metric__meta">{meta}</div> : null}
    </div>
  );
}

/** One value in a dense strip (order books, live dashboards). Put several in a `qn-statbar`. */
export function QnStat({ label, value, tone, size, meta }: { label: ReactNode; value: ReactNode; tone?: "up" | "down"; size?: "lg"; meta?: ReactNode }) {
  return (
    <div className={`qn-stat${size ? ` qn-stat--${size}` : ""}`}>
      <span className="qn-stat__label">{label}</span>
      <span className={`qn-stat__value${tone ? ` qn-${tone}` : ""}`}>{value}</span>
      {meta != null ? <span className="qn-stat__meta">{meta}</span> : null}
    </div>
  );
}

/** A native select in the kit style (label, chevron, hint or error). Pass the usual select props. */
export function QnSelect({
  label,
  hint,
  error,
  id,
  children,
  className,
  ...props
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> & { label?: ReactNode; hint?: ReactNode; error?: ReactNode }) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const select = (
    <span className="qn-select qn-select--sm">
      <select id={selectId} className={`qn-input${className ? ` ${className}` : ""}`} aria-invalid={error ? true : undefined} {...props}>
        {children}
      </select>
      <IconChevronDown size={14} className="qn-select__icon" />
    </span>
  );
  if (!label && !hint && !error) return select;
  return (
    <div className="qn-field">
      {label ? <label className="qn-field__label" htmlFor={selectId}>{label}</label> : null}
      {select}
      {error ? <p className="qn-field__error">{error}</p> : hint ? <p className="qn-field__hint">{hint}</p> : null}
    </div>
  );
}

/** Skeleton rows for a loading table or list. */
export function QnSkeletonRows({ rows = 5, height = 20 }: { rows?: number; height?: number }) {
  return (
    <div className="qn-stack qn-stack--sm" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="qn-skeleton" style={{ height, width: `${92 - ((i * 13) % 30)}%` }} />
      ))}
    </div>
  );
}

/** An address or hash: mono, shortened in the middle, with copy. Pass href to link to an explorer. */
export function QnAddress({ value, chars = 6, href }: { value: string; chars?: number; href?: string }) {
  const [done, setDone] = useState(false);
  const short = value.length > chars * 2 + 3 ? `${value.slice(0, chars + 2)}…${value.slice(-chars)}` : value;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <span className="qn-addr" title={value}>
      {href ? (
        <a className="qn-addr__text" href={href} target="_blank" rel="noreferrer">{short}</a>
      ) : (
        <span className="qn-addr__text">{short}</span>
      )}
      <button type="button" className={`qn-addr__copy${done ? " is-done" : ""}`} onClick={copy} aria-label={done ? "Copied" : "Copy"}>
        {done ? <IconCheck size={14} /> : <IconCopy size={14} />}
      </button>
    </span>
  );
}
