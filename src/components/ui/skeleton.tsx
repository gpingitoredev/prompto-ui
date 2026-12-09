import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-skeleton-sheen{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}`

/**
 * Segnaposto di caricamento: una superficie incassata attraversata da un riflesso di luce lento.
 * Decorativo (aria-hidden): annuncia il caricamento con un contenitore role="status".
 */
export function Skeleton({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "relative isolate overflow-hidden rounded-lg bg-muted shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--border)_60%,transparent)] dark:bg-input/40",
        "after:absolute after:inset-0 after:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.55),transparent)] dark:after:bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.06),transparent)]",
        "after:translate-x-[-100%] motion-safe:after:animate-[prompto-skeleton-sheen_1.8s_ease-in-out_infinite] motion-reduce:after:hidden",
        className
      )}
      {...props}
    >
      <style href="prompto-skeleton" precedence="prompto">{CSS}</style>
      {children}
    </div>
  )
}
