import { cn } from "@/lib/cn";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
  size?: "default" | "lg";
};

// The kit's qn-btn: primary is the moss/paper action, secondary the outlined one.
export function Button({
  variant = "primary",
  size = "default",
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "qn-btn",
        variant === "primary" ? "qn-btn--default" : "qn-btn--secondary",
        size === "default" ? "qn-btn--size-sm" : null,
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
