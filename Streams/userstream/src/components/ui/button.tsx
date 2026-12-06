import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Styled by the Quicknode sample app kit (qn-btn). Same API as shadcn/ui's Button.
const buttonVariants = cva("qn-btn", {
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
      "icon-sm": "qn-btn--size-icon",
      "icon-lg": "qn-btn--size-icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
