import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/utils"

// Styled by the Quicknode sample app kit (qn-badge: mono 11, uppercase, 4px radius).
// success and warning are kit tones added for the status badges this app shows.
const badgeVariants = cva("qn-badge", {
  variants: {
    variant: {
      default: "qn-badge--solid",
      secondary: "",
      destructive: "qn-badge--destructive",
      outline: "qn-badge--outline",
      success: "qn-badge--success",
      warning: "qn-badge--warning",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
