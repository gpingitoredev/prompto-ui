import * as React from "react"
import { createPortal } from "react-dom"
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Tipi ───────────────────────── */

export type TourSide = "top" | "right" | "bottom" | "left"

export type TourTarget = string | React.RefObject<HTMLElement | null> | (() => HTMLElement | null)

export type TourStep = {
  /** Selettore CSS, ref o funzione che restituisce l'elemento da evidenziare. Senza target il passo è centrato. */
  target?: TourTarget
  title: React.ReactNode
  content?: React.ReactNode
  /** Illustrazione o media sopra al titolo */
  media?: React.ReactNode
  /** Lato preferito del popover (si ribalta se manca spazio). Default "bottom" */
  side?: TourSide
  /** Margine del ritaglio attorno al target in px (default dalla prop del tour) */
  padding?: number
  /** Raggio del ritaglio in px (default dalla prop del tour) */
  radius?: number
}

export interface OnboardingTourLabels {
  next: string
  back: string
  skip: string
  done: string
  close: string
  step: (current: number, total: number) => string
  goTo: (step: number) => string
  progress: string
}

export const onboardingTourLabelsIt: OnboardingTourLabels = {
  next: "Avanti",
  back: "Indietro",
  skip: "Salta il tour",
  done: "Ho capito",
  close: "Chiudi il tour",
  step: (current, total) => `Passo ${current} di ${total}`,
  goTo: (step) => `Vai al passo ${step}`,
  progress: "Avanzamento del tour",
}

