// Small UI layer for the dashboard. Every piece renders the Quicknode sample app kit (qn-* classes,
// see qn-kit/QN-KIT.md), so the components below keep their names and props and only the look changes.
import {
  createContext, useContext, useEffect, useState, useSyncExternalStore,
  type ReactNode, type KeyboardEvent, type ElementType,
} from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { QnAlert, QnSelect } from "../../qn-kit/react";
import { IconAlert, IconInfo, IconX } from "../../qn-kit/react/icons";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Feedback = "info" | "success" | "warning" | "error";
const TONE = { info: "info", success: "success", warning: "warning", error: "destructive" } as const;

// ---- layout and type ----------------------------------------------------------------------

const PANEL_PADDING = { none: "p-0", sm: "p-2", base: "", lg: "p-8" } as const;

/** A kit card: hairline border, radius 2, no shadow. `ink` is kept for older call sites and has no effect. */
export function Panel({ size = "base", className, children }: {
  size?: keyof typeof PANEL_PADDING;
  ink?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("qn-card qn-card--app relative flex flex-col items-start text-left", PANEL_PADDING[size], className)}>
      {children}
    </div>
  );
}

// Type ladder from the kit: app title 28, section 22, card title 16.
const HEADING_SIZES = { 1: "text-[28px] leading-tight", 2: "text-[28px] leading-tight", 3: "text-[22px] leading-snug", 4: "text-base", 5: "text-base", 6: "text-sm" } as const;
const FIXED_SIZES = { lg: "text-base", xl: "text-base", "2xl": "text-[22px] leading-snug", "3xl": "text-[22px] leading-snug" } as const;

export function Heading({ level = 2, size, className, children }: {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  size?: keyof typeof FIXED_SIZES;
  className?: string;
  children: ReactNode;
}) {
  const Tag = `h${level}` as ElementType;
  return <Tag className={cn("text-(--foreground)", size ? FIXED_SIZES[size] : HEADING_SIZES[level], className)}>{children}</Tag>;
}

/** Quicknode symbol. Inherits the text color. The app header now uses the kit's wordmark. */
export function Logo({ className, ...rest }: { className?: string; "aria-label"?: string }) {
  return (
    <svg viewBox="0 0 372 348" className={className} role="img" {...rest}>
      <path
        d="M187.182 24.1917C274.752 25.1179 345.454 96.3928 345.454 184.182C345.454 224.995 330.172 262.238 305.019 290.503C302.414 293.432 303.045 298.067 306.44 300.027L374.455 339.295V344.182H183.738C183.735 344.182 183.733 344.179 183.733 344.176C183.732 344.173 183.73 344.171 183.727 344.171C96.1573 343.245 25.4543 271.971 25.4543 184.182C25.4543 143.369 40.7361 106.125 65.8889 77.8596C68.4945 74.9312 67.8636 70.2961 64.469 68.3362L-3.54468 29.0686V24.1819H187.172L187.182 24.1917ZM185.454 70.1819C122.494 70.1821 71.4543 121.222 71.4543 184.182C71.4543 247.142 122.494 298.182 185.454 298.182C248.415 298.182 299.454 247.142 299.454 184.182C299.454 121.221 248.415 70.1819 185.454 70.1819Z"
        fill="currentColor"
      />
    </svg>
  );
}

// ---- labels and status --------------------------------------------------------------------

/** Mono uppercase marker (kit badge). */
export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("qn-badge qn-badge--outline w-fit whitespace-nowrap", className)}>{children}</span>;
}

/** A qualifier badge, or a filter chip when it has a swatch or `onDismiss`. */
export function Tag({ label, size = "xsm", leftAccessory, onDismiss, className }: {
  label: string;
  size?: "xsm" | "sm";
  leftAccessory?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  if (!onDismiss && !leftAccessory && size === "xsm") {
    return <span className={cn("qn-badge qn-badge--warning w-fit whitespace-nowrap", className)}>{label}</span>;
  }
  return (
    <span className={cn("qn-chip xs-num w-fit whitespace-nowrap", !onDismiss && "pr-2", className)}>
      {leftAccessory}
      {label}
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label={`Remove ${label}`}>
          <IconX size={12} />
        </button>
      ) : null}
    </span>
  );
}

