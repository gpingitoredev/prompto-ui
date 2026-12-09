import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-marquee-x{from{transform:translateX(0)}to{transform:translateX(calc(-100% - var(--marquee-gap)))}}
@keyframes prompto-marquee-y{from{transform:translateY(0)}to{transform:translateY(calc(-100% - var(--marquee-gap)))}}`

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

export interface MarqueeProps extends React.ComponentProps<"div"> {
  /** Scorrimento verticale invece che orizzontale. */
  vertical?: boolean
  /** Inverte la direzione. */
  reverse?: boolean
  /** Mette in pausa al passaggio del mouse (e quando un elemento interno ha il focus). Default true. */
  pauseOnHover?: boolean
  /** Durata di un giro completo in secondi: più basso = più veloce (default 30). */
  duration?: number
  /** Spazio tra gli elementi, valore CSS (default "2.5rem"). */
  gap?: string
  /** Quante copie del contenuto affiancare per riempire lo spazio (default 4). */
  repeat?: number
  /** Sfuma i bordi con una maschera (default true). */
  fade?: boolean
}

export function Marquee({
  vertical = false,
  reverse = false,
  pauseOnHover = true,
  duration = 30,
  gap = "2.5rem",
  repeat = 4,
  fade = true,
  className,
  style,
  children,
  ...props
}: MarqueeProps) {
  const reduced = useReducedMotion()
  const copies = reduced ? 1 : Math.max(2, repeat)
  const dir = vertical ? "to bottom" : "to right"

  return (
    <div
      data-slot="marquee"
      data-orientation={vertical ? "vertical" : "horizontal"}
      className={cn(
        "group/marquee flex [gap:var(--marquee-gap)]",
        vertical ? "flex-col overflow-hidden" : "flex-row overflow-hidden",
        // Movimento ridotto: niente scorrimento automatico, il contenuto diventa una fascia scorrevole a mano.
        reduced &&
          (vertical ? "snap-y overflow-y-auto" : "snap-x overflow-x-auto") +
            " rounded-xl outline-none [scrollbar-width:thin] focus-visible:ring-4 focus-visible:ring-brand/25",
        className
      )}
      style={
        {
          "--marquee-gap": gap,
          "--marquee-duration": `${duration}s`,
          ...(fade && {
            maskImage: `linear-gradient(${dir}, transparent, #000 12%, #000 88%, transparent)`,
          }),
          ...style,
        } as React.CSSProperties
      }
      tabIndex={reduced ? 0 : undefined}
      {...props}
    >
      <style href="prompto-marquee" precedence="prompto">{CSS}</style>
      {Array.from({ length: copies }, (_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 || undefined}
          inert={i > 0 || undefined}
          className={cn(
            "flex shrink-0 justify-around [gap:var(--marquee-gap)]",
            vertical ? "flex-col" : "flex-row",
            !reduced &&
              (vertical
                ? "animate-[prompto-marquee-y_var(--marquee-duration)_linear_infinite]"
                : "animate-[prompto-marquee-x_var(--marquee-duration)_linear_infinite]"),
            reduced && "*:snap-start",
            reverse && "[animation-direction:reverse]",
            pauseOnHover && "group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused]"
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
