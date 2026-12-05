type HighlightProps = {
  children: React.ReactNode;
};

// Neon green is for small marks only (STANDARD.md), so highlighted words use the brand ink.
export function Highlight({ children }: HighlightProps) {
  return <span className="text-brand-ink">{children}</span>;
}
