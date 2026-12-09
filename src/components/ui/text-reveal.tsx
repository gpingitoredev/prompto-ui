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

type Tag = "p" | "h1" | "h2" | "h3" | "h4" | "span" | "div" | "blockquote"

export interface TextRevealProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Testo da rivelare parola per parola. */
  text: string
  /** Elemento HTML da usare (default "p"). */
  as?: Tag
  /** Parole da evidenziare con il colore brand e un segno violet tenue (confronto senza punteggiatura, case-insensitive). */
  highlight?: string[]
  /** Ritardo iniziale in ms (default 0). */
  delay?: number
  /** Ritardo tra una parola e la successiva in ms (default 55). */
  stagger?: number
  /** Durata della transizione di ogni parola in ms (default 700). */
  duration?: number
  /** Se false, nasconde di nuovo il testo quando esce dalla vista (default true). */
  once?: boolean
}

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")

/** Testo che compare parola per parola (sfocatura + dissolvenza + leggera salita) quando entra in vista. */
export function TextReveal({
  text,
  as: Comp = "p",
  highlight = [],
  delay = 0,
  stagger = 55,
  duration = 700,
  once = true,
  className,
  ...props
}: TextRevealProps) {
  const ref = React.useRef<HTMLElement>(null)
  const [visible, setVisible] = React.useState(false)
  const reduced = useReducedMotion()
  const words = text.split(/\s+/).filter(Boolean)
  const marks = new Set(highlight.map(clean))

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          if (once) io.disconnect()
        } else if (!once) setVisible(false)
      },
      { threshold: 0.3, rootMargin: "0px 0px -8% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once])

  const shown = visible || reduced

  return React.createElement(
    Comp,
    { ref, "data-slot": "text-reveal", "data-state": shown ? "visible" : "hidden", className: cn(className), ...props },
    <span className="sr-only">{text}</span>,
    <span aria-hidden="true">
      {words.map((w, i) => {
        const marked = marks.has(clean(w))
        const wordDelay = delay + i * stagger
        // Le parole evidenziate ricevono anche un segno violet tenue che si disegna da sinistra.
        const marker: React.CSSProperties | undefined = marked
          ? {
              backgroundImage: "linear-gradient(color-mix(in oklch, var(--brand) 18%, transparent), color-mix(in oklch, var(--brand) 18%, transparent))",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "0 88%",
              backgroundSize: shown || reduced ? "100% 0.32em" : "0% 0.32em",
            }
          : undefined
        return (
          <React.Fragment key={i}>
            <span
              className={cn("inline-block", marked && "rounded-[2px] text-brand")}
              style={
                reduced
                  ? marker
                  : {
                      ...marker,
                      opacity: shown ? 1 : 0,
                      filter: shown ? "blur(0)" : "blur(8px)",
                      transform: shown ? "none" : "translateY(0.35em)",
                      transition: `opacity ${duration}ms ease-out, filter ${duration}ms ease-out, transform ${duration}ms cubic-bezier(0.22,1,0.36,1), background-size ${duration}ms cubic-bezier(0.22,1,0.36,1)`,
                      transitionDelay: shown
                        ? `${wordDelay}ms, ${wordDelay}ms, ${wordDelay}ms, ${wordDelay + duration * 0.6}ms`
                        : "0ms",
                    }
              }
            >
              {w}
            </span>
            {i < words.length - 1 && " "}
          </React.Fragment>
        )
      })}
    </span>
  )
}
