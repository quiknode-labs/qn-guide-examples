import { cn } from "@/lib/cn";

type HeadingProps = {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  children: React.ReactNode;
  className?: string;
};

// Kit type ladder: section 22, card title 16. One weight.
export function Heading({ level = 2, children, className }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag className={cn(level <= 2 ? "qn-section__title" : "text-base", "text-foreground", className)}>
      {children}
    </Tag>
  );
}
