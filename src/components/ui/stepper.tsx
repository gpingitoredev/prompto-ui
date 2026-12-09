import * as React from "react"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type StepStatus = "complete" | "active" | "upcoming" | "error"

export interface StepperStep {
  title: React.ReactNode
  description?: React.ReactNode
  /** Forza lo stato del passo (es. "error"). Altrimenti è calcolato da `current`. */
  status?: StepStatus
  /** Icona opzionale al posto del numero (per i passi non completati). */
  icon?: React.ReactNode
  /** Contenuto mostrato sotto al passo attivo (solo orientamento verticale). */
  content?: React.ReactNode
}

export interface StepperProps extends Omit<React.ComponentProps<"ol">, "onChange"> {
  steps: StepperStep[]
  /** Indice (0-based) del passo attivo. Con `current === steps.length` tutti i passi risultano completati. */
  current: number
  orientation?: "horizontal" | "vertical"
  /** Se presente, i passi completati diventano cliccabili per tornare indietro. */
  onStepClick?: (index: number) => void
  size?: "sm" | "default"
}

function getStatus(step: StepperStep, index: number, current: number): StepStatus {
  if (step.status) return step.status
  if (index < current) return "complete"
  if (index === current) return "active"
  return "upcoming"
}

const statusLabel: Record<StepStatus, string> = {
  complete: "completato",
  active: "in corso",
  upcoming: "da completare",
  error: "con errori",
}

export function Stepper({ steps, current, orientation = "horizontal", onStepClick, size = "default", className, ...props }: StepperProps) {
  const vertical = orientation === "vertical"
  const indicatorSize = size === "sm" ? "size-7 text-xs" : "size-8 text-sm"

  return (
    <ol
      data-slot="stepper"
      data-orientation={orientation}
      aria-label="Avanzamento"
      className={cn("flex w-full", vertical ? "flex-col" : "items-start", className)}
      {...props}
    >
      {steps.map((step, i) => {
        const status = getStatus(step, i, current)
        const last = i === steps.length - 1
        const lineFilled = status === "complete"
        const clickable = !!onStepClick && status === "complete"

        const indicator = (
          <span
            aria-hidden
            data-status={status}
            className={cn(
              "relative z-10 flex shrink-0 items-center justify-center rounded-full border font-semibold tabular-nums transition-[background-color,border-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
              indicatorSize,
              status === "upcoming" && "border-transparent bg-muted/55 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]",
              status === "active" && "border-brand bg-background text-brand shadow-[0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-brand/10",
              status === "complete" && "border-brand bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_8px_-2px_var(--brand)]",
              status === "error" && "border-destructive bg-destructive/10 text-destructive shadow-[0_0_0_4px_color-mix(in_oklch,var(--destructive)_12%,transparent)]"
            )}
          >
            {status === "complete" ? (
              <Check className="size-4 motion-safe:animate-in" strokeWidth={2.5} />
            ) : status === "error" ? (
              <X className="size-4" strokeWidth={2.5} />
            ) : (
              (step.icon ?? i + 1)
            )}
          </span>
        )

        const text = (
          <span className={cn("grid gap-0.5", vertical ? "pt-1" : "mt-3 px-2 text-center")}>
            <span
              className={cn(
                "text-sm font-semibold leading-tight tracking-[-0.01em] transition-colors duration-150",
                status === "upcoming" && "text-muted-foreground",
                status === "error" && "text-destructive"
              )}
            >
              {step.title}
            </span>
            {step.description && <span className="text-xs leading-snug text-muted-foreground">{step.description}</span>}
            <span className="sr-only">, {statusLabel[status]}</span>
          </span>
        )

        const head = clickable ? (
          <button
            type="button"
            onClick={() => onStepClick?.(i)}
            className={cn(
              "group/step flex cursor-pointer rounded-xl outline-none transition-transform duration-150 motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25",
              vertical ? "items-start gap-3 text-left" : "flex-col items-center"
            )}
          >
            {indicator}
            {text}
          </button>
        ) : (
          <div className={cn("flex", vertical ? "items-start gap-3" : "flex-col items-center")}>
            {indicator}
            {text}
          </div>
        )

        return (
          <li
            key={i}
            data-status={status}
            aria-current={status === "active" ? "step" : undefined}
            className={cn("relative flex", vertical ? "flex-col pb-8 last:pb-0" : "flex-1 flex-col items-center")}
          >
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute overflow-hidden rounded-full bg-border",
                  vertical
                    ? cn("w-0.5", size === "sm" ? "top-9 bottom-2 left-[13px]" : "top-10 bottom-2 left-[15px]")
                    : cn("h-0.5", size === "sm" ? "top-[13px] right-[calc(-50%+22px)] left-[calc(50%+22px)]" : "top-[15px] right-[calc(-50%+24px)] left-[calc(50%+24px)]")
                )}
              >
                <span
                  className={cn(
                    "absolute inset-0 rounded-full bg-brand transition-transform duration-500 ease-out motion-reduce:transition-none",
                    vertical ? "origin-top" : "origin-left",
                    lineFilled ? "scale-100" : vertical ? "scale-y-0" : "scale-x-0"
                  )}
                />
              </span>
            )}
            {head}
            {vertical && step.content && status === "active" && (
              <div className={cn("mt-3 motion-safe:animate-in", size === "sm" ? "pl-10" : "pl-11")}>{step.content}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
