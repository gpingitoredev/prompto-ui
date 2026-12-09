import * as React from "react"
import { createPortal } from "react-dom"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Testi ───────────────────────── */

export interface DrawerLabels {
  close: string
  /** aria-label della maniglia. */
  handle: string
  /** Annuncio quando cambia l'altezza (snap point). */
  snapAnnounce: (percent: number) => string
}

export const drawerLabelsIt: DrawerLabels = {
  close: "Chiudi",
  handle: "Maniglia del pannello: trascina o usa le frecce su e giù per cambiare altezza, Esc per chiudere",
  snapAnnounce: (p) => `Pannello aperto al ${p}% dello schermo`,
}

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

function useScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active) return
    const body = document.body
    const count = Number(body.dataset.scrollLocks ?? 0)
    if (count === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth
      body.dataset.prevOverflow = body.style.overflow
      body.dataset.prevPaddingRight = body.style.paddingRight
      body.style.overflow = "hidden"
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    }
    body.dataset.scrollLocks = String(count + 1)
    return () => {
      const next = Number(body.dataset.scrollLocks ?? 1) - 1
      body.dataset.scrollLocks = String(next)
      if (next <= 0) {
        body.style.overflow = body.dataset.prevOverflow ?? ""
        body.style.paddingRight = body.dataset.prevPaddingRight ?? ""
        delete body.dataset.scrollLocks
        delete body.dataset.prevOverflow
        delete body.dataset.prevPaddingRight
      }
    }
  }, [active])
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(() => typeof window !== "undefined" && !!window.matchMedia?.(query).matches)
  React.useEffect(() => {
    const mq = window.matchMedia?.(query)
    if (!mq) return
    const sync = () => setMatches(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [query])
  return matches
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]'

function getFocusable(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest("[inert]")
  )
}

const EASE = "cubic-bezier(0.32,0.72,0,1)"

/* ───────────────────────── Contesto ───────────────────────── */

type DrawerContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
  titleId: string
  descriptionId: string
  hasDescription: boolean
  setHasDescription: (v: boolean) => void
  /** Snap point ordinati (frazioni dell'altezza della finestra, 0–1). */
  snapPoints: number[] | null
  activeSnap: number
  setActiveSnap: (index: number) => void
  dismissible: boolean
  desktop: "dialog" | "drawer"
  labels: DrawerLabels
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null)

function useDrawer() {
  const ctx = React.useContext(DrawerContext)
  if (!ctx) throw new Error("I componenti Drawer vanno usati dentro <Drawer>")
  return ctx
}

export interface DrawerProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Altezze di aggancio come frazioni della finestra (es. [0.4, 0.9]).
   * Senza snapPoints il pannello prende l'altezza del contenuto (max 92dvh).
   */
  snapPoints?: number[]
  /** Indice dello snap point attivo (controllato). */
  activeSnapPoint?: number
  /** Snap point iniziale. Default 0 (il più basso). */
  defaultSnapPoint?: number
  onSnapPointChange?: (index: number) => void
  /** Se false non si chiude con swipe, overlay o Esc. Default true. */
  dismissible?: boolean
  /** Da 768px in su: "dialog" (finestra centrata, default) o "drawer" (pannello inferiore centrato). */
  desktop?: "dialog" | "drawer"
  labels?: Partial<DrawerLabels>
  children?: React.ReactNode
}

