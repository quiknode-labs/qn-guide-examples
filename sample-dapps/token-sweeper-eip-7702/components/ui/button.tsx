import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Styled by the Quicknode sample app kit (qn-btn). Same API as shadcn/ui's Button.
const buttonVariants = cva("qn-btn [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
  variants: {
    variant: {
      default: "qn-btn--default",
      destructive: "qn-btn--destructive",
      outline: "qn-btn--outline",
      secondary: "qn-btn--secondary",
      ghost: "qn-btn--ghost",
      link: "qn-btn--link",
    },
    size: {
      default: "qn-btn--size-sm",
      sm: "qn-btn--size-xs",
      lg: "",
      icon: "qn-btn--size-icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
