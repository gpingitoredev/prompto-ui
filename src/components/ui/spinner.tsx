import * as React from "react"
import { LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SpinnerProps extends React.ComponentProps<"svg"> {
  /** Testo letto dagli screen reader. */
  label?: string
}

export function Spinner({ className, label = "Caricamento in corso", ...props }: SpinnerProps) {
  return (
    <LoaderCircle
      data-slot="spinner"
      role="status"
      aria-label={label}
      aria-live="polite"
      className={cn("size-4 shrink-0 animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]", className)}
      {...props}
    />
  )
}
