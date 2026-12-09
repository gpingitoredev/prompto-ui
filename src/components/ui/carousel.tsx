import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Testi ───────────────────────── */

export interface CarouselLabels {
  /** aria-roledescription del contenitore. */
  carousel: string
  /** aria-roledescription delle slide. */
  slide: string
  previous: string
  next: string
  goTo: (index: number) => string
  slideOf: (index: number, total: number) => string
  pause: string
  play: string
  slides: string
}

export const carouselLabelsIt: CarouselLabels = {
  carousel: "carosello",
  slide: "slide",
  previous: "Slide precedente",
  next: "Slide successiva",
  goTo: (i) => `Vai alla slide ${i}`,
  slideOf: (i, n) => `${i} di ${n}`,
  pause: "Metti in pausa lo scorrimento automatico",
  play: "Avvia lo scorrimento automatico",
  slides: "Scegli una slide",
}

/* ───────────────────────── Contesto ───────────────────────── */

export type CarouselOrientation = "horizontal" | "vertical"

type CarouselContextValue = {
  orientation: CarouselOrientation
  index: number
  count: number
  loop: boolean
  canPrev: boolean
  canNext: boolean
  scrollTo: (index: number, opts?: { smooth?: boolean; announce?: boolean }) => void
  prev: () => void
  next: () => void
  contentRef: React.RefObject<HTMLDivElement | null>
  remeasure: () => void
  /** Indice della posizione di snap più vicina allo scroll attuale. */
  nearestIndex: () => number
  autoplay: number | false
  playing: boolean
  setPlaying: (v: boolean) => void
  paused: boolean
  labels: CarouselLabels
  contentId: string
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

export function useCarousel() {
  const ctx = React.useContext(CarouselContext)
  if (!ctx) throw new Error("I componenti Carousel vanno usati dentro <Carousel>")
  return ctx
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

/* ───────────────────────── Carousel ───────────────────────── */

export interface CarouselProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  orientation?: CarouselOrientation
  /** Dopo l'ultima slide torna alla prima (e viceversa). Default false. */
  loop?: boolean
  /** Avanzamento automatico ogni N ms; `false` per disattivarlo. Si ferma con prefers-reduced-motion. */
  autoplay?: number | false
  /** Slide iniziale. Default 0. */
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  labels?: Partial<CarouselLabels>
}

export function Carousel({
  orientation = "horizontal",
  loop = false,
  autoplay = false,
  defaultIndex = 0,
  onIndexChange,
  labels,
  className,
  children,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: CarouselProps) {
  const l = { ...carouselLabelsIt, ...labels }
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const snaps = React.useRef<number[]>([])
  const [count, setCount] = React.useState(0)
  const [index, setIndex] = React.useState(defaultIndex)
  const indexRef = React.useRef(index)
  indexRef.current = index
  const [playing, setPlaying] = React.useState(() => autoplay !== false)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)
  const [announce, setAnnounce] = React.useState("")
  const onIndexChangeRef = React.useRef(onIndexChange)
  onIndexChangeRef.current = onIndexChange
  const id = React.useId()
  const vertical = orientation === "vertical"

  const measure = React.useCallback(() => {
    const el = contentRef.current
    if (!el) return
    const items = Array.from(el.querySelectorAll<HTMLElement>(":scope > [data-slot=carousel-item]"))
    const max = vertical ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth
    const cs = getComputedStyle(el)
    const pad = parseFloat(vertical ? cs.scrollPaddingTop : cs.scrollPaddingLeft) || 0
    const list: number[] = []
    for (const item of items) {
      const pos = Math.min(Math.max(0, (vertical ? item.offsetTop : item.offsetLeft) - pad), Math.max(0, max))
      if (!list.some((p) => Math.abs(p - pos) < 2)) list.push(pos)
    }
    snaps.current = list.length ? list : [0]
    setCount(snaps.current.length)
  }, [vertical])

  const readIndex = React.useCallback(() => {
    const el = contentRef.current
    if (!el) return 0
    const pos = vertical ? el.scrollTop : Math.abs(el.scrollLeft)
    let best = 0
    snaps.current.forEach((p, i) => {
      if (Math.abs(p - pos) < Math.abs(snaps.current[best] - pos)) best = i
    })
    return best
  }, [vertical])

  // Misura al montaggio e quando cambiano dimensioni o figli
  React.useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return
    measure()
    if (defaultIndex > 0) {
      const pos = snaps.current[Math.min(defaultIndex, snaps.current.length - 1)] ?? 0
      if (vertical) el.scrollTop = pos
      else el.scrollLeft = getComputedStyle(el).direction === "rtl" ? -pos : pos
    }
    const ro = new ResizeObserver(() => measure())
    ro.observe(el)
    const mo = new MutationObserver(() => measure())
    mo.observe(el, { childList: true })
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure])

  // Indice corrente dallo scroll (copre swipe, trackpad, tastiera nativa)
  React.useEffect(() => {
    const el = contentRef.current
    if (!el) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const next = readIndex()
        if (next !== indexRef.current) {
          setIndex(next)
          onIndexChangeRef.current?.(next)
        }
      })
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("scroll", onScroll)
    }
  }, [readIndex])

  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(!!mq?.matches)
    sync()
    mq?.addEventListener("change", sync)
    const vis = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", vis)
    return () => {
      mq?.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", vis)
    }
  }, [])

  const scrollTo = React.useCallback(
    (target: number, opts: { smooth?: boolean; announce?: boolean } = {}) => {
      const el = contentRef.current
      const total = snaps.current.length
      if (!el || total === 0) return
      const i = Math.max(0, Math.min(total - 1, target))
      const pos = snaps.current[i]
      const rtl = !vertical && getComputedStyle(el).direction === "rtl"
      const behavior: ScrollBehavior = opts.smooth === false || prefersReducedMotion() ? "auto" : "smooth"
      el.scrollTo(vertical ? { top: pos, behavior } : { left: rtl ? -pos : pos, behavior })
      if (i !== indexRef.current) {
        setIndex(i)
        onIndexChangeRef.current?.(i)
      }
      if (opts.announce !== false) setAnnounce(l.slideOf(i + 1, total))
    },
    [vertical, l]
  )

  const canPrev = loop ? count > 1 : index > 0
  const canNext = loop ? count > 1 : index < count - 1
  const prev = React.useCallback(() => {
    const i = indexRef.current
    scrollTo(i > 0 ? i - 1 : loop ? snaps.current.length - 1 : 0)
  }, [loop, scrollTo])
  const next = React.useCallback(
    (announceIt = true) => {
      const i = indexRef.current
      const last = snaps.current.length - 1
      scrollTo(i < last ? i + 1 : loop || !announceIt ? 0 : last, { announce: announceIt })
    },
    [loop, scrollTo]
  )

  // Autoplay: progresso guidato da rAF e pubblicato come variabile CSS (--carousel-progress)
  const paused = !playing || hovered || focused || hidden || reduced
  const active = autoplay !== false && count > 1
  React.useEffect(() => {
    const root = rootRef.current
    if (!active || !root) return
    let elapsed = 0
    let last = performance.now()
    let frame = 0
    root.style.setProperty("--carousel-progress", "0")
    const tick = (now: number) => {
      const dt = now - last
      last = now
      if (!paused) {
        elapsed += dt
        root.style.setProperty("--carousel-progress", String(Math.min(1, elapsed / (autoplay as number))))
        if (elapsed >= (autoplay as number)) {
          elapsed = 0
          next(false)
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, paused, autoplay, next, index])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    const t = e.target as HTMLElement
    if (t.closest("input,textarea,select,[contenteditable=true]")) return
    const back = vertical ? "ArrowUp" : "ArrowLeft"
    const fwd = vertical ? "ArrowDown" : "ArrowRight"
    if (e.key === back || e.key === fwd || e.key === "Home" || e.key === "End") {
      if (t.closest("[role=tablist]") && (e.key === "Home" || e.key === "End")) return
      e.preventDefault()
      if (e.key === back) prev()
      else if (e.key === fwd) next()
      else scrollTo(e.key === "Home" ? 0 : snaps.current.length - 1)
    }
  }

  const ctx: CarouselContextValue = {
    orientation,
    index,
    count,
    loop,
    canPrev,
    canNext,
    scrollTo,
    prev,
    next: () => next(),
    contentRef,
    remeasure: measure,
    nearestIndex: readIndex,
    autoplay: active ? (autoplay as number) : false,
    playing,
    setPlaying,
    paused,
    labels: l,
    contentId: `${id}-content`,
  }

  return (
    <CarouselContext.Provider value={ctx}>
      <div
        ref={rootRef}
        role="region"
        aria-roledescription={l.carousel}
        data-slot="carousel"
        data-orientation={orientation}
        data-autoplay={active ? (paused ? "paused" : "playing") : undefined}
        onKeyDown={handleKeyDown}
        onPointerEnter={(e) => {
          onPointerEnter?.(e)
          if (e.pointerType === "mouse") setHovered(true)
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          setHovered(false)
        }}
        onFocus={(e) => {
          onFocus?.(e)
          if ((e.target as HTMLElement).matches(":focus-visible")) setFocused(true)
        }}
        onBlur={(e) => {
          onBlur?.(e)
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
        }}
        className={cn("group/carousel relative", className)}
        {...props}
      >
        {children}
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {announce}
        </span>
      </div>
    </CarouselContext.Provider>
  )
}

/* ───────────────────────── Contenuto e slide ───────────────────────── */

export interface CarouselContentProps extends React.ComponentProps<"div"> {
  /** Sfuma i bordi del contenuto per suggerire che c'è altro. Default false. */
  fade?: boolean
}

export function CarouselContent({ fade = false, className, onPointerDown, ...props }: CarouselContentProps) {
  const ctx = useCarousel()
  const vertical = ctx.orientation === "vertical"
  const [dragging, setDragging] = React.useState(false)

  // Trascinamento col mouse con inerzia (il touch usa lo scroll nativo)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e)
    if (e.defaultPrevented || e.pointerType !== "mouse" || e.button !== 0 || ctx.count < 2) return
    if ((e.target as HTMLElement).closest("button,a,input,textarea,select,[data-no-drag]")) return
    const el = e.currentTarget
    const start = vertical ? e.clientY : e.clientX
    const startScroll = vertical ? el.scrollTop : el.scrollLeft
    const startIndex = ctx.nearestIndex()
    let lastPos = start
    let lastTime = performance.now()
    let velocity = 0
    let moved = false
    const move = (ev: PointerEvent) => {
      const pos = vertical ? ev.clientY : ev.clientX
      if (!moved && Math.abs(pos - start) < 4) return
      if (!moved) {
        moved = true
        el.setPointerCapture(ev.pointerId)
        setDragging(true)
      }
      const now = performance.now()
      velocity = (pos - lastPos) / Math.max(1, now - lastTime)
      lastPos = pos
      lastTime = now
      if (vertical) el.scrollTop = startScroll - (pos - start)
      else el.scrollLeft = startScroll - (pos - start)
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      if (!moved) return
      setDragging(false)
      // Evita che il rilascio diventi un clic su un link nella slide
      const block = (ce: MouseEvent) => {
        ce.preventDefault()
        ce.stopPropagation()
      }
      el.addEventListener("click", block, { capture: true, once: true })
      window.setTimeout(() => el.removeEventListener("click", block, { capture: true }), 0)
      // Un colpo rapido porta alla slide successiva/precedente rispetto a quella di partenza
      const nearest = ctx.nearestIndex()
      const flick = Math.abs(velocity) > 0.35
      let target = flick ? startIndex + (velocity < 0 ? 1 : -1) : nearest
      if (ctx.loop) target = (target + ctx.count) % ctx.count
      ctx.scrollTo(target)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  return (
    <div
      ref={ctx.contentRef}
      id={ctx.contentId}
      tabIndex={0}
      aria-live={ctx.autoplay && !ctx.paused ? "off" : "polite"}
      aria-atomic="false"
      data-slot="carousel-content"
      data-dragging={dragging ? "" : undefined}
      onPointerDown={handlePointerDown}
      className={cn(
        "relative flex overscroll-x-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        "rounded-2xl focus-visible:ring-4 focus-visible:ring-brand/25",
        vertical ? "h-full flex-col snap-y snap-mandatory overflow-y-auto" : "snap-x snap-mandatory overflow-x-auto",
        "cursor-grab data-[dragging]:cursor-grabbing data-[dragging]:snap-none data-[dragging]:select-none [&[data-dragging]_*]:pointer-events-none",
        fade &&
          (vertical
            ? "[mask-image:linear-gradient(to_bottom,transparent,black_6%,black_94%,transparent)]"
            : "[mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"),
        className
      )}
      {...props}
    />
  )
}

export interface CarouselItemProps extends React.ComponentProps<"div"> {
  /** Indice (0-based) usato per l'etichetta accessibile; calcolato in automatico se omesso. */
  index?: number
}

export function CarouselItem({ index: indexProp, className, ...props }: CarouselItemProps) {
  const ctx = useCarousel()
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [position, setPosition] = React.useState<number | null>(indexProp ?? null)
  React.useLayoutEffect(() => {
    if (indexProp !== undefined) return setPosition(indexProp)
    const el = ref.current
    if (!el?.parentElement) return
    setPosition(Array.from(el.parentElement.children).filter((c) => (c as HTMLElement).dataset.slot === "carousel-item").indexOf(el))
  }, [indexProp, ctx.count])
  const total = ref.current?.parentElement?.querySelectorAll(":scope > [data-slot=carousel-item]").length ?? ctx.count
  const current = position === ctx.index
  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription={ctx.labels.slide}
      aria-label={position !== null ? ctx.labels.slideOf(position + 1, total) : undefined}
      data-slot="carousel-item"
      data-current={current ? "" : undefined}
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full snap-start",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── Navigazione ───────────────────────── */

const navButton = cn(
  "absolute z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground outline-none",
  "bg-background/85 backdrop-blur-md shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.6),0_1px_2px_rgb(0_0_0/0.06),0_8px_20px_-8px_rgb(0_0_0/0.25)]",
  "dark:bg-card/85 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_8px_20px_-8px_rgb(0_0_0/0.6)]",
  "transition-[opacity,transform,background-color,color] duration-200 ease-out hover:bg-background hover:text-brand motion-safe:active:scale-[0.94]",
  "focus-visible:ring-4 focus-visible:ring-brand/25",
  "disabled:pointer-events-none disabled:opacity-0 disabled:scale-90"
)

export function CarouselPrevious({ className, onClick, ...props }: React.ComponentProps<"button">) {
  const ctx = useCarousel()
  const vertical = ctx.orientation === "vertical"
  return (
    <button
      type="button"
      data-slot="carousel-previous"
      aria-controls={ctx.contentId}
      aria-label={ctx.labels.previous}
      disabled={!ctx.canPrev}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.prev()
      }}
      className={cn(navButton, vertical ? "top-3 left-1/2 -translate-x-1/2 rotate-90" : "top-1/2 left-3 -translate-y-1/2", className)}
      {...props}
    >
      <ChevronLeftIcon className="size-4" aria-hidden="true" />
    </button>
  )
}

export function CarouselNext({ className, onClick, ...props }: React.ComponentProps<"button">) {
  const ctx = useCarousel()
  const vertical = ctx.orientation === "vertical"
  return (
    <button
      type="button"
      data-slot="carousel-next"
      aria-controls={ctx.contentId}
      aria-label={ctx.labels.next}
      disabled={!ctx.canNext}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.next()
      }}
      className={cn(navButton, vertical ? "bottom-3 left-1/2 -translate-x-1/2 rotate-90" : "top-1/2 right-3 -translate-y-1/2", className)}
      {...props}
    >
      <ChevronRightIcon className="size-4" aria-hidden="true" />
    </button>
  )
}