const DOT = { info: "qn-dot qn-dot--idle", success: "qn-dot", warning: "qn-dot qn-dot--warning", error: "qn-dot qn-dot--down" } as const;

/** One state for one object: a status dot and a label. */
export function Status({ variant = "info", label, size = "xsm" }: { variant?: Feedback; label: string; size?: "xsm" | "sm" }) {
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap text-(--foreground)", size === "sm" ? "text-sm" : "text-xs")}>
      <span aria-hidden="true" className={DOT[variant]} />
      {label}
    </span>
  );
}

/** Inline feedback banner (kit alert). */
export function Message({ variant = "info", title, description }: { variant?: Feedback; title?: string; description?: string }) {
  return (
    <QnAlert tone={TONE[variant]} title={title ?? description}>
      {title && description ? <p>{description}</p> : null}
    </QnAlert>
  );
}

/** Small inline spinner for one step in progress. Whole views use skeletons instead. */
export function Loader({ label = "Loading", size = "xsm" }: { label?: string; size?: "xsm" | "base" }) {
  const px = size === "base" ? 20 : 14;
  return (
    <span role="status" aria-label={label} className="qn-spinner text-(--foreground-medium)">
      <svg width={px} height={px} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 3a9 9 0 1 1-9 9" />
      </svg>
    </span>
  );
}

/** Determinate bar (kit progress). */
export function Progress({ value, max = 100, ...rest }: { value: number; max?: number; "aria-label"?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="qn-progress w-full">
      <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} {...rest} className="qn-progress__track">
        <div className="qn-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** A figure that slides into place when it changes. Pass a preformatted string. */
export function RollingNumber({ children }: { children: string }) {
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span key={children} className="xs-roll">{children}</span>
    </span>
  );
}

// ---- controls -----------------------------------------------------------------------------

const BUTTON = {
  primary: "qn-btn qn-btn--default qn-btn--size-xs",
  secondary: "qn-btn qn-btn--secondary qn-btn--size-xs",
  link: "qn-link qn-link--inline cursor-pointer border-x-0 border-t-0 bg-transparent",
} as const;

export function Button({ variant = "primary", type = "button", onClick, children, className }: {
  variant?: "primary" | "secondary" | "link";
  type?: "button" | "submit";
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button type={type} onClick={onClick} className={cn(BUTTON[variant], "whitespace-nowrap", className)}>
      {children}
    </button>
  );
}

/** Label above a control. The <label> wraps the control, so they are linked without ids. */
export function Field({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={cn("qn-field", className)}>
      <span className="qn-field__label">{label}</span>
      {children}
    </label>
  );
}

export function TextInput({ value, onValueChange, ...rest }: {
  value: string;
  onValueChange: (value: string) => void;
  type?: "text" | "number";
  inputMode?: "numeric" | "decimal" | "text";
  placeholder?: string;
  min?: number;
  step?: number;
  spellCheck?: boolean;
}) {
  return <input {...rest} value={value} onChange={(event) => onValueChange(event.target.value)} className="qn-input qn-input--sm w-full" />;
}

export interface SelectItem { value: string; label: string; secondaryLabel?: string }

