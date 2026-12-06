import * as React from "react"

import { cn } from "@/lib/utils"

// Styled by the Quicknode sample app kit (qn-input).

// A type alias, not an empty interface: the app's ESLint config rejects empty interfaces
// (@typescript-eslint/no-empty-object-type).
export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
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
