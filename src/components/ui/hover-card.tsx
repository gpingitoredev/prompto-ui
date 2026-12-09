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

function getFocusable(container: ParentNode) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest("[inert]")
  )
}

/** Sposta il focus sull'elemento focusabile che segue `from` nell'ordine del documento (fuori dai layer flottanti). */
function focusAfter(from: HTMLElement, backwards = false) {
  const all = getFocusable(document.body).filter((el) => !el.closest("[data-floating-layer]"))
  const i = all.indexOf(from)
  const next = backwards ? all[i - 1] : all[i + 1]
  ;(next ?? from).focus()
}

/* ───────────────────────── Contesto ───────────────────────── */

type HoverCardContextValue = {
  open: boolean
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
  /** Pianifica l'apertura dopo `openDelay`. */
  scheduleOpen: () => void
  /** Pianifica la chiusura dopo `closeDelay`. */
  scheduleClose: () => void
  cancel: () => void
  setOpen: (open: boolean) => void
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(null)

function useHoverCard() {
  const ctx = React.useContext(HoverCardContext)
  if (!ctx) throw new Error("I componenti HoverCard vanno usati dentro <HoverCard>")
  return ctx
}

export interface HoverCardProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Ritardo prima dell'apertura in ms. Default: 450. */
  openDelay?: number
  /** Ritardo prima della chiusura in ms (tempo per raggiungere la card). Default: 200. */
  closeDelay?: number
  /** Disattiva l'apertura (es. su dispositivi touch). */
  disabled?: boolean
  children?: React.ReactNode
}

export function HoverCard({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openDelay = 450,
  closeDelay = 200,
  disabled,
  children,
}: HoverCardProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = !disabled && (openProp ?? internal)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const timer = React.useRef(0)
  const id = React.useId()
  const openRef = React.useRef(open)
  openRef.current = open

  const setOpen = React.useCallback(
    (next: boolean) => {
      window.clearTimeout(timer.current)
      if (next === openRef.current) return
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const cancel = React.useCallback(() => window.clearTimeout(timer.current), [])
  const scheduleOpen = React.useCallback(() => {
    if (disabled) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(true), openDelay)
  }, [disabled, openDelay, setOpen])
  const scheduleClose = React.useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), closeDelay)
  }, [closeDelay, setOpen])

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <HoverCardContext.Provider value={{ open, triggerRef, contentId: `${id}-hover-card`, scheduleOpen, scheduleClose, cancel, setOpen }}>
      {children}
    </HoverCardContext.Provider>
  )
}

export interface HoverCardTriggerProps extends React.ComponentProps<"a"> {
  /** Passa comportamento e attributi al figlio (es. un <button> o un link del router). */
  asChild?: boolean
}

/**
 * Di default è un link sottolineato con un tratteggio violet. Apre al passaggio del mouse (con ritardo)
 * e al focus da tastiera; Esc chiude, Tab entra nella card se contiene elementi interattivi.
 */
