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

/** Easing morbido in uscita (expo): parte veloce e rallenta con eleganza verso il valore finale. */
const CSS = `@keyframes prompto-ticker-settle{0%{text-shadow:0 0 0 transparent}35%{text-shadow:0 0 18px color-mix(in oklch,var(--brand) 55%,transparent)}100%{text-shadow:0 0 0 transparent}}`

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

export type NumberTickerFormat = "number" | "currency" | "percent"

export interface NumberTickerProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Valore finale. Con `format="percent"` esprimilo in punti percentuali (42 → 42%). */
  value: number
  /** Valore di partenza (default 0). */
  from?: number
  /** Durata dell'animazione in ms (default 1800). */
  duration?: number
  /** Ritardo prima di partire in ms (default 0). */
  delay?: number
  format?: NumberTickerFormat
  /** Valuta ISO 4217 per `format="currency"` (default EUR). */
  currency?: string
  /** Numero fisso di decimali. Di default 0 (2 per le valute con decimali nel valore). */
  decimals?: number
  /** Locale per Intl.NumberFormat (default it-IT). */
  locale?: string
  /** Opzioni extra di Intl.NumberFormat, unite a quelle derivate da `format`. */
  formatOptions?: Intl.NumberFormatOptions
  /** Testo prima e dopo il numero (es. "+" o " utenti"). */
  prefix?: string
  suffix?: string
  /** Se false, riparte ogni volta che rientra in vista (default true). */
  once?: boolean
  /** A fine conteggio il numero emette un breve bagliore violet (default false). */
  glow?: boolean
}

export function NumberTicker({
  value,
  from = 0,
  duration = 1800,
  delay = 0,
  format = "number",
  currency = "EUR",
  decimals,
  locale = "it-IT",
  formatOptions,
  prefix = "",
  suffix = "",
  once = true,
  glow = false,
  className,
  ...props
}: NumberTickerProps) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const root = React.useRef<HTMLSpanElement>(null)
  const current = React.useRef(from)
  const [inView, setInView] = React.useState(false)
  const reduced = useReducedMotion()

  const formatter = React.useMemo(() => {
    const d = decimals ?? (format === "currency" && !Number.isInteger(value) ? 2 : 0)
    const base: Intl.NumberFormatOptions =
      format === "currency" ? { style: "currency", currency } : format === "percent" ? { style: "percent" } : {}
    return new Intl.NumberFormat(locale, { ...base, minimumFractionDigits: d, maximumFractionDigits: d, ...formatOptions })
  }, [decimals, format, currency, locale, formatOptions, value])

  const render = React.useCallback(
    (n: number) => prefix + formatter.format(format === "percent" ? n / 100 : n) + suffix,
    [formatter, format, prefix, suffix]
  )

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
          root.current?.removeAttribute("data-settled")
          current.current = from
          el.textContent = render(from)
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, from, render])

  React.useEffect(() => {
    const el = ref.current
    if (!el || !inView) return
    if (reduced) {
      current.current = value
      el.textContent = render(value)
      return
    }
    const start = current.current
    root.current?.removeAttribute("data-settled")
    let raf = 0
    let t0 = 0
    const tick = (now: number) => {
      if (!t0) t0 = now
      const p = Math.min(1, Math.max(0, now - t0 - delay) / duration)
      const n = start + (value - start) * easeOutExpo(p)
      current.current = n
      el.textContent = render(n)
      if (p < 1) raf = requestAnimationFrame(tick)
      else root.current?.setAttribute("data-settled", "")
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration, delay, reduced, render])

  return (
    <span
      ref={root}
      data-slot="number-ticker"
      className={cn(
        "inline-block tabular-nums tracking-tight",
        glow && "motion-safe:data-settled:animate-[prompto-ticker-settle_1.1s_ease-out]",
        className
      )}
      {...props}
    >
      {glow && <style href="prompto-number-ticker" precedence="prompto">{CSS}</style>}
      <span ref={ref} aria-hidden="true">
        {render(from)}
      </span>
      <span className="sr-only">{render(value)}</span>
    </span>
  )
}
