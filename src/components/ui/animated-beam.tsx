import * as React from "react"
import { cn } from "@/lib/utils"

const REDUCED = "(prefers-reduced-motion: reduce)"
function useReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(REDUCED)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia(REDUCED).matches,
    () => false
  )
}

export interface AnimatedBeamProps extends Omit<React.ComponentProps<"svg">, "ref"> {
  /** Contenitore `relative` dentro cui si trovano i due elementi: il beam vi si sovrappone. */
  containerRef: React.RefObject<HTMLElement | null>
  fromRef: React.RefObject<HTMLElement | null>
  toRef: React.RefObject<HTMLElement | null>
  /** Curvatura in px: positiva verso l'alto, negativa verso il basso (default 0 = linea dritta). */
  curvature?: number
  /** Il bagliore scorre da `to` verso `from`. */
  reverse?: boolean
  /** Durata di un passaggio in secondi (default 4). */
  duration?: number
  /** Ritardo iniziale in secondi (default 0). */
  delay?: number
  /** Spessore della linea in px (default 2). */
  pathWidth?: number
  /** Opacità della linea di base (default 0.15). */
  pathOpacity?: number
  /** Colori del bagliore (default violet chiaro → violet brand). */
  gradientStartColor?: string
  gradientStopColor?: string
  /** Offset dei punti di aggancio rispetto al centro degli elementi. */
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
  /** Alone luminoso morbido attorno al bagliore (default true). */
  glow?: boolean
}

type Geometry = { w: number; h: number; d: string; sx: number; sy: number; ex: number; ey: number }

/**
 * Linea curva SVG che collega due elementi e su cui scorre un bagliore a gradiente.
 * Si ricalcola con ResizeObserver; l'animazione usa requestAnimationFrame ed è in pausa fuori vista.
 */
export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  duration = 4,
  delay = 0,
  pathWidth = 2,
  pathOpacity = 0.15,
  gradientStartColor = "color-mix(in oklch, var(--brand) 35%, white)",
  gradientStopColor = "var(--brand)",
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
  glow = true,
  className,
  ...props
}: AnimatedBeamProps) {
  const id = "beam-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [geo, setGeo] = React.useState<Geometry | null>(null)
  const gradientRef = React.useRef<SVGLinearGradientElement>(null)
  const svgRef = React.useRef<SVGSVGElement>(null)
  const reduced = useReducedMotion()

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () => {
      const from = fromRef.current
      const to = toRef.current
      if (!from || !to) return
      const c = container.getBoundingClientRect()
      const a = from.getBoundingClientRect()
      const b = to.getBoundingClientRect()
      const sx = a.left - c.left + a.width / 2 + startXOffset
      const sy = a.top - c.top + a.height / 2 + startYOffset
      const ex = b.left - c.left + b.width / 2 + endXOffset
      const ey = b.top - c.top + b.height / 2 + endYOffset
      const cy = (sy + ey) / 2 - curvature
      setGeo({ w: c.width, h: c.height, sx, sy, ex, ey, d: `M ${sx},${sy} Q ${(sx + ex) / 2},${cy} ${ex},${ey}` })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(container)
    if (fromRef.current) ro.observe(fromRef.current)
    if (toRef.current) ro.observe(toRef.current)
    return () => ro.disconnect()
  }, [containerRef, fromRef, toRef, curvature, startXOffset, startYOffset, endXOffset, endYOffset])

  React.useEffect(() => {
    const g = gradientRef.current
    const svg = svgRef.current
    if (!g || !svg || !geo || reduced) return
    const { sx, sy, ex, ey } = geo
    const [x0, y0, x1, y1] = reverse ? [ex, ey, sx, sy] : [sx, sy, ex, ey]
    const band = 0.35 // lunghezza del bagliore, in frazione del percorso
    let raf = 0
    let t0 = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(tick)
    })
    const tick = (now: number) => {
      if (!visible) return
      if (!t0) t0 = now
      const elapsed = (now - t0) / 1000 - delay
      const p = elapsed < 0 ? 0 : (elapsed % duration) / duration
      // la testa va da 0 a 1 + band, così il bagliore entra ed esce completamente
      const head = p * (1 + band)
      const tail = head - band
      g.setAttribute("x1", String(x0 + (x1 - x0) * tail))
      g.setAttribute("y1", String(y0 + (y1 - y0) * tail))
      g.setAttribute("x2", String(x0 + (x1 - x0) * head))
      g.setAttribute("y2", String(y0 + (y1 - y0) * head))
      raf = requestAnimationFrame(tick)
    }
    io.observe(svg)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [geo, reduced, reverse, duration, delay])

  if (!geo) return null

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-slot="animated-beam"
      width={geo.w}
      height={geo.h}
      viewBox={`0 0 ${geo.w} ${geo.h}`}
      fill="none"
      className={cn("pointer-events-none absolute top-0 left-0 overflow-visible", className)}
      {...props}
    >
      <path d={geo.d} stroke="currentColor" strokeWidth={pathWidth} strokeOpacity={pathOpacity} strokeLinecap="round" className="text-foreground" />
      {glow && !reduced && (
        <path
          d={geo.d}
          stroke={`url(#${id})`}
          strokeWidth={pathWidth * 4}
          strokeLinecap="round"
          filter={`url(#${id}-glow)`}
          opacity={0.45}
        />
      )}
      <path
        d={geo.d}
        stroke={`url(#${id})`}
        strokeWidth={pathWidth}
        strokeLinecap="round"
        style={reduced ? { opacity: 0.55 } : undefined}
      />
      <defs>
        {glow && (
          <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={pathWidth * 1.5} />
          </filter>
        )}
        <linearGradient
          ref={gradientRef}
          id={id}
          gradientUnits="userSpaceOnUse"
          {...(reduced
            ? { x1: geo.sx, y1: geo.sy, x2: geo.ex, y2: geo.ey }
            : { x1: geo.sx, y1: geo.sy, x2: geo.sx, y2: geo.sy })}
        >
          <stop offset="0" style={{ stopColor: gradientStartColor, stopOpacity: 0 }} />
          <stop offset="0.35" style={{ stopColor: gradientStartColor }} />
          <stop offset="0.8" style={{ stopColor: gradientStopColor }} />
          <stop offset="1" style={{ stopColor: gradientStopColor, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
    </svg>
  )
}
