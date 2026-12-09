import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-spinner-arc{0%{stroke-dasharray:6 51}50%{stroke-dasharray:30 27}100%{stroke-dasharray:6 51}}`

export interface SpinnerProps extends React.ComponentProps<"svg"> {
  /** Testo letto dagli screen reader. */
  label?: string
}

/**
 * Anello di caricamento: una traccia tenue e un arco che ruota e "respira" (si allunga e si accorcia).
 * Prende colore e dimensione dal contesto (currentColor, size-4 di default).
 */
export function Spinner({ className, label = "Caricamento in corso", ...props }: SpinnerProps) {
  return (
    <>
      <style href="prompto-spinner" precedence="prompto">{CSS}</style>
      <svg
        data-slot="spinner"
        role="status"
        aria-label={label}
        aria-live="polite"
        viewBox="0 0 24 24"
        fill="none"
        className={cn(
          "size-4 shrink-0 animate-spin [animation-duration:0.9s] motion-reduce:[animation-duration:1.8s]",
          className
        )}
        {...props}
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.18" />
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="18 39"
          className="motion-safe:animate-[prompto-spinner-arc_1.6s_ease-in-out_infinite]"
        />
      </svg>
    </>
  )
}
