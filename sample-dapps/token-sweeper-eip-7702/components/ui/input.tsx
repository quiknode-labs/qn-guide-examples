import * as React from "react"

import { cn } from "@/lib/utils"

// Styled by the Quicknode sample app kit (qn-input).

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn("qn-input qn-input--sm", className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