/** Indicatori a punti: il punto attivo si allunga e, con l'autoplay, si riempie col progresso. */
export function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const ctx = useCarousel()
  if (ctx.count < 2) return null
  return (
    <div role="group" aria-label={ctx.labels.slides} data-slot="carousel-dots" className={cn("flex items-center justify-center gap-1.5", className)} {...props}>
      {Array.from({ length: ctx.count }, (_, i) => {
        const current = i === ctx.index
        return (
          <button
            key={i}
            type="button"
            aria-label={ctx.labels.goTo(i + 1)}
            aria-current={current ? "true" : undefined}
            aria-controls={ctx.contentId}
            onClick={() => ctx.scrollTo(i)}
            className={cn(
              "relative h-2 cursor-pointer overflow-hidden rounded-full outline-none",
              "transition-[width,background-color] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
              "focus-visible:ring-4 focus-visible:ring-brand/25",
              "after:absolute after:-inset-2 after:content-['']",
              current ? "w-6 bg-brand/25 dark:bg-brand/35" : "w-2 bg-foreground/15 hover:bg-foreground/30"
            )}
          >
            {current && (
              <span
                aria-hidden="true"
                className={cn("absolute inset-0 origin-left rounded-full bg-brand", ctx.autoplay && "scale-x-[var(--carousel-progress,1)]")}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}

export interface CarouselThumbnailsProps extends React.ComponentProps<"div"> {
  /** Un nodo (di solito <img>) per ogni slide, nello stesso ordine. */
  children: React.ReactNode
}

/** Miniature cliccabili: la corrente ha l'anello brand, le altre sono attenuate. Scorre da sola nel suo contenitore. */
export function CarouselThumbnails({ className, children, ...props }: CarouselThumbnailsProps) {
  const ctx = useCarousel()
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const firstRun = React.useRef(true)
  const items = React.Children.toArray(children)

  // Mantiene visibile la miniatura corrente scorrendo solo questo contenitore (mai la pagina), non al montaggio
  React.useEffect(() => {
    const list = listRef.current
    if (firstRun.current) {
      firstRun.current = false
      return
    }
    if (!list) return
    const btn = list.children[ctx.index] as HTMLElement | undefined
    if (!btn) return
    const left = btn.offsetLeft - list.clientWidth / 2 + btn.clientWidth / 2
    list.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" })
  }, [ctx.index])

  return (
    <div
      ref={listRef}
      role="group"
      aria-label={ctx.labels.slides}
      data-slot="carousel-thumbnails"
      className={cn("relative flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}
      {...props}
    >
      {items.map((child, i) => {
        const current = i === ctx.index
        return (
          <button
            key={i}
            type="button"
            aria-label={ctx.labels.goTo(i + 1)}
            aria-current={current ? "true" : undefined}
            aria-controls={ctx.contentId}
            onClick={() => ctx.scrollTo(i)}
            className={cn(
              "relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-[10px] bg-muted outline-none",
              "transition-[opacity,box-shadow,transform] duration-200 ease-out motion-safe:active:scale-[0.97]",
              "[&>img]:size-full [&>img]:object-cover",
              current
                ? "opacity-100 shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--brand)]"
                : "opacity-55 shadow-[0_0_0_1px_var(--border)] hover:opacity-90",
              "focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_5px_color-mix(in_oklch,var(--brand)_45%,transparent)]"
            )}
          >
            {child}
          </button>
        )
      })}
    </div>
  )
}

/** Contatore "2 / 5" in cifre tabellari. */
export function CarouselCounter({ className, ...props }: React.ComponentProps<"div">) {
  const ctx = useCarousel()
  if (ctx.count === 0) return null
  return (
    <div data-slot="carousel-counter" aria-hidden="true" className={cn("font-mono text-xs text-muted-foreground tabular-nums", className)} {...props}>
      <span className="text-foreground">{String(ctx.index + 1).padStart(2, "0")}</span> / {String(ctx.count).padStart(2, "0")}
    </div>
  )
}

/** Pulsante play/pausa obbligatorio per l'autoplay (WCAG 2.2.2). */
export function CarouselAutoplayToggle({ className, onClick, ...props }: React.ComponentProps<"button">) {
  const ctx = useCarousel()
  if (!ctx.autoplay) return null
  return (
    <button
      type="button"
      data-slot="carousel-autoplay-toggle"
      aria-label={ctx.playing ? ctx.labels.pause : ctx.labels.play}
      aria-pressed={!ctx.playing}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.setPlaying(!ctx.playing)
      }}
      className={cn(
        "inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none",
        "transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.94]",
        "focus-visible:ring-4 focus-visible:ring-brand/25",
        className
      )}
      {...props}
    >
      {ctx.playing ? <PauseIcon className="size-3.5 fill-current" aria-hidden="true" /> : <PlayIcon className="size-3.5 fill-current" aria-hidden="true" />}
    </button>
  )
}
