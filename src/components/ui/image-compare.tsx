import * as React from "react"
import { cn } from "@/lib/utils"

export interface ImageCompareLabels {
  before: string
  after: string
  /** Nome accessibile del cursore */
  slider: string
  /** Testo letto dagli screen reader per la posizione */
  valueText: (percent: number) => string
}

export const imageCompareLabelsIt: ImageCompareLabels = {
  before: "Prima",
  after: "Dopo",
  slider: "Confronto prima e dopo",
  valueText: (p) => `${p}% dell'immagine "prima" visibile`,
}

type Side = string | React.ReactNode

export interface ImageCompareProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Immagine "prima": URL oppure un nodo qualsiasi (img, video, canvas…) */
  before: Side
  /** Immagine "dopo": URL oppure un nodo qualsiasi */
  after: Side
  beforeAlt?: string
  afterAlt?: string
  /** Posizione del divisore in percentuale (controllato) */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Chiamato al rilascio del divisore o dopo un'azione da tastiera */
  onValueCommit?: (value: number) => void
  orientation?: "horizontal" | "vertical"
  /** drag: si trascina il divisore · hover: il divisore segue il puntatore */
  interaction?: "drag" | "hover"
  /** Mostra le etichette "Prima" / "Dopo" */
  showLabels?: boolean
  /** Passo da tastiera (Maiusc moltiplica per 10) */
  step?: number
  disabled?: boolean
  labels?: Partial<ImageCompareLabels>
}

const clamp = (v: number) => Math.min(100, Math.max(0, v))

function renderSide(side: Side, alt: string) {
  if (typeof side === "string")
    return <img src={side} alt={alt} draggable={false} className="pointer-events-none size-full object-cover select-none" />
  return side
}