export interface OnboardingTourProps {
  steps: TourStep[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Passo corrente (indice da 0), controllato */
  step?: number
  defaultStep?: number
  onStepChange?: (step: number) => void
  /** Chiamata quando l'utente arriva in fondo e conferma */
  onComplete?: () => void
  /** Chiamata quando l'utente salta o chiude il tour prima della fine */
  onSkip?: (step: number) => void
  /** Margine del ritaglio (default 8) */
  padding?: number
  /** Raggio del ritaglio (default 14) */
  radius?: number
  /** Permette di cliccare l'elemento evidenziato (default false) */
  allowInteraction?: boolean
  /** Chiude il tour con un clic sullo sfondo (default false) */
  closeOnOverlayClick?: boolean
  /** Mostra i pallini di avanzamento (default true) */
  showProgress?: boolean
  className?: string
  labels?: Partial<OnboardingTourLabels>
}

type Rect = { top: number; left: number; width: number; height: number }

const GAP = 14
const EDGE = 12

function resolveTarget(target?: TourTarget): HTMLElement | null {
  if (!target || typeof document === "undefined") return null
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : typeof target === "function" ? target() : target.current
  // Un target nascosto (display:none o dimensioni nulle) viene trattato come assente
  if (!el || !el.getClientRects().length) return null
  return el
}

function sameRect(a: Rect | null, b: Rect | null) {
  return !!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height
}

const CSS = `
@keyframes prompto-tour-pulse{0%{box-shadow:0 0 0 0 color-mix(in oklch,var(--brand) 45%,transparent)}100%{box-shadow:0 0 0 14px transparent}}
@keyframes prompto-tour-in{from{opacity:0;transform:translateY(6px) scale(.97)}to{opacity:1;transform:none}}
@keyframes prompto-tour-fade{from{opacity:0}to{opacity:1}}
`

/* ───────────────────────── Componente ───────────────────────── */

export function OnboardingTour({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onComplete,
  onSkip,
  padding = 8,
  radius = 14,
  allowInteraction = false,
  closeOnOverlayClick = false,
  showProgress = true,
  className,
  labels: labelsProp,
}: OnboardingTourProps) {
  const labels = { ...onboardingTourLabelsIt, ...labelsProp }
  const [openInternal, setOpenInternal] = React.useState(defaultOpen)
  const open = openProp ?? openInternal
  const [stepInternal, setStepInternal] = React.useState(defaultStep)
  const index = Math.min(Math.max(stepProp ?? stepInternal, 0), Math.max(steps.length - 1, 0))
  const step = steps[index]
  const total = steps.length
  const isLast = index === total - 1

  const [rect, setRect] = React.useState<Rect | null>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number; side: TourSide | "center"; arrow: number } | null>(null)
  const [viewport, setViewport] = React.useState({ w: 0, h: 0 })
  const popRef = React.useRef<HTMLDivElement>(null)
  const nextRef = React.useRef<HTMLButtonElement>(null)
  const restoreRef = React.useRef<HTMLElement | null>(null)
  const userAction = React.useRef(false)
  const mountedOpen = React.useRef(open)
  const id = React.useId()

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenInternal(next)
    onOpenChange?.(next)
  }

  const goTo = (i: number) => {
    const clamped = Math.min(Math.max(i, 0), total - 1)
    userAction.current = true
    if (stepProp === undefined) setStepInternal(clamped)
    onStepChange?.(clamped)
  }

  const finish = (completed: boolean) => {
    if (completed) onComplete?.()
    else onSkip?.(index)
    setOpen(false)
  }

  // Apertura dopo il montaggio = azione dell'utente: si può spostare focus e scroll
  React.useLayoutEffect(() => {
    if (open && !mountedOpen.current) {
      userAction.current = true
      restoreRef.current = document.activeElement as HTMLElement | null
    }
    if (!open && mountedOpen.current) {
      const el = restoreRef.current
      restoreRef.current = null
      if (el && document.contains(el)) el.focus({ preventScroll: true })
    }
    mountedOpen.current = open
  }, [open])

  /* ── Misure ── */
  const measure = React.useCallback(() => {
    if (!open || !step) return
    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    setViewport((v) => (v.w === vw && v.h === vh ? v : { w: vw, h: vh }))
    const el = resolveTarget(step.target)
    const pad = step.padding ?? padding
    let r: Rect | null = null
    if (el) {
      const b = el.getBoundingClientRect()
      r = { top: Math.round(b.top - pad), left: Math.round(b.left - pad), width: Math.round(b.width + pad * 2), height: Math.round(b.height + pad * 2) }
    }
    setRect((prev) => (sameRect(prev, r) ? prev : r))

    const pop = popRef.current
    if (!pop) return
    const w = pop.offsetWidth
    const h = pop.offsetHeight
    if (!r) {
      setPos({ x: Math.round((vw - w) / 2), y: Math.round((vh - h) / 2), side: "center", arrow: 0 })
      return
    }
    const preferred = step.side ?? "bottom"
    const opposite: Record<TourSide, TourSide> = { top: "bottom", bottom: "top", left: "right", right: "left" }
    const order: TourSide[] = [preferred, opposite[preferred], ...(["bottom", "top", "right", "left"] as TourSide[]).filter((s) => s !== preferred && s !== opposite[preferred])]
    const space: Record<TourSide, number> = {
      top: r.top - GAP - EDGE,
      bottom: vh - (r.top + r.height) - GAP - EDGE,
      left: r.left - GAP - EDGE,
      right: vw - (r.left + r.width) - GAP - EDGE,
    }
    const fits = (s: TourSide) => (s === "top" || s === "bottom" ? space[s] >= h : space[s] >= w && vw >= 640)
    const side = order.find(fits) ?? (space.bottom > space.top ? "bottom" : "top")
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    let x: number
    let y: number
    if (side === "top" || side === "bottom") {
      x = cx - w / 2
      y = side === "bottom" ? r.top + r.height + GAP : r.top - h - GAP
    } else {
      y = cy - h / 2
      x = side === "right" ? r.left + r.width + GAP : r.left - w - GAP
    }
    x = Math.min(Math.max(x, EDGE), vw - w - EDGE)
    y = Math.min(Math.max(y, EDGE), vh - h - EDGE)
    const arrow = side === "top" || side === "bottom" ? Math.min(Math.max(cx - x, 22), w - 22) : Math.min(Math.max(cy - y, 22), h - 22)
    setPos((prev) =>
      prev && prev.x === Math.round(x) && prev.y === Math.round(y) && prev.side === side && prev.arrow === Math.round(arrow)
        ? prev
        : { x: Math.round(x), y: Math.round(y), side, arrow: Math.round(arrow) }
    )
  }, [open, step, padding])

  // Cambio passo: porta il target in vista solo se l'azione è dell'utente
  React.useLayoutEffect(() => {
    if (!open || !step) return
    if (userAction.current) {
      const el = resolveTarget(step.target)
      if (el) {
        const b = el.getBoundingClientRect()
        const outside = b.top < 0 || b.bottom > window.innerHeight || b.left < 0 || b.right > window.innerWidth
        if (outside) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          el.scrollIntoView({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" })
        }
      }
    }
    measure()
  }, [open, index, step, measure])

  // Focus sul pulsante principale solo dopo un'azione dell'utente
  React.useEffect(() => {
    if (!open || !userAction.current) return
    userAction.current = false
    nextRef.current?.focus({ preventScroll: true })
  }, [open, index])

  // Ricalcolo su resize, scroll e cambi di dimensione del target
  React.useEffect(() => {
    if (!open) return
    let raf = 0
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(measure)
    }
    window.addEventListener("resize", schedule)
    window.addEventListener("scroll", schedule, true)
    const ro = new ResizeObserver(schedule)
    const el = resolveTarget(step?.target)
    if (el) ro.observe(el)
    if (popRef.current) ro.observe(popRef.current)
    // Durante lo scroll morbido verso il target continua a misurare per qualche frame
    let frames = 0
    const follow = () => {
      measure()
      if (++frames < 40) raf = requestAnimationFrame(follow)
    }
    raf = requestAnimationFrame(follow)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", schedule)
      window.removeEventListener("scroll", schedule, true)
      ro.disconnect()
    }
  }, [open, step, measure])

  // Tastiera globale
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) && !popRef.current?.contains(t)) return
      if (e.key === "Escape") {
        e.preventDefault()
        finish(false)
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        if (isLast) finish(true)
        else goTo(index + 1)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        goTo(index - 1)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  })

  if (!open || !step || typeof document === "undefined") return null

  // Focus trap nel popover
  const onPopKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab") return
    const nodes = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]),a[href],[tabindex]:not([tabindex='-1'])"))
    if (!nodes.length) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const r = step.radius ?? radius
  const holePath = rect
    ? `M0 0H${viewport.w}V${viewport.h}H0Z M${rect.left} ${rect.top}h${rect.width}v${rect.height}h-${rect.width}Z`
    : undefined
  const titleText = typeof step.title === "string" ? step.title : ""
  const arrowStyle: React.CSSProperties | undefined =
    pos && pos.side !== "center"
      ? pos.side === "top" || pos.side === "bottom"
        ? { left: pos.arrow - 6, [pos.side === "bottom" ? "top" : "bottom"]: -6 }
        : { top: pos.arrow - 6, [pos.side === "right" ? "left" : "right"]: -6 }
      : undefined

  return createPortal(
    <div data-slot="onboarding-tour" className={cn("fixed inset-0 z-[90]", className)}>
      <style href="prompto-onboarding-tour" precedence="prompto">
        {CSS}
      </style>

      {/* Blocco dei clic: con allowInteraction il target resta cliccabile grazie al foro nel clip-path */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={allowInteraction && holePath ? { clipPath: `path(evenodd, "${holePath}")` } : undefined}
        onClick={() => closeOnOverlayClick && finish(false)}
      />

      {/* Velo e ritaglio */}
      {rect ? (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute transition-[top,left,width,height,border-radius] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            "shadow-[0_0_0_2px_var(--brand),0_0_0_7px_color-mix(in_oklch,var(--brand)_22%,transparent),0_0_0_100vmax_rgb(10_8_20/0.58)]",
            "dark:shadow-[0_0_0_2px_var(--brand),0_0_0_7px_color-mix(in_oklch,var(--brand)_30%,transparent),0_0_0_100vmax_rgb(0_0_0/0.68)]",
            "motion-safe:animate-[prompto-tour-fade_200ms_ease-out]"
          )}
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, borderRadius: r }}
        >
          <span className="absolute inset-0 rounded-[inherit] motion-safe:animate-[prompto-tour-pulse_1.8s_ease-out_infinite]" />
        </div>
      ) : (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[rgb(10_8_20/0.58)] motion-safe:animate-[prompto-tour-fade_200ms_ease-out] dark:bg-black/70" />
      )}

      {/* Popover */}
      <div
        ref={popRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={step.content ? `${id}-content` : undefined}
        onKeyDown={onPopKeyDown}
        style={pos ? { top: pos.y, left: pos.x } : { top: 0, left: 0, visibility: "hidden" }}
        className={cn(
          "absolute w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-popover p-5 text-popover-foreground outline-none",
          "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.06),0_24px_56px_-16px_rgb(0_0_0/0.35)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_24px_56px_-16px_rgb(0_0_0/0.7)]",
          "transition-[top,left] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
        )}
      >
        {arrowStyle && (
          <span
            aria-hidden="true"
            style={arrowStyle}
            className={cn(
              "absolute size-3 rotate-45 rounded-[2px] bg-popover",
              pos?.side === "bottom" && "shadow-[-1px_-1px_0_0_var(--border)]",
              pos?.side === "top" && "shadow-[1px_1px_0_0_var(--border)]",
              pos?.side === "right" && "shadow-[-1px_1px_0_0_var(--border)]",
              pos?.side === "left" && "shadow-[1px_-1px_0_0_var(--border)]"
            )}
          />
        )}

        <div key={index} className="grid gap-3 motion-safe:animate-[prompto-tour-in_260ms_cubic-bezier(0.2,0.8,0.2,1)]">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex h-6 items-center rounded-full bg-brand/10 px-2.5 text-[11.5px] font-semibold text-brand tabular-nums ring-1 ring-brand/20 ring-inset dark:bg-brand/15">
              {labels.step(index + 1, total)}
            </span>
            <button
              type="button"
              onClick={() => finish(false)}
              aria-label={labels.close}
              className="-mr-1.5 grid size-7 cursor-pointer place-items-center rounded-[8px] text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <X className="size-4" />
            </button>
          </div>
          {step.media && <div className="overflow-hidden rounded-xl">{step.media}</div>}
          <div className="grid gap-1.5">
            <h2 id={`${id}-title`} className="font-display text-[17px] leading-snug font-semibold tracking-[-0.02em] text-balance">
              {step.title}
            </h2>
            {step.content && (
              <div id={`${id}-content`} className="text-sm leading-relaxed text-pretty text-muted-foreground">
                {step.content}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          {showProgress && total > 1 ? (
            <div role="group" aria-label={labels.progress} className="flex items-center gap-1">
              {steps.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={labels.goTo(i + 1)}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => goTo(i)}
                  className="group/dot grid h-6 cursor-pointer place-items-center rounded-full px-0.5 outline-none focus-visible:ring-4 focus-visible:ring-brand/25"
                >
                  <span
                    className={cn(
                      "block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                      i === index ? "w-5 bg-brand" : i < index ? "w-1.5 bg-brand/45" : "w-1.5 bg-foreground/15 group-hover/dot:bg-foreground/30"
                    )}
                  />
                </button>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => finish(false)}
              className="cursor-pointer rounded-md text-[13px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              {labels.skip}
            </button>
          )}
          <div className="flex items-center gap-1.5">
            {index > 0 && (
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label={labels.back}
                className={cn(
                  "grid size-9 cursor-pointer place-items-center rounded-[10px] bg-card text-foreground outline-none",
                  "shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-[background-color,transform] duration-150 hover:bg-accent/70 motion-safe:active:scale-[0.96]",
                  "focus-visible:ring-4 focus-visible:ring-brand/25 dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input)]"
                )}
              >
                <ArrowLeft className="size-4" />
              </button>
            )}
            <button
              ref={nextRef}
              type="button"
              onClick={() => (isLast ? finish(true) : goTo(index + 1))}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-brand px-3.5 text-sm font-semibold text-brand-foreground outline-none",
                "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-8px_var(--brand)]",
                "transition-[background-color,transform] duration-150 hover:bg-brand/92 motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/30"
              )}
            >
              {isLast ? (
                <>
                  {labels.done} <Check className="size-4" />
                </>
              ) : (
                <>
                  {labels.next} <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>
        {showProgress && total > 1 && !isLast && (
          <button
            type="button"
            onClick={() => finish(false)}
            className="mt-3 w-full cursor-pointer rounded-md text-center text-[12.5px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
          >
            {labels.skip}
          </button>
        )}
      </div>

      <span className="sr-only" aria-live="polite">
        {`${labels.step(index + 1, total)}${titleText ? `: ${titleText}` : ""}`}
      </span>
    </div>,
    document.body
  )
}
