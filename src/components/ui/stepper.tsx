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
      <style href="prompto-stepper" precedence="prompto">{`@keyframes prompto-stepper-pop{from{opacity:0;transform:scale(.4) rotate(-12deg)}to{opacity:1;transform:none}}@keyframes prompto-stepper-halo{0%{box-shadow:0 0 0 0 color-mix(in oklch,var(--brand) 35%,transparent)}70%,100%{box-shadow:0 0 0 10px transparent}}`}</style>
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
              "relative z-10 flex shrink-0 items-center justify-center rounded-full font-display font-semibold tabular-nums transition-[background-color,color,box-shadow,transform] duration-200 ease-out motion-reduce:transition-none",
              indicatorSize,
              status === "upcoming" &&
                "bg-muted/60 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]",
              status === "active" &&
                "bg-background text-brand shadow-[inset_0_0_0_1.5px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent),0_4px_14px_-4px_color-mix(in_oklch,var(--brand)_55%,transparent)] dark:bg-brand/10 dark:shadow-[inset_0_0_0_1.5px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
              status === "complete" &&
                "bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.18),transparent_70%)] text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.12),0_4px_12px_-4px_var(--brand)]",
              status === "error" &&
                "bg-destructive/10 text-destructive shadow-[inset_0_0_0_1.5px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_12%,transparent)]",
              clickable && "group-hover/step:shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent),0_4px_12px_-4px_var(--brand)]"
            )}
          >
            {status === "active" && (
              <span className="pointer-events-none absolute inset-0 rounded-full motion-safe:animate-[prompto-stepper-halo_2.4s_ease-out_infinite]" />
            )}
            {status === "complete" ? (
              <Check className="size-4 motion-safe:animate-[prompto-stepper-pop_320ms_cubic-bezier(0.3,1.5,0.6,1)]" strokeWidth={2.75} />
            ) : status === "error" ? (
              <X className="size-4" strokeWidth={2.75} />
            ) : (
              <span className="[&_svg]:size-4">{step.icon ?? i + 1}</span>
            )}
          </span>
        )

        const text = (
          <span className={cn("grid gap-0.5", vertical ? "pt-1" : "mt-3 px-2 text-center")}>
            <span
              className={cn(
                "text-sm font-semibold leading-tight tracking-[-0.01em] transition-colors duration-150",
                status === "upcoming" && "text-muted-foreground",
                status === "active" && "text-foreground",
                status === "error" && "text-destructive",
                clickable && "group-hover/step:text-brand"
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
                  "absolute overflow-hidden rounded-full bg-border/80",
                  vertical
                    ? cn("w-0.5", size === "sm" ? "top-9 bottom-2 left-[13px]" : "top-10 bottom-2 left-[15px]")
                    : cn("h-0.5", size === "sm" ? "top-[13px] right-[calc(-50%+22px)] left-[calc(50%+22px)]" : "top-[15px] right-[calc(-50%+24px)] left-[calc(50%+24px)]")
                )}
              >
                <span
                  className={cn(
                    "absolute inset-0 rounded-full bg-brand shadow-[0_0_8px_var(--brand)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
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