export function ImageCompare({
  before,
  after,
  beforeAlt,
  afterAlt,
  value,
  defaultValue = 50,
  onValueChange,
  onValueCommit,
  orientation = "horizontal",
  interaction = "drag",
  showLabels = true,
  step = 1,
  disabled = false,
  labels,
  className,
  style,
  ...props
}: ImageCompareProps) {
  const l = { ...imageCompareLabelsIt, ...labels }
  const [internal, setInternal] = React.useState(clamp(defaultValue))
  const pos = clamp(value ?? internal)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const handleRef = React.useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const [animate, setAnimate] = React.useState(false)
  const latest = React.useRef(pos)
  latest.current = pos
  const vertical = orientation === "vertical"

  const set = (v: number, commit = false) => {
    const next = Math.round(clamp(v) * 10) / 10
    if (next !== latest.current) {
      latest.current = next
      if (value === undefined) setInternal(next)
      onValueChange?.(next)
    }
    if (commit) onValueCommit?.(next)
  }

  const fromPointer = (e: { clientX: number; clientY: number }) => {
    const r = rootRef.current!.getBoundingClientRect()
    return vertical ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    const big = e.shiftKey ? step * 10 : step
    const map: Record<string, number> = vertical
      ? { ArrowUp: -big, ArrowDown: big, PageUp: -10, PageDown: 10 }
      : { ArrowLeft: -big, ArrowRight: big, ArrowUp: big, ArrowDown: -big, PageUp: 10, PageDown: -10 }
    let next: number | null = null
    if (e.key in map) next = latest.current + map[e.key]
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = 100
    else if (e.key === "Enter" || e.key === " ") next = 50
    if (next === null) return
    e.preventDefault()
    setAnimate(e.key === "Home" || e.key === "End" || e.key === "Enter" || e.key === " ")
    set(next, true)
  }

  const clipBefore = vertical ? `inset(0 0 ${100 - pos}% 0)` : `inset(0 ${100 - pos}% 0 0)`
  const near = (edge: "start" | "end") => (edge === "start" ? pos < 14 : pos > 86)

  const labelBase =
    "pointer-events-none absolute z-10 inline-flex h-6 items-center rounded-full bg-black/45 px-2.5 text-[11px] font-semibold tracking-wide text-white uppercase ring-1 ring-white/15 backdrop-blur-md transition-opacity duration-200 ease-out"

  return (
    <div
      ref={rootRef}
      data-slot="image-compare"
      data-orientation={orientation}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled || interaction === "hover" || e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        const onHandle = handleRef.current?.contains(e.target as Node)
        setAnimate(!onHandle)
        setDragging(true)
        handleRef.current?.focus({ preventScroll: true })
        if (!onHandle) set(fromPointer(e))
      }}
      onPointerMove={(e) => {
        if (disabled) return
        if (interaction === "hover" && e.pointerType === "mouse") {
          setAnimate(false)
          set(fromPointer(e))
        } else if (dragging) {
          setAnimate(false)
          set(fromPointer(e))
        }
      }}
      onPointerUp={(e) => {
        if (!dragging) return
        e.currentTarget.releasePointerCapture(e.pointerId)
        setDragging(false)
        onValueCommit?.(latest.current)
      }}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => interaction === "hover" && onValueCommit?.(latest.current)}
      className={cn(
        "group/compare relative isolate aspect-[16/10] w-full touch-none overflow-hidden rounded-2xl bg-muted select-none",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "[&_img]:size-full [&_img]:object-cover",
        disabled ? "cursor-not-allowed opacity-60" : interaction === "hover" ? (vertical ? "cursor-row-resize" : "cursor-col-resize") : "cursor-pointer data-[dragging]:cursor-grabbing",
        className
      )}
      style={{ "--pos": `${pos}%`, ...style } as React.CSSProperties}
      {...props}
    >
      {/* Dopo: sotto, sempre intero */}
      <div data-slot="image-compare-after" className="absolute inset-0">
        {renderSide(after, afterAlt ?? l.after)}
      </div>
      {/* Prima: sopra, ritagliato fino al divisore */}
      <div
        data-slot="image-compare-before"
        className={cn("absolute inset-0 z-[1]", animate && "motion-safe:transition-[clip-path] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)]")}
        style={{ clipPath: clipBefore }}
      >
        {renderSide(before, beforeAlt ?? l.before)}
      </div>

      {showLabels && (
        <>
          <span aria-hidden="true" className={cn(labelBase, "top-3 left-3", near("start") && "opacity-0")}>
            {l.before}
          </span>
          <span aria-hidden="true" className={cn(labelBase, vertical ? "bottom-3 left-3" : "top-3 right-3", near("end") && "opacity-0")}>
            {l.after}
          </span>
        </>
      )}

      {/* Divisore + maniglia */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-[2] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_0_12px_rgb(0_0_0/0.35)]",
          vertical ? "inset-x-0 h-0.5 -translate-y-1/2" : "inset-y-0 w-0.5 -translate-x-1/2",
          animate && "motion-safe:transition-[left,top] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        )}
        style={vertical ? { top: `${pos}%` } : { left: `${pos}%` }}
      />
      <div
        ref={handleRef}
        role="slider"
        data-slot="image-compare-handle"
        tabIndex={disabled ? -1 : 0}
        aria-label={l.slider}
        aria-orientation={orientation}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={l.valueText(Math.round(pos))}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        onDoubleClick={() => {
          setAnimate(true)
          set(50, true)
        }}
        className={cn(
          "absolute z-[3] flex size-10 -translate-1/2 items-center justify-center rounded-full outline-none",
          "bg-white/90 text-neutral-800 backdrop-blur-md",
          "shadow-[inset_0_1px_0_rgb(255_255_255),0_0_0_1px_rgb(0_0_0/0.06),0_2px_4px_rgb(0_0_0/0.12),0_8px_24px_-6px_rgb(0_0_0/0.45)]",
          "transition-[transform,box-shadow,background-color] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          "group-hover/compare:scale-105 group-data-[dragging]/compare:scale-110 group-data-[dragging]/compare:bg-white motion-reduce:!scale-100",
          "focus-visible:shadow-[inset_0_1px_0_rgb(255_255_255),0_0_0_3px_var(--brand),0_0_0_7px_color-mix(in_oklch,var(--brand)_35%,transparent),0_8px_24px_-6px_rgb(0_0_0/0.45)]",
          interaction === "drag" && !disabled && "cursor-grab group-data-[dragging]/compare:cursor-grabbing",
          animate && "motion-safe:transition-[left,top,transform,box-shadow] motion-safe:duration-300"
        )}
        style={vertical ? { top: `${pos}%`, left: "50%" } : { left: `${pos}%`, top: "50%" }}
      >
        <svg viewBox="0 0 24 24" className={cn("size-[18px]", vertical && "rotate-90")} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 7-5 5 5 5" />
          <path d="m15 7 5 5-5 5" />
        </svg>
      </div>
    </div>
  )
}
