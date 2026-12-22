import { cn } from "@/lib/cn";

type SectionProps = {
  children: React.ReactNode;
  className?: string;
  /** Kept for compatibility; QnAppShell's dot band under the header is the app's only texture. */
  dotGrid?: boolean;
  dotGridClassName?: string;
};

export function Section({ children, className }: SectionProps) {
  return <section className={cn("relative w-full", className)}>{children}</section>;
}
