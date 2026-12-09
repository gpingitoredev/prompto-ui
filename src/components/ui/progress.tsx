import * as React from "react"
import { cn } from "@/lib/utils"

const keyframes = `@keyframes kopia-progress-indeterminate{0%{transform:translateX(-100%) scaleX(.4)}50%{transform:translateX(60%) scaleX(.6)}100%{transform:translateX(250%) scaleX(.4)}}`

export interface ProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Valore corrente. Se `null` o `undefined` la barra è indeterminata (animata). */
  value?: number | null
  max?: number
  /** Classi per l'indicatore (es. "bg-success"). */
  indicatorClassName?: string
  /** Testo letto dagli screen reader per lo stato del valore. */
  getValueLabel?: (value: number, max: number) => string
}

export function Progress({
  className,
  value,
  max = 100,
  indicatorClassName,
  getValueLabel = (v, m) => `${new Intl.NumberFormat("it-IT", { style: "percent", maximumFractionDigits: 0 }).format(v / m)}`,
  ...props
}: ProgressProps) {
  const indeterminate = value == null || Number.isNaN(value)
  const safeMax = max > 0 ? max : 100
  const current = indeterminate ? 0 : Math.min(Math.max(value, 0), safeMax)
  const pct = (current / safeMax) * 100

  return (
    <div
      data-slot="progress"
      data-state={indeterminate ? "indeterminate" : current >= safeMax ? "complete" : "loading"}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : current}
      aria-valuetext={indeterminate ? "Caricamento in corso" : getValueLabel(current, safeMax)}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/40", className)}
      {...props}
    >
      {indeterminate && (
        <style href="kopia-progress" precedence="default">
          {keyframes}
        </style>
      )}
      <div
        data-slot="progress-indicator"
        className={cn(
          "h-full rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.22),transparent)] shadow-[0_0_8px_-1px_var(--brand)]",
          indeterminate
            ? "w-full origin-left animate-[kopia-progress-indeterminate_1.6s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:animate-pulse"
            : "w-full transition-transform duration-500 ease-out motion-reduce:transition-none",
          indicatorClassName
        )}
        style={indeterminate ? undefined : { transform: `translateX(-${100 - pct}%)` }}
      />
    </div>
  )
}