export function Drawer({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  snapPoints,
  activeSnapPoint,
  defaultSnapPoint = 0,
  onSnapPointChange,
  dismissible = true,
  desktop = "dialog",
  labels,
  children,
}: DrawerProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal
  const [snapInternal, setSnapInternal] = React.useState(defaultSnapPoint)
  const activeSnap = activeSnapPoint ?? snapInternal
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const [hasDescription, setHasDescription] = React.useState(false)
  const id = React.useId()
  const sorted = React.useMemo(
    () => (snapPoints && snapPoints.length ? [...snapPoints].map((s) => Math.min(1, Math.max(0.05, s))).sort((a, b) => a - b) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapPoints?.join(",")]
  )
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
      // Alla riapertura si riparte dallo snap point iniziale
      if (!next && activeSnapPoint === undefined) window.setTimeout(() => setSnapInternal(defaultSnapPoint), 450)
    },
    [openProp, onOpenChange, activeSnapPoint, defaultSnapPoint]
  )
  const setActiveSnap = React.useCallback(
    (i: number) => {
      if (activeSnapPoint === undefined) setSnapInternal(i)
      onSnapPointChange?.(i)
    },
    [activeSnapPoint, onSnapPointChange]
  )
  return (
    <DrawerContext.Provider
      value={{
        open,
        setOpen,
        triggerRef,
        contentId: `${id}-content`,
        titleId: `${id}-title`,
        descriptionId: `${id}-description`,
        hasDescription,
        setHasDescription,
        snapPoints: sorted,
        activeSnap: sorted ? Math.min(Math.max(0, activeSnap), sorted.length - 1) : 0,
        setActiveSnap,
        dismissible,
        desktop,
        labels: { ...drawerLabelsIt, ...labels },
      }}
    >
      {children}
    </DrawerContext.Provider>
  )
}

/* ───────────────────────── Trigger ───────────────────────── */

export interface DrawerTriggerProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function DrawerTrigger({ asChild, onClick, ref, ...props }: DrawerTriggerProps) {
  const ctx = useDrawer()
  const triggerProps = {
    "data-slot": "drawer-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "aria-haspopup": "dialog" as const,
    "aria-expanded": ctx.open,
    "aria-controls": ctx.open ? ctx.contentId : undefined,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLButtonElement>),
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.setOpen(true)
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} />
  return <button type="button" {...triggerProps} />
}

/* ───────────────────────── Contenuto ───────────────────────── */

export interface DrawerContentProps extends React.ComponentProps<"div"> {
  /** Mostra la maniglia in alto. Default true. */
  showHandle?: boolean
  /** Mostra la "X". Default: solo nella finestra desktop. */
  showCloseButton?: boolean
}

