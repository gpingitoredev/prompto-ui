import * as React from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"

/* ───────────────────────── Utilità interne ───────────────────────── */

type AnyProps = Record<string, unknown>

function composeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<T | null>).current = node
    }
  }
}

function Slot({ children, ...props }: AnyProps & { children?: React.ReactNode }) {
  if (!React.isValidElement(children)) return null
  const child = children as React.ReactElement<AnyProps>
  const merged: AnyProps = { ...props, ...child.props }
  for (const key of Object.keys(props)) {
    const ours = props[key]
    const theirs = child.props[key]
    if (/^on[A-Z]/.test(key) && typeof ours === "function" && typeof theirs === "function") {
      merged[key] = (...args: unknown[]) => {
        theirs(...args)
        ours(...args)
      }
    }
  }
  merged.className = cn(props.className as string, child.props.className as string)
  merged.ref = composeRefs(props.ref as React.Ref<unknown>, child.props.ref as React.Ref<unknown>)
  return React.cloneElement(child, merged)
}

function usePresence(open: boolean, ms: number) {
  const [mounted, setMounted] = React.useState(open)
  const [visible, setVisible] = React.useState(false)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (open) {
      let raf2 = 0
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
        setVisible(false)
      }
    }
    if (!mounted) return
    const t = window.setTimeout(() => setMounted(false), ms)
    return () => window.clearTimeout(t)
  }, [open, mounted, ms])
  return { mounted: mounted || open, state: open && visible ? ("open" as const) : ("closed" as const) }
}

export type FloatingSide = "top" | "right" | "bottom" | "left"
export type FloatingAlign = "start" | "center" | "end"

type FloatingOptions = {
  side: FloatingSide
  align: FloatingAlign
  sideOffset: number
  alignOffset: number
  collisionPadding: number
  arrowPadding?: number
}

type FloatingPosition = { x: number; y: number; side: FloatingSide; arrow: number; available: number; anchorWidth: number }

const OPPOSITE: Record<FloatingSide, FloatingSide> = { top: "bottom", bottom: "top", left: "right", right: "left" }
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))

/**
 * Posiziona un elemento `fixed` rispetto all'ancora: lato + allineamento, ribaltamento sul lato opposto
 * se non c'è spazio, contenimento nel viewport e aggiornamento su scroll/resize.
 */
function useFloating(
  active: boolean,
  anchorRef: React.RefObject<HTMLElement | null>,
  floatingRef: React.RefObject<HTMLElement | null>,
  { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding = 12 }: FloatingOptions
) {
  const [pos, setPos] = React.useState<FloatingPosition | null>(null)

  const update = React.useCallback(() => {
    const anchor = anchorRef.current
    const floating = floatingRef.current
    if (!anchor || !floating) return
    const r = anchor.getBoundingClientRect()
    const w = floating.offsetWidth
    const h = floating.offsetHeight
    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    const pad = collisionPadding
    const space: Record<FloatingSide, number> = {
      top: r.top - pad - sideOffset,
      bottom: vh - r.bottom - pad - sideOffset,
      left: r.left - pad - sideOffset,
      right: vw - r.right - pad - sideOffset,
    }
    const size = (s: FloatingSide) => (s === "top" || s === "bottom" ? h : w)
    let placed = side
    if (space[side] < size(side) && space[OPPOSITE[side]] > space[side]) placed = OPPOSITE[side]
    const vertical = placed === "top" || placed === "bottom"
    let x: number
    let y: number
    if (vertical) {
      y = placed === "bottom" ? r.bottom + sideOffset : r.top - h - sideOffset
      x = align === "start" ? r.left + alignOffset : align === "end" ? r.right - w - alignOffset : r.left + r.width / 2 - w / 2
      x = clamp(x, pad, vw - w - pad)
    } else {
      x = placed === "right" ? r.right + sideOffset : r.left - w - sideOffset
      y = align === "start" ? r.top + alignOffset : align === "end" ? r.bottom - h - alignOffset : r.top + r.height / 2 - h / 2
      y = clamp(y, pad, vh - h - pad)
    }
    const arrow = vertical
      ? clamp(r.left + r.width / 2 - x, arrowPadding, w - arrowPadding)
      : clamp(r.top + r.height / 2 - y, arrowPadding, h - arrowPadding)
    const next = { x: Math.round(x), y: Math.round(y), side: placed, arrow: Math.round(arrow), available: Math.max(0, Math.floor(space[placed])), anchorWidth: r.width }
    setPos((prev) =>
      prev && prev.x === next.x && prev.y === next.y && prev.side === next.side && prev.arrow === next.arrow && prev.available === next.available && prev.anchorWidth === next.anchorWidth
        ? prev
        : next
    )
  }, [anchorRef, floatingRef, side, align, sideOffset, alignOffset, collisionPadding, arrowPadding])

  React.useLayoutEffect(() => {
    if (!active) return
    update()
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    const ro = new ResizeObserver(update)
    if (anchorRef.current) ro.observe(anchorRef.current)
    if (floatingRef.current) ro.observe(floatingRef.current)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
      ro.disconnect()
    }
  }, [active, update, anchorRef, floatingRef])

  const style: React.CSSProperties = pos
    ? ({
        position: "fixed",
        top: pos.y,
        left: pos.x,
        transformOrigin:
          pos.side === "top" || pos.side === "bottom"
            ? `${pos.arrow}px ${pos.side === "bottom" ? "top" : "bottom"}`
            : `${pos.side === "right" ? "left" : "right"} ${pos.arrow}px`,
        "--available-height": `${pos.side === "top" || pos.side === "bottom" ? pos.available : window.innerHeight - 2 * collisionPadding}px`,
        "--anchor-width": `${pos.anchorWidth}px`,
      } as React.CSSProperties)
    : { position: "fixed", top: 0, left: 0, visibility: "hidden" }

  return { style, side: pos?.side ?? side, arrow: pos?.arrow ?? 0 }
}

