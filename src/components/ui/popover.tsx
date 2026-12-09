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

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]'

/* ───────────────────────── Contesto ───────────────────────── */

type PopoverContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null)

function usePopover() {
  const ctx = React.useContext(PopoverContext)
  if (!ctx) throw new Error("I componenti Popover vanno usati dentro <Popover>")
  return ctx
}

export interface PopoverProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function Popover({ open: openProp, defaultOpen = false, onOpenChange, children }: PopoverProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const id = React.useId()
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  return <PopoverContext.Provider value={{ open, setOpen, triggerRef, contentId: `${id}-popover` }}>{children}</PopoverContext.Provider>
}

export interface PopoverTriggerProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function PopoverTrigger({ asChild, onClick, ref, ...props }: PopoverTriggerProps) {
  const ctx = usePopover()
  const triggerProps = {
    "data-slot": "popover-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "aria-haspopup": "dialog" as const,
    "aria-expanded": ctx.open,
    "aria-controls": ctx.open ? ctx.contentId : undefined,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLButtonElement>),
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.setOpen(!ctx.open)
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} />
  return <button type="button" {...triggerProps} />
}

export interface PopoverContentProps extends React.ComponentProps<"div"> {
  /** Lato preferito rispetto al trigger. Si ribalta se manca spazio. Default: "bottom". */
  side?: FloatingSide
  /** Allineamento sull'asse trasversale. Default: "center". */
  align?: FloatingAlign
  /** Distanza dal trigger in px. Default: 6. */
  sideOffset?: number
  /** Spostamento sull'asse di allineamento in px. Default: 0. */
  alignOffset?: number
  /** Margine minimo dai bordi del viewport in px. Default: 8. */
  collisionPadding?: number
  /** Mostra una freccia che punta al trigger. Default: false. */
  showArrow?: boolean
}

const arrowSide: Record<FloatingSide, string> = {
  bottom: "-top-[5px] shadow-[-1px_-1px_0_0_var(--border)]",
  top: "-bottom-[5px] shadow-[1px_1px_0_0_var(--border)]",
  right: "-left-[5px] shadow-[-1px_1px_0_0_var(--border)]",
  left: "-right-[5px] shadow-[1px_-1px_0_0_var(--border)]",
}

export function PopoverContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 8,
  showArrow = false,
  onKeyDown,
  style,
  ref,
  children,
  ...props
}: PopoverContentProps) {
  const ctx = usePopover()
  const { open, setOpen, triggerRef } = ctx
  const { mounted, state } = usePresence(open, 150)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const floating = useFloating(mounted, triggerRef, contentRef, { side, align, sideOffset, alignOffset, collisionPadding })

  // Focus sul primo elemento interattivo all'apertura
  React.useEffect(() => {
    if (!open) return
    const node = contentRef.current
    if (!node) return
    const target = node.querySelector<HTMLElement>("[data-autofocus]") ?? node.querySelector<HTMLElement>(FOCUSABLE) ?? node
    target.focus({ preventScroll: true })
  }, [open])

  // Chiusura con click/tap all'esterno
  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (contentRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      if (target instanceof Element && target.closest("[data-floating-layer]")) return
      setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [open, setOpen, triggerRef])

  if (!mounted || typeof document === "undefined") return null

  return createPortal(
    <div
      ref={composeRefs(ref, contentRef)}
      id={ctx.contentId}
      role="dialog"
      tabIndex={-1}
      data-slot="popover-content"
      data-floating-layer=""
      data-state={state}
      data-side={floating.side}
      data-align={align}
      style={{ ...floating.style, ...style }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented || e.key !== "Escape") return
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus({ preventScroll: true })
      }}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null
        if (!next || e.currentTarget.contains(next) || triggerRef.current?.contains(next)) return
        if (next instanceof Element && next.closest("[data-floating-layer]")) return
        setOpen(false)
      }}
      className={cn(
        "z-50 w-72 max-w-[calc(100vw-1rem)] rounded-2xl bg-popover p-4 text-sm text-popover-foreground outline-none",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
        "transition-[opacity,scale,translate] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
        "data-[state=closed]:pointer-events-none data-[state=closed]:scale-[0.96] data-[state=closed]:opacity-0",
        "data-[state=closed]:data-[side=bottom]:-translate-y-1 data-[state=closed]:data-[side=top]:translate-y-1",
        "data-[state=closed]:data-[side=left]:translate-x-1 data-[state=closed]:data-[side=right]:-translate-x-1",
        className
      )}
      {...props}
    >
      {showArrow && (
        <span
          aria-hidden="true"
          data-slot="popover-arrow"
          style={floating.side === "top" || floating.side === "bottom" ? { left: floating.arrow - 5 } : { top: floating.arrow - 5 }}
          className={cn("pointer-events-none absolute size-2.5 rotate-45 rounded-[2px] bg-popover", arrowSide[floating.side])}
        />
      )}
      {children}
    </div>,
    document.body
  )
}

export function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
}

export function PopoverTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="popover-title" className={cn("font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]", className)} {...props} />
}

export function PopoverDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="popover-description" className={cn("text-[13px] leading-relaxed text-pretty text-muted-foreground", className)} {...props} />
}

export interface PopoverCloseProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function PopoverClose({ asChild, onClick, ...props }: PopoverCloseProps) {
  const ctx = usePopover()
  const closeProps = {
    "data-slot": "popover-close",
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (e.defaultPrevented) return
      ctx.setOpen(false)
      ctx.triggerRef.current?.focus({ preventScroll: true })
    },
    ...props,
  }
  if (asChild) return <Slot {...closeProps} />
  return <button type="button" {...closeProps} />
}