/** Native select (kit select). */
export function Select({ items, value, onValueChange, placeholder, ...rest }: {
  items: SelectItem[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  "aria-label"?: string;
}) {
  return (
    <QnSelect {...rest} value={value} onChange={(event) => onValueChange(event.target.value)}>
      {placeholder ? <option value="" disabled>{placeholder}</option> : null}
      {items.map((item) => (
        <option key={item.value} value={item.value}>
          {item.secondaryLabel ? `${item.label} · ${item.secondaryLabel}` : item.label}
        </option>
      ))}
    </QnSelect>
  );
}

/** Switch between peer views (kit segmented control). Controlled: the parent owns `active`. Arrow keys move between options. */
export function TabController({ tabs, active, onChange, ...rest }: {
  tabs: string[];
  active: number;
  onChange: (index: number) => void;
  "aria-label"?: string;
}) {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    onChange((active + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length);
  };
  return (
    <span role="group" {...rest} onKeyDown={onKeyDown} className="qn-segmented max-w-full overflow-x-auto">
      {tabs.map((tab, index) => (
        <button key={tab} type="button" aria-pressed={index === active} onClick={() => onChange(index)}>
          {tab}
        </button>
      ))}
    </span>
  );
}

// ---- table --------------------------------------------------------------------------------

const RowPress = createContext<((value: string) => void) | undefined>(undefined);
type Align = "left" | "right" | "center";
const ALIGN = { left: "", right: "is-numeric", center: "text-center" } as const;

function TableRoot({ onRowPress, className, children }: { onRowPress?: (value: string) => void; hasBorder?: boolean; className?: string; children: ReactNode }) {
  return (
    <RowPress.Provider value={onRowPress}>
      <table className={cn("qn-table qn-table--dense w-full", className)}>{children}</table>
    </RowPress.Provider>
  );
}

function Header({ children }: { children: ReactNode }) {
  return (
    <thead>
      <tr>{children}</tr>
    </thead>
  );
}

function Column({ align = "left", children }: { align?: Align; children: ReactNode }) {
  return <th className={ALIGN[align]}>{children}</th>;
}

function Body({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

/** A row is pressable when it has `onPress`, or a `value` and the table has `onRowPress`. */
function Row({ value, onPress, children }: { value?: string; onPress?: () => void; children: ReactNode }) {
  const tablePress = useContext(RowPress);
  const press = onPress ?? (value !== undefined && tablePress ? () => tablePress(value) : undefined);
  return (
    <tr
      onClick={press}
      onKeyDown={press ? (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); press(); } } : undefined}
      tabIndex={press ? 0 : undefined}
      className={cn(press && "cursor-pointer")}
    >
      {children}
    </tr>
  );
}

function Cell({ align = "left", children }: { align?: Align; children?: ReactNode }) {
  return <td className={cn("h-10 whitespace-nowrap", ALIGN[align])}>{children}</td>;
}

export const Table = Object.assign(TableRoot, { Header, Column, Body, Row, Cell });

// ---- toasts -------------------------------------------------------------------------------

interface ToastItem { id: number; variant: Feedback; title: string; description?: string }
let toasts: ToastItem[] = [];
let nextToast = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function dismiss(id: number) {
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

/** Show a notification bottom right. Works from anywhere once <ToastProvider> is mounted. */
export function toast({ variant = "info", title, description, duration = 5000 }: { variant?: Feedback; title: string; description?: string; duration?: number }) {
  const id = nextToast++;
  toasts = [{ id, variant, title, description }, ...toasts].slice(0, 5);
  emit();
  setTimeout(() => dismiss(id), duration);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
    () => toasts,
  );
  return (
    <>
      {children}
      <div className="qn-toaster qn-toaster--bottom-right">
        {items.map((item) => {
          const Icon = item.variant === "warning" || item.variant === "error" ? IconAlert : IconInfo;
          return (
            <div key={item.id} role={item.variant === "warning" || item.variant === "error" ? "alert" : "status"} className={cn("qn-toast", item.variant !== "info" && `qn-toast--${TONE[item.variant]}`)}>
              <Icon size={16} className="qn-icon qn-toast__icon" />
              <div className="qn-toast__body">
                <p className="qn-toast__title">{item.title}</p>
                {item.description ? <p className="qn-toast__description">{item.description}</p> : null}
              </div>
              <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(item.id)} className="qn-toast__close">
                <IconX size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ---- hooks --------------------------------------------------------------------------------

export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  return {
    copied,
    copy: (text: string) => {
      void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined);
    },
  };
}
