import * as React from "react"

import { cn } from "@/lib/utils"

// Styled by the Quicknode sample app kit (qn-input qn-textarea).

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("qn-input qn-input--sm qn-textarea", className)}
      {...props}
    />
  )
}

export { Textarea }