/* ───────────────────────── Contesto ───────────────────────── */

// Dopo la chiusura di un tooltip, il successivo si apre subito (navigazione fluida fra icone vicine)
let lastClosedAt = 0
const SKIP_DELAY = 300

type TooltipContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  scheduleOpen: () => void
  scheduleClose: (delay?: number) => void
  cancel: () => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null)

function useTooltip() {
  const ctx = React.useContext(TooltipContext)
  if (!ctx) throw new Error("I componenti Tooltip vanno usati dentro <Tooltip>")
  return ctx
}

export interface TooltipProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Ritardo di apertura su hover in ms. Default: 500. */
  delayDuration?: number
  /** Disattiva il tooltip (es. quando l'etichetta è già visibile). */
  disabled?: boolean
  children?: React.ReactNode
}

export function Tooltip({ open: openProp, defaultOpen = false, onOpenChange, delayDuration = 500, disabled, children }: TooltipProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = !disabled && (openProp ?? internal)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const timer = React.useRef(0)
  const id = React.useId()

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!next) lastClosedAt = Date.now()
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const cancel = React.useCallback(() => window.clearTimeout(timer.current), [])
  const scheduleOpen = React.useCallback(() => {
    cancel()
    if (Date.now() - lastClosedAt < SKIP_DELAY) setOpen(true)
    else timer.current = window.setTimeout(() => setOpen(true), delayDuration)
  }, [cancel, setOpen, delayDuration])
  const scheduleClose = React.useCallback(
    (delay = 100) => {
      cancel()
      timer.current = window.setTimeout(() => setOpen(false), delay)
    },
    [cancel, setOpen]
  )

  React.useEffect(() => cancel, [cancel])

  // Escape chiude il tooltip ovunque si trovi il focus
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, setOpen])

  return (
    <TooltipContext.Provider value={{ open, setOpen, scheduleOpen, scheduleClose, cancel, triggerRef, contentId: `${id}-tooltip` }}>
      {children}
    </TooltipContext.Provider>
  )
}

export interface TooltipTriggerProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function TooltipTrigger({ asChild, ref, ...props }: TooltipTriggerProps) {
  const ctx = useTooltip()
  const triggerProps = {
    "data-slot": "tooltip-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "aria-describedby": ctx.open ? ctx.contentId : undefined,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLButtonElement>),
    onPointerEnter: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType !== "touch") ctx.scheduleOpen()
    },
    onPointerLeave: () => ctx.scheduleClose(),
    onPointerDown: () => {
      ctx.cancel()
      if (ctx.open) ctx.setOpen(false)
    },
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
      // Solo per il focus da tastiera, non per il click
      if (e.currentTarget.matches(":focus-visible")) {
        ctx.cancel()
        ctx.setOpen(true)
      }
    },
    onBlur: () => {
      ctx.cancel()
      if (ctx.open) ctx.setOpen(false)
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} />
  return <button type="button" {...triggerProps} />
}