export function DrawerContent({ className, children, showHandle = true, showCloseButton, onKeyDown, style, ref, ...props }: DrawerContentProps) {
  const ctx = useDrawer()
  const { open, setOpen, triggerRef, snapPoints, activeSnap, setActiveSnap, dismissible, labels } = ctx
  const { mounted, state } = usePresence(open, 450)
  const wide = useMediaQuery("(min-width: 768px)")
  const isDialog = wide && ctx.desktop === "dialog"
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const overlayRef = React.useRef<HTMLDivElement | null>(null)
  const currentY = React.useRef(0)
  const [announce, setAnnounce] = React.useState("")

  useScrollLock(open)

  /* Geometria: posizione verticale (px di traslazione) di ogni snap point */
  const getSnapYs = React.useCallback(() => {
    const el = contentRef.current
    if (!el) return [0]
    const h = el.offsetHeight
    if (!snapPoints) return [0]
    const vh = window.innerHeight
    // Dal più alto (y minore) al più basso
    return snapPoints.map((s) => Math.max(0, h - s * vh))
  }, [snapPoints])

  const applyY = React.useCallback(
    (y: number | "closed", animate: boolean) => {
      const el = contentRef.current
      const overlay = overlayRef.current
      if (!el) return
      const h = el.offsetHeight || window.innerHeight
      const px = y === "closed" ? h : y
      currentY.current = px
      el.style.transition = animate ? `transform 450ms ${EASE}` : "none"
      el.style.transform = `translate3d(0, ${px}px, 0)`
      if (overlay) {
        const ys = getSnapYs()
        const lowest = Math.max(...ys)
        const t = px <= lowest ? 1 : Math.max(0, 1 - (px - lowest) / Math.max(1, h - lowest))
        overlay.style.transition = animate ? `opacity 450ms ${EASE}` : "none"
        overlay.style.opacity = String(t)
      }
    },
    [getSnapYs]
  )

  const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

  // Posizionamento: entrata, uscita, cambio di snap point, passaggio mobile ↔ desktop
  React.useLayoutEffect(() => {
    const el = contentRef.current
    const overlay = overlayRef.current
    if (!el) return
    if (isDialog) {
      el.style.transform = ""
      el.style.transition = ""
      if (overlay) {
        overlay.style.transition = `opacity 300ms ${EASE}`
        overlay.style.opacity = state === "open" ? "1" : "0"
      }
      return
    }
    if (state === "closed") {
      applyY("closed", open === false && !reduced())
      return
    }
    const ys = getSnapYs()
    // Gli snap sono ordinati dal più basso al più alto in frazione → y decrescente
    applyY(ys[activeSnap] ?? 0, !reduced())
  }, [state, activeSnap, isDialog, open, applyY, getSnapYs])

  // Riallinea se cambia la finestra (rotazione, tastiera virtuale)
  React.useEffect(() => {
    if (!open || isDialog) return
    const onResize = () => applyY(getSnapYs()[activeSnap] ?? 0, false)
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [open, isDialog, activeSnap, applyY, getSnapYs])

  // Focus iniziale e ritorno al trigger
  React.useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const node = contentRef.current
    if (node && !node.contains(document.activeElement)) {
      const preferred = node.querySelector<HTMLElement>("[data-autofocus]")
      const target =
        preferred ?? getFocusable(node).find((el) => el.dataset.slot !== "drawer-close-icon" && el.dataset.slot !== "drawer-handle") ?? node
      target.focus({ preventScroll: true })
    }
    return () => {
      const trigger = triggerRef.current
      const back = trigger?.isConnected ? trigger : previous?.isConnected ? previous : null
      back?.focus({ preventScroll: true })
    }
  }, [open, triggerRef])

  const goToSnap = (i: number) => {
    if (!snapPoints) return
    const next = Math.max(0, Math.min(snapPoints.length - 1, i))
    if (next === activeSnap) applyY(getSnapYs()[next] ?? 0, !reduced())
    else setActiveSnap(next)
    setAnnounce(labels.snapAnnounce(Math.round(snapPoints[next] * 100)))
  }

  /* Trascinamento con velocità */
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDialog || e.button !== 0) return
    const target = e.target as HTMLElement
    const onHandle = !!target.closest("[data-slot=drawer-handle]")
    if (!onHandle && target.closest("input,textarea,select,button,a,[contenteditable=true],[data-no-drag]")) return
    const el = e.currentTarget
    const scroller = target.closest<HTMLElement>("[data-drawer-scroll]")
    // Su touch le aree scorrevoli gestiscono lo scroll nativo
    if (scroller && e.pointerType !== "mouse" && !onHandle) return
    const startY = e.clientY
    const baseY = currentY.current
    const ys = getSnapYs()
    const topY = Math.min(...ys)
    const lowestY = Math.max(...ys)
    const h = el.offsetHeight
    let engaged = false
    let y = baseY
    let samples: { y: number; t: number }[] = []

    const move = (ev: PointerEvent) => {
      const dy = ev.clientY - startY
      if (!engaged) {
        if (Math.abs(dy) < 6) return
        if (scroller && scroller.scrollTop > 0 && dy > 0) return cleanup()
        if (scroller && dy < 0 && baseY <= topY + 1 && scroller.scrollHeight > scroller.clientHeight) return cleanup()
        engaged = true
        el.setPointerCapture?.(ev.pointerId)
        el.dataset.dragging = ""
      }
      let next = baseY + dy
      // Elastico oltre lo snap più alto e (se non chiudibile) sotto il più basso
      if (next < topY) next = topY - Math.sqrt(topY - next) * 4
      if (!dismissible && next > lowestY) next = lowestY + Math.sqrt(next - lowestY) * 4
      y = next
      applyY(y, false)
      samples.push({ y: ev.clientY, t: performance.now() })
      samples = samples.filter((s) => performance.now() - s.t < 100)
    }

    const cleanup = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }

    const up = () => {
      cleanup()
      if (!engaged) return
      delete el.dataset.dragging
      const first = samples[0]
      const last = samples[samples.length - 1]
      const velocity = first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0 // px/ms, + = giù
      const projected = y + velocity * 220
      // Si chiude con un colpo deciso verso il basso dallo snap più basso, o trascinando oltre metà percorso
      const atLowest = !snapPoints || activeSnap === 0 || y > lowestY
      const shouldClose = dismissible && ((velocity > 0.6 && atLowest) || projected > lowestY + (h - lowestY) * 0.5)
      if (shouldClose) {
        setOpen(false)
        return
      }
      if (!snapPoints) {
        applyY(0, true)
        return
      }
      let best = 0
      ys.forEach((sy, i) => {
        if (Math.abs(sy - projected) < Math.abs(ys[best] - projected)) best = i
      })
      // La velocità decide la direzione anche per spostamenti brevi
      if (Math.abs(velocity) > 0.4) {
        const dir = velocity < 0 ? 1 : -1
        best = Math.max(0, Math.min(ys.length - 1, activeSnap + dir))
      }
      goToSnap(best)
      // Evita che il rilascio diventi un clic
      const block = (ce: MouseEvent) => {
        ce.preventDefault()
        ce.stopPropagation()
      }
      el.addEventListener("click", block, { capture: true, once: true })
      window.setTimeout(() => el.removeEventListener("click", block, { capture: true }), 0)
    }

    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if (e.key === "Escape") {
      e.stopPropagation()
      if (dismissible) setOpen(false)
      return
    }
    if (e.key !== "Tab" || !contentRef.current) return
    const items = getFocusable(contentRef.current)
    if (items.length === 0) {
      e.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === contentRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const handleContext = React.useMemo(
    () => ({
      onKey: (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (isDialog) return
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault()
          if (!snapPoints) return
          if (e.key === "ArrowDown" && activeSnap === 0 && dismissible) setOpen(false)
          else goToSnap(activeSnap + (e.key === "ArrowUp" ? 1 : -1))
        }
      },
      onActivate: () => {
        if (snapPoints) goToSnap(activeSnap >= snapPoints.length - 1 ? 0 : activeSnap + 1)
        else if (dismissible) setOpen(false)
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isDialog, snapPoints, activeSnap, dismissible, setOpen]
  )

  if (!mounted || typeof document === "undefined") return null
  const showX = showCloseButton ?? isDialog

  return createPortal(
    <HandleContext.Provider value={handleContext}>
      <div
        ref={overlayRef}
        data-slot="drawer-overlay"
        data-state={state}
        aria-hidden="true"
        onClick={() => dismissible && setOpen(false)}
        style={{ opacity: 0 }}
        className={cn(
          "fixed inset-0 z-50 bg-[oklch(0.2_0.02_285/0.45)] supports-[backdrop-filter]:backdrop-blur-[3px] dark:bg-black/60",
          !open && "pointer-events-none"
        )}
      />
      <div
        ref={composeRefs(ref, contentRef)}
        id={ctx.contentId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ctx.titleId}
        aria-describedby={ctx.hasDescription ? ctx.descriptionId : undefined}
        tabIndex={-1}
        data-slot="drawer-content"
        data-state={state}
        data-mode={isDialog ? "dialog" : "drawer"}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        style={{
          ...(isDialog ? {} : { transform: "translate3d(0,100%,0)" }),
          ...(!isDialog && snapPoints ? { height: `${Math.max(...snapPoints) * 100}dvh` } : {}),
          ...style,
        }}
        className={cn(
          "fixed z-50 flex flex-col bg-card text-card-foreground outline-none",
          isDialog
            ? cn(
                "top-1/2 left-1/2 max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl",
                "shadow-[0_0_0_1px_var(--border),0_24px_64px_-12px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_24px_64px_-12px_rgb(0_0_0/0.6)]",
                "transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none data-[state=closed]:scale-[0.97] data-[state=closed]:opacity-0"
              )
            : cn(
                "inset-x-0 bottom-0 max-h-[96dvh] touch-none rounded-t-[22px] will-change-transform",
                "shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.7),0_-12px_48px_-12px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_-12px_48px_-12px_rgb(0_0_0/0.7)]",
                // Estensione sotto il bordo: niente vuoto quando si tira verso l'alto
                "after:absolute after:inset-x-0 after:top-full after:h-[40dvh] after:bg-card after:content-['']",
                ctx.desktop === "drawer" && "md:mx-auto md:max-w-xl",
                !snapPoints && "h-auto"
              ),
          !open && "pointer-events-none",
          className
        )}
        {...props}
      >
        {showHandle && !isDialog && <DrawerHandle />}
        {children}
        {showX && (
          <button
            type="button"
            data-slot="drawer-close-icon"
            onClick={() => setOpen(false)}
            className={cn(
              "absolute top-3.5 right-3.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.97]",
              "hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            )}
          >
            <XIcon className="size-4" aria-hidden="true" />
            <span className="sr-only">{labels.close}</span>
          </button>
        )}
        <span className="sr-only" aria-live="polite">
          {announce}
        </span>
      </div>
    </HandleContext.Provider>,
    document.body
  )
}

/* ───────────────────────── Maniglia ───────────────────────── */

const HandleContext = React.createContext<{
  onKey: (e: React.KeyboardEvent<HTMLButtonElement>) => void
  onActivate: () => void
} | null>(null)

/** Maniglia trascinabile e focalizzabile: Invio cambia altezza, frecce su/giù per gli snap point. */
export function DrawerHandle({ className, onKeyDown, onClick, ...props }: React.ComponentProps<"button">) {
  const ctx = useDrawer()
  const h = React.useContext(HandleContext)
  return (
    <button
      type="button"
      data-slot="drawer-handle"
      aria-label={ctx.labels.handle}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (!e.defaultPrevented) h?.onKey(e)
      }}
      onClick={(e) => {
        onClick?.(e)
        // Solo attivazione da tastiera (detail 0): il tocco serve per trascinare
        if (!e.defaultPrevented && e.detail === 0) h?.onActivate()
      }}
      className={cn(
        "group/handle relative mx-auto flex h-6 w-24 shrink-0 cursor-grab touch-none items-center justify-center rounded-full outline-none active:cursor-grabbing",
        "focus-visible:ring-4 focus-visible:ring-brand/25",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-10 rounded-full bg-muted-foreground/25 transition-[width,background-color] duration-200 ease-out motion-reduce:transition-none",
          "group-hover/handle:w-12 group-hover/handle:bg-muted-foreground/40 group-focus-visible/handle:bg-brand",
          "[[data-dragging]_&]:w-12 [[data-dragging]_&]:bg-brand"
        )}
      />
    </button>
  )
}

/* ───────────────────────── Parti ───────────────────────── */

export function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1 px-5 pt-2 pb-3 text-center md:text-left [[data-mode=dialog]_&]:p-6 [[data-mode=dialog]_&]:pr-12 [[data-mode=dialog]_&]:pb-3", className)}
      {...props}
    />
  )
}

