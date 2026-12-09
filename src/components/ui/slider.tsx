import * as React from "react"
import { cn } from "@/lib/utils"

export interface SliderProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> {
  /** Uno o due valori: con due valori il cursore diventa un intervallo */
  value?: number[]
  defaultValue?: number[]
  onValueChange?: (value: number[]) => void
  /** Chiamato al rilascio del cursore o dopo un'azione da tastiera */
  onValueCommit?: (value: number[]) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  /** Nome del campo: crea un input nascosto per ogni valore */
  name?: string
  /** Etichette accessibili dei cursori, es. ["Prezzo minimo", "Prezzo massimo"] */
  thumbLabels?: string[]
  /** Testo letto dagli screen reader, es. (v) => `${v} €` */
  getValueText?: (value: number) => string
  /** Mostra una piccola etichetta col valore sopra il cursore (hover, focus e trascinamento) */
  tooltip?: boolean
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  name,
  thumbLabels,
  getValueText,
  tooltip = false,
  className,
  ...props
}: SliderProps) {
  const [internal, setInternal] = React.useState<number[]>(defaultValue ?? [min])
  const values = value ?? internal
  const trackRef = React.useRef<HTMLDivElement>(null)
  const thumbRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const active = React.useRef<number | null>(null)
  const [dragging, setDragging] = React.useState<number | null>(null)
  const latest = React.useRef(values)
  latest.current = values

  const decimals = (step.toString().split(".")[1] ?? "").length
  const snap = (v: number) => Number((Math.round((v - min) / step) * step + min).toFixed(decimals))

  const update = (index: number, raw: number, commit = false) => {
    const prev = latest.current
    const lo = index > 0 ? prev[index - 1] : min
    const hi = index < prev.length - 1 ? prev[index + 1] : max
    const v = clamp(snap(raw), lo, hi)
    if (v === prev[index]) {
      if (commit) onValueCommit?.(prev)
      return
    }
    const next = prev.map((x, i) => (i === index ? v : x))
    latest.current = next
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
    if (commit) onValueCommit?.(next)
  }

  const valueFromPointer = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect()
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
    return min + ratio * (max - min)
  }

  const pct = (v: number) => ((clamp(v, min, max) - min) / (max - min)) * 100
  const start = values.length > 1 ? pct(Math.min(...values)) : 0
  const end = pct(Math.max(...values))

  return (
    <div
      data-slot="slider"
      data-disabled={disabled ? "" : undefined}
      aria-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return
        e.preventDefault()
        const v = valueFromPointer(e.clientX)
        // Sceglie il cursore più vicino al punto cliccato
        let index = 0
        let best = Infinity
        latest.current.forEach((x, i) => {
          const d = Math.abs(x - v)
          if (d < best || (d === best && v > x)) {
            best = d
            index = i
          }
        })
        active.current = index
        setDragging(index)
        e.currentTarget.setPointerCapture(e.pointerId)
        thumbRefs.current[index]?.focus()
        update(index, v)
      }}
      onPointerMove={(e) => {
        if (active.current === null) return
        update(active.current, valueFromPointer(e.clientX))
      }}
      onPointerCancel={() => {
        active.current = null
        setDragging(null)
      }}
      onPointerUp={(e) => {
        if (active.current === null) return
        e.currentTarget.releasePointerCapture(e.pointerId)
        active.current = null
        setDragging(null)
        onValueCommit?.(latest.current)
      }}
      className={cn(
        "group/slider relative flex w-full touch-none select-none items-center py-2 data-[disabled]:opacity-50",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        className
      )}
      {...props}
    >
      <div
        ref={trackRef}
        data-slot="slider-track"
        className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.08)] transition-[height] duration-150 ease-out group-hover/slider:h-2 group-data-[disabled]/slider:h-1.5 dark:bg-input/50"
      >
        <div
          data-slot="slider-range"
          className="absolute h-full rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.22),transparent)] shadow-[inset_0_-1px_0_rgb(0_0_0/0.08)]"
          style={{ left: `${start}%`, right: `${100 - end}%` }}
        />
      </div>
      {values.map((v, i) => (
        <span
          key={i}
          ref={(el) => {
            thumbRefs.current[i] = el
          }}
          role="slider"
          data-slot="slider-thumb"
          tabIndex={disabled ? -1 : 0}
          aria-valuemin={i > 0 ? values[i - 1] : min}
          aria-valuemax={i < values.length - 1 ? values[i + 1] : max}
          aria-valuenow={v}
          aria-valuetext={getValueText?.(v)}
          aria-label={thumbLabels?.[i] ?? (values.length > 1 ? (i === 0 ? "Valore minimo" : "Valore massimo") : undefined)}
          aria-orientation="horizontal"
          aria-disabled={disabled || undefined}
          onKeyDown={(e) => {
            if (disabled) return
            const big = Math.max(step, ((max - min) / 10 / step | 0) * step)
            const map: Record<string, number> = {
              ArrowRight: v + step,
              ArrowUp: v + step,
              ArrowLeft: v - step,
              ArrowDown: v - step,
              PageUp: v + big,
              PageDown: v - big,
              Home: min,
              End: max,
            }
            if (!(e.key in map)) return
            e.preventDefault()
            const delta = e.shiftKey && e.key.startsWith("Arrow") ? (map[e.key] - v) * 10 : map[e.key] - v
            update(i, v + delta, true)
          }}
          data-active={dragging === i ? "" : undefined}
          style={{ left: `${pct(v)}%` }}
          className={cn(
            "group/thumb absolute top-1/2 block size-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white outline-none",
            "bg-[linear-gradient(to_bottom,#fff,rgb(0_0_0/0.04))] shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,transparent),0_1px_3px_rgb(0_0_0/0.2),0_4px_10px_-4px_var(--brand)]",
            // Puntino di luce al centro: si accende al passaggio e durante il trascinamento
            "after:absolute after:inset-[6px] after:rounded-full after:bg-brand after:opacity-0 after:transition-[opacity,transform] after:duration-150 hover:after:opacity-100 focus-visible:after:opacity-100 data-[active]:after:opacity-100",
            "transition-[box-shadow,transform] duration-150 ease-out motion-safe:data-[active]:scale-110",
            "ring-brand/20 hover:ring-4 focus-visible:ring-4 focus-visible:ring-brand/25 data-[active]:ring-[6px] data-[active]:ring-brand/20",
            disabled && "pointer-events-none"
          )}
        >
          {tooltip && (
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute bottom-full left-1/2 mb-2.5 -translate-x-1/2 whitespace-nowrap rounded-[7px] bg-primary px-2 py-1 text-[11px] font-semibold leading-none text-primary-foreground tabular-nums",
                "shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_4px_12px_-4px_rgb(0_0_0/0.3)]",
                "after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-primary",
                "translate-y-1 scale-95 opacity-0 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
                "group-hover/thumb:translate-y-0 group-hover/thumb:scale-100 group-hover/thumb:opacity-100 group-focus-visible/thumb:translate-y-0 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:opacity-100 group-data-[active]/thumb:translate-y-0 group-data-[active]/thumb:scale-100 group-data-[active]/thumb:opacity-100"
              )}
            >
              {getValueText ? getValueText(v) : v}
            </span>
          )}
        </span>
      ))}
      {name && values.map((v, i) => <input key={i} type="hidden" name={values.length > 1 ? `${name}[]` : name} value={v} />)}
    </div>
  )
}
