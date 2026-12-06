import * as React from "react"

import { cn } from "@/lib/utils"

// Styled by the Quicknode sample app kit (qn-input).

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn("qn-input qn-input--sm", className)}
      {...props}
    />
  )
}

export { Input }