/** Area scorrevole: su touch scorre in modo nativo, il trascinamento parte da maniglia, intestazione e piè di pagina. */
export function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-body"
      data-drawer-scroll=""
      className={cn("min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 [[data-mode=dialog]_&]:px-6", className)}
      {...props}
    />
  )
}

export function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col gap-2 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] [[data-mode=dialog]_&]:flex-row-reverse [[data-mode=dialog]_&]:px-6 [[data-mode=dialog]_&]:pb-6",
        className
      )}
      {...props}
    />
  )
}

export function DrawerTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const ctx = useDrawer()
  return (
    <h2 id={ctx.titleId} data-slot="drawer-title" className={cn("font-display text-[17px] leading-tight font-semibold tracking-[-0.02em] text-foreground", className)} {...props} />
  )
}

export function DrawerDescription({ className, ...props }: React.ComponentProps<"p">) {
  const ctx = useDrawer()
  const { setHasDescription } = ctx
  React.useLayoutEffect(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [setHasDescription])
  return <p id={ctx.descriptionId} data-slot="drawer-description" className={cn("text-sm leading-relaxed text-muted-foreground", className)} {...props} />
}

export interface DrawerCloseProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function DrawerClose({ asChild, onClick, ...props }: DrawerCloseProps) {
  const ctx = useDrawer()
  const closeProps = {
    "data-slot": "drawer-close",
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.setOpen(false)
    },
    ...props,
  }
  if (asChild) return <Slot {...closeProps} />
  return <button type="button" {...closeProps} />
}
