import * as React from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

const sizes = {
  sm: "size-4",
  default: "size-5",
  lg: "size-7",
} as const

export interface RatingProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  /** Consente le mezze stelle (passo 0,5). */
  allowHalf?: boolean
  readOnly?: boolean
  disabled?: boolean
  size?: keyof typeof sizes
  /** Icona alternativa (default: Star di lucide). */
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>
  /** Etichette testuali per i valori interi (es. ["Pessimo", …, "Ottimo"]). */
  labels?: string[]
}

const fmt = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 })

export function Rating({
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  max = 5,
  allowHalf = false,
  readOnly = false,
  disabled = false,
  size = "default",
  icon: Icon = Star,
  labels,
  className,
  "aria-label": ariaLabel = "Valutazione",
  ...props
}: RatingProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const [hover, setHover] = React.useState<number | null>(null)
  // Incrementato a ogni voto: fa "rimbalzare" la stella appena scelta
  const [pop, setPop] = React.useState(0)
  const interactive = !readOnly && !disabled
  const step = allowHalf ? 0.5 : 1
  const shown = interactive && hover != null ? hover : value

  const commit = (v: number) => {
    const next = Math.min(Math.max(Math.round(v / step) * step, 0), max)
    if (valueProp === undefined) setInternal(next)
    if (next > 0) setPop((p) => p + 1)
    onValueChange?.(next)
  }

  const valueFromPointer = (e: React.MouseEvent<HTMLElement>, index: number) => {
    if (!allowHalf) return index + 1
    const r = e.currentTarget.getBoundingClientRect()
    return e.clientX - r.left < r.width / 2 ? index + 0.5 : index + 1
  }

  const valueText = `${fmt.format(value)} su ${max} stelle${labels?.[Math.ceil(value) - 1] ? `, ${labels[Math.ceil(value) - 1]}` : ""}`

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!interactive) return
    let next: number | null = null
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + step
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - step
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = max
    else if (/^[0-9]$/.test(e.key) && Number(e.key) <= max) next = Number(e.key)
    if (next != null) {
      e.preventDefault()
      commit(next)
    }
  }

  return (
    <div
      data-slot="rating"
      role={interactive ? "slider" : "img"}
      aria-label={interactive ? ariaLabel : `${ariaLabel}: ${valueText}`}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? max : undefined}
      aria-valuenow={interactive ? value : undefined}
      aria-valuetext={interactive ? valueText : undefined}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={onKeyDown}
      onPointerLeave={() => setHover(null)}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg outline-none transition-shadow duration-150 focus-visible:ring-4 focus-visible:ring-brand/25",
        disabled && "pointer-events-none opacity-50",
        className
      )}
      {...props}
    >
      <style href="prompto-rating" precedence="prompto">{`@keyframes prompto-rating-pop{0%{transform:scale(1)}40%{transform:scale(1.3) rotate(-8deg)}100%{transform:scale(1)}}`}</style>
      {Array.from({ length: max }, (_, i) => {
        const fill = Math.min(Math.max(shown - i, 0), 1) // 0, 0.5 o 1
        const active = interactive && hover != null && i < Math.ceil(hover)
        const previewing = interactive && hover != null
        const popping = pop > 0 && i === Math.ceil(value) - 1
        return (
          <span
            key={popping ? `${i}-${pop}` : i}
            aria-hidden
            onPointerMove={interactive ? (e) => setHover(valueFromPointer(e, i)) : undefined}
            onClick={
              interactive
                ? (e) => {
                    const v = valueFromPointer(e, i)
                    // Un clic sul valore corrente azzera la valutazione
                    commit(v === value ? 0 : v)
                  }
                : undefined
            }
            className={cn(
              "relative inline-flex shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.3,1.4,0.6,1)] motion-reduce:transition-none",
              interactive && "cursor-pointer motion-safe:hover:scale-115 motion-safe:active:scale-[0.97]",
              active && "motion-safe:scale-105",
              popping && "motion-safe:animate-[prompto-rating-pop_380ms_cubic-bezier(0.3,1.4,0.6,1)]"
            )}
          >
            <Icon className={cn(sizes[size], "fill-muted text-muted-foreground/25 dark:fill-input/60 dark:text-transparent")} strokeWidth={1.5} />
            <span
              className="absolute inset-0 overflow-hidden transition-[width] duration-150 ease-out"
              style={{ width: `${fill * 100}%` }}
            >
              <Icon
                className={cn(
                  sizes[size],
                  "fill-brand text-brand drop-shadow-[0_2px_6px_color-mix(in_oklch,var(--brand)_35%,transparent)] transition-opacity duration-150",
                  previewing && "opacity-75"
                )}
                strokeWidth={1.5}
              />
            </span>
          </span>
        )
      })}
    </div>
  )
}