export function HoverCardTrigger({
  asChild,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: HoverCardTriggerProps) {
  const ctx = useHoverCard()
  const triggerProps = {
    "data-slot": "hover-card-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "aria-describedby": ctx.open ? ctx.contentId : undefined,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLAnchorElement>),
    onPointerEnter: (e: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerEnter?.(e)
      if (!e.defaultPrevented && e.pointerType === "mouse") ctx.scheduleOpen()
    },
    onPointerLeave: (e: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerLeave?.(e)
      if (!e.defaultPrevented && e.pointerType === "mouse") ctx.scheduleClose()
    },
    onFocus: (e: React.FocusEvent<HTMLAnchorElement>) => {
      onFocus?.(e)
      if (e.defaultPrevented) return
      // Solo focus da tastiera: un click non deve aprire la card due volte
      if (e.currentTarget.matches(":focus-visible")) ctx.scheduleOpen()
    },
    onBlur: (e: React.FocusEvent<HTMLAnchorElement>) => {
      onBlur?.(e)
      const next = e.relatedTarget as Node | null
      if (next && document.getElementById(ctx.contentId)?.contains(next)) return
      ctx.scheduleClose()
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLAnchorElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented) return
      if (e.key === "Escape" && ctx.open) {
        e.preventDefault()
        e.stopPropagation()
        ctx.setOpen(false)
        return
      }
      if (e.key === "Tab" && !e.shiftKey && ctx.open) {
        const content = document.getElementById(ctx.contentId)
        const first = content ? getFocusable(content)[0] : undefined
        if (first) {
          e.preventDefault()
          ctx.cancel()
          first.focus({ preventScroll: true })
        }
      }
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} className={className} />
  return (
    <a
      {...triggerProps}
      className={cn(
        "cursor-pointer rounded-[4px] font-semibold text-foreground underline decoration-brand/40 decoration-dashed decoration-[1.5px] underline-offset-4 outline-none",
        "transition-[color,text-decoration-color] duration-150 hover:text-brand hover:decoration-brand data-[state=open]:text-brand data-[state=open]:decoration-brand",
        "focus-visible:ring-4 focus-visible:ring-brand/25",
        className
      )}
    />
  )
}

export interface HoverCardContentProps extends React.ComponentProps<"div"> {
  /** Lato preferito. Si ribalta se manca spazio. Default: "bottom". */
  side?: FloatingSide
  /** Default: "center". */
  align?: FloatingAlign
  /** Distanza dal trigger in px. Default: 10. */
  sideOffset?: number
  alignOffset?: number
  collisionPadding?: number
  /** Mostra la freccia verso il trigger. Default: true. */
  showArrow?: boolean
}

export function HoverCardContent({
  className,
  children,
  side = "bottom",
  align = "center",
  sideOffset = 10,
  alignOffset = 0,
  collisionPadding = 8,
  showArrow = true,
  style,
  onKeyDown,
  onBlur,
  onPointerEnter,
  onPointerLeave,
  ref,
  ...props
}: HoverCardContentProps) {
  const ctx = useHoverCard()
  const { mounted, state } = usePresence(ctx.open, 180)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const floating = useFloating(mounted, ctx.triggerRef, contentRef, { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding: 16 })

  // Tocco fuori dalla card (o scroll del trigger fuori vista) chiude
  React.useEffect(() => {
    if (!ctx.open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (contentRef.current?.contains(target) || ctx.triggerRef.current?.contains(target)) return
      ctx.setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [ctx])

  if (!mounted || typeof document === "undefined") return null

  const placed = floating.side
  const vertical = placed === "top" || placed === "bottom"
  const arrowStyle: React.CSSProperties = vertical
    ? { left: floating.arrow, [placed === "top" ? "bottom" : "top"]: 0, translate: `-50% ${placed === "top" ? "50%" : "-50%"}` }
    : { top: floating.arrow, [placed === "left" ? "right" : "left"]: 0, translate: `${placed === "left" ? "50%" : "-50%"} -50%` }
  // Ponte invisibile sopra lo spazio tra trigger e card: il mouse può attraversarlo senza chiudere
  const bridge = sideOffset + 4
  const bridgeStyle: React.CSSProperties = vertical
    ? { left: 0, right: 0, height: bridge, [placed === "bottom" ? "bottom" : "top"]: "100%" }
    : { top: 0, bottom: 0, width: bridge, [placed === "right" ? "right" : "left"]: "100%" }

  return createPortal(
    <div
      ref={composeRefs(ref, contentRef)}
      id={ctx.contentId}
      data-slot="hover-card-content"
      data-floating-layer=""
      data-state={state}
      data-side={placed}
      style={{ ...floating.style, ...style }}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        if (e.pointerType === "mouse") ctx.cancel()
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        if (e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement)) ctx.scheduleClose()
      }}
      onBlur={(e) => {
        onBlur?.(e)
        const next = e.relatedTarget as Node | null
        if (next && (e.currentTarget.contains(next) || ctx.triggerRef.current?.contains(next))) return
        ctx.scheduleClose()
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const trigger = ctx.triggerRef.current
        if (e.key === "Escape") {
          e.stopPropagation()
          ctx.setOpen(false)
          trigger?.focus({ preventScroll: true })
          return
        }
        if (e.key !== "Tab" || !trigger) return
        const items = getFocusable(e.currentTarget)
        const active = document.activeElement
        if (e.shiftKey && active === items[0]) {
          e.preventDefault()
          trigger.focus({ preventScroll: true })
        } else if (!e.shiftKey && active === items.at(-1)) {
          e.preventDefault()
          ctx.setOpen(false)
          focusAfter(trigger)
        }
      }}
      className={cn(
        "z-50 w-80 max-w-[calc(100vw-1rem)] rounded-2xl bg-popover p-4 text-sm text-popover-foreground outline-none",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.55)]",
        "transition-[opacity,scale,translate,filter] duration-180 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "data-[state=closed]:pointer-events-none data-[state=closed]:scale-[0.96] data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:blur-[2px]",
        "data-[state=closed]:data-[side=bottom]:-translate-y-1.5 data-[state=closed]:data-[side=top]:translate-y-1.5",
        "data-[state=closed]:data-[side=left]:translate-x-1.5 data-[state=closed]:data-[side=right]:-translate-x-1.5",
        className
      )}
      {...props}
    >
      <span aria-hidden="true" data-slot="hover-card-bridge" className="absolute" style={bridgeStyle} />
      {children}
      {showArrow && (
        <span
          aria-hidden="true"
          data-slot="hover-card-arrow"
          style={arrowStyle}
          className={cn(
            "pointer-events-none absolute size-3 rotate-45 rounded-[3px] bg-popover",
            placed === "bottom" && "shadow-[-1px_-1px_0_0_var(--border)]",
            placed === "top" && "shadow-[1px_1px_0_0_var(--border)]",
            placed === "right" && "shadow-[-1px_1px_0_0_var(--border)]",
            placed === "left" && "shadow-[1px_-1px_0_0_var(--border)]"
          )}
        />
      )}
    </div>,
    document.body
  )
}

/** Intestazione con avatar/immagine e testo affiancati. */
export function HoverCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="hover-card-header" className={cn("flex items-start gap-3", className)} {...props} />
}

export function HoverCardTitle({ className, ...props }: React.ComponentProps<"h4">) {
  return <h4 data-slot="hover-card-title" className={cn("font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]", className)} {...props} />
}

export function HoverCardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="hover-card-description" className={cn("text-[13px] leading-relaxed text-muted-foreground", className)} {...props} />
}

/** Riga di metadati in fondo alla card, separata da un filo. */
export function HoverCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="hover-card-footer"
      className={cn("-mx-4 mt-4 -mb-4 flex items-center gap-4 rounded-b-2xl border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground [&_svg]:size-3.5", className)}
      {...props}
    />
  )
}