export interface TooltipContentProps extends React.ComponentProps<"div"> {
  /** Lato preferito. Si ribalta se manca spazio. Default: "top". */
  side?: FloatingSide
  /** Default: "center". */
  align?: FloatingAlign
  /** Distanza dal trigger in px (freccia inclusa). Default: 8. */
  sideOffset?: number
  alignOffset?: number
  collisionPadding?: number
  /** Mostra la freccia. Default: true. */
  showArrow?: boolean
  /** `default`: inchiostro scuro. `light`: superficie chiara in rilievo, per contenuti ricchi. `brand`: luce violet per suggerimenti e novità. */
  variant?: "default" | "light" | "brand"
}

const tooltipVariants = {
  default:
    "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.18),0_6px_16px_-6px_rgb(0_0_0/0.3)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_6px_16px_-6px_rgb(0_0_0/0.5)]",
  light:
    "bg-popover text-popover-foreground shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_10px_24px_-10px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_10px_24px_-10px_rgb(0_0_0/0.6)]",
  brand:
    "bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent)] text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.12),0_8px_20px_-8px_var(--brand)]",
} as const

const arrowVariants = {
  default: "bg-primary",
  brand: "bg-brand",
  light: "bg-popover",
} as const

const lightArrowEdge = {
  top: "shadow-[1px_1px_0_0_var(--border)]",
  bottom: "shadow-[-1px_-1px_0_0_var(--border)]",
  left: "shadow-[1px_-1px_0_0_var(--border)]",
  right: "shadow-[-1px_1px_0_0_var(--border)]",
} as const

export function TooltipContent({
  className,
  children,
  side = "top",
  align = "center",
  sideOffset = 8,
  alignOffset = 0,
  collisionPadding = 8,
  showArrow = true,
  variant = "default",
  style,
  ref,
  ...props
}: TooltipContentProps) {
  const ctx = useTooltip()
  const { mounted, state } = usePresence(ctx.open, 120)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const floating = useFloating(mounted, ctx.triggerRef, contentRef, {
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    arrowPadding: 10,
  })

  if (!mounted || typeof document === "undefined") return null
  const placed = floating.side
  const vertical = placed === "top" || placed === "bottom"
  const arrowStyle: React.CSSProperties = vertical
    ? { left: floating.arrow, [placed === "top" ? "bottom" : "top"]: 0, translate: `-50% ${placed === "top" ? "50%" : "-50%"}` }
    : { top: floating.arrow, [placed === "left" ? "right" : "left"]: 0, translate: `${placed === "left" ? "50%" : "-50%"} -50%` }

  return createPortal(
    <div
      ref={composeRefs(ref, contentRef)}
      id={ctx.contentId}
      role="tooltip"
      data-slot="tooltip-content"
      data-floating-layer=""
      data-state={state}
      data-side={placed}
      style={{ ...floating.style, ...style }}
      onPointerEnter={ctx.cancel}
      onPointerLeave={() => ctx.scheduleClose()}
      className={cn(
        "z-50 flex w-fit max-w-xs items-center gap-2 rounded-[9px] px-2.5 py-1.5 text-xs leading-snug font-semibold text-balance",
        tooltipVariants[variant],
        variant === "light" &&
          "rounded-xl px-3 py-2.5 font-medium [&_[data-slot=kbd]]:bg-muted! [&_[data-slot=kbd]]:text-foreground/70! [&_[data-slot=kbd]]:shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_var(--border)]!",
        variant === "brand" && "[&_[data-slot=kbd]]:bg-white/20! [&_[data-slot=kbd]]:text-brand-foreground!",
        "transition-[opacity,scale,translate] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
        "data-[state=closed]:scale-[0.96] data-[state=closed]:opacity-0",
        "data-[state=closed]:data-[side=bottom]:-translate-y-0.5 data-[state=closed]:data-[side=top]:translate-y-0.5",
        "data-[state=closed]:data-[side=left]:translate-x-0.5 data-[state=closed]:data-[side=right]:-translate-x-0.5",
        className
      )}
      {...props}
    >
      {children}
      {showArrow && (
        <span
          aria-hidden="true"
          data-slot="tooltip-arrow"
          style={arrowStyle}
          className={cn(
            "pointer-events-none absolute size-2.5 rotate-45 rounded-[2px]",
            arrowVariants[variant],
            variant === "light" && lightArrowEdge[placed]
          )}
        />
      )}
    </div>,
    document.body
  )
}
