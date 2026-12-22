import { cn } from "@/lib/cn";

type CardProps = {
  variant?: "white";
  children: React.ReactNode;
  className?: string;
};

function CardRoot({ children, className }: CardProps) {
  return <div className={cn("qn-card qn-card--app", className)}>{children}</div>;
}

type CardContentProps = {
  children: React.ReactNode;
  className?: string;
};

function CardContent({ children, className }: CardContentProps) {
  return <div className={cn("flex flex-col gap-4", className)}>{children}</div>;
}

export const Card = Object.assign(CardRoot, { Content: CardContent });
