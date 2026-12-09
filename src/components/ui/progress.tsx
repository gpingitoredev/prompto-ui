import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-progress-indeterminate{0%{transform:translateX(-100%) scaleX(.4)}50%{transform:translateX(60%) scaleX(.6)}100%{transform:translateX(250%) scaleX(.4)}}
@keyframes prompto-progress-sheen{0%{transform:translateX(-100%)}60%,100%{transform:translateX(250%)}}`

const variants = {
  brand: "bg-brand [--progress-glow:var(--brand)]",
  success: "bg-success [--progress-glow:var(--success)]",
  warning: "bg-warning [--progress-glow:var(--warning)]",
  destructive: "bg-destructive [--progress-glow:var(--destructive)]",
} as const

export interface ProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Valore corrente. Se `null` o `undefined` la barra è indeterminata (animata). */
  value?: number | null
  max?: number
  /** Colore dell'indicatore e del suo bagliore (default "brand"). */
  variant?: keyof typeof variants
  /** Classi per l'indicatore (es. "bg-success"). */
  indicatorClassName?: string
  /** Testo letto dagli screen reader per lo stato del valore. */
  getValueLabel?: (value: number, max: number) => string
}

export function Progress({
  className,
  value,
  max = 100,
  variant = "brand",
  indicatorClassName,
  getValueLabel = (v, m) => `${new Intl.NumberFormat("it-IT", { style: "percent", maximumFractionDigits: 0 }).format(v / m)}`,
  ...props
}: ProgressProps) {
  const indeterminate = value == null || Number.isNaN(value)
  const safeMax = max > 0 ? max : 100
  const current = indeterminate ? 0 : Math.min(Math.max(value, 0), safeMax)
  const pct = (current / safeMax) * 100
  const state = indeterminate ? "indeterminate" : current >= safeMax ? "complete" : "loading"

  return (
    <div
      data-slot="progress"
      data-state={state}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : current}
      aria-valuetext={indeterminate ? "Caricamento in corso" : getValueLabel(current, safeMax)}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/40",
        className
      )}
      {...props}
    >
      <style href="prompto-progress" precedence="prompto">{CSS}</style>
      <div
        data-slot="progress-indicator"
        className={cn(
          "relative h-full w-full overflow-hidden rounded-full bg-[linear-gradient(to_bottom,rgb(255_255_255/0.25),transparent)] shadow-[0_0_10px_-1px_var(--progress-glow)]",
          variants[variant],
          indeterminate
            ? "origin-left animate-[prompto-progress-indeterminate_1.6s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:animate-pulse"
            : "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          indicatorClassName
        )}
        style={indeterminate ? undefined : { transform: `translateX(-${100 - pct}%)` }}
      >
        {/* Riflesso che scorre lungo la barra mentre sta avanzando */}
        {state === "loading" && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.45),transparent)] motion-safe:animate-[prompto-progress-sheen_2.2s_ease-in-out_infinite] motion-reduce:hidden"
          />
        )}
      </div>
    </div>
  )
}
