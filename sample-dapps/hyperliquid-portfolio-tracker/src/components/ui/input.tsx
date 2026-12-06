import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/shared/utils"

// Styled by the Quicknode sample app kit (qn-input). Same API as before: variant shows
// validation (success / error borders from the kit tokens), size picks the control height.
const inputVariants = cva(
  "qn-input",
  {
    variants: {
      variant: {
        default: "",
        success: "!border-success",
        error: "!border-destructive",
      },
      size: {
        default: "",
        sm: "qn-input--sm",
        lg: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  }
)

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, size, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(inputVariants({ variant, size, className }))}
        ref={ref}
        aria-invalid={variant === "error" ? true : props["aria-invalid"]}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input, inputVariants }
