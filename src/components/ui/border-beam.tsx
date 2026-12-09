import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-border-beam{from{offset-distance:0%}to{offset-distance:100%}}`

export interface BorderBeamProps extends React.ComponentProps<"div"> {
  /** Lunghezza del raggio in px (default 80). */
  size?: number
  /** Durata di un giro completo in secondi (default 7). */
  duration?: number
  /** Ritardo iniziale in secondi (default 0). Usa valori negativi per far partire più raggi sfasati. */
  delay?: number
  /** Spessore del bordo luminoso in px (default 1.5). */
  borderWidth?: number
  /** Colori del raggio, dalla coda alla testa (default: violet chiaro → violet brand). */
  colorFrom?: string
  colorTo?: string
  /** Percorre il bordo in senso antiorario. */
  reverse?: boolean
}

/**
 * Raggio di luce che percorre il bordo del contenitore genitore (che deve essere `relative`
 * e avere un border-radius). Puramente decorativo: aria-hidden e senza eventi del puntatore.
 */
export function BorderBeam({
  size = 80,
  duration = 7,
  delay = 0,
  borderWidth = 1.5,
  colorFrom = "color-mix(in oklch, var(--brand) 40%, white)",
  colorTo = "var(--brand)",
  reverse = false,
  className,
  style,
  ...props
}: BorderBeamProps) {
  return (
    <>
      <style href="prompto-border-beam" precedence="prompto">{CSS}</style>
      <div
        aria-hidden="true"
        data-slot="border-beam"
        className={cn("pointer-events-none absolute inset-0 rounded-[inherit] border-transparent motion-reduce:hidden", className)}
        style={{
          borderWidth,
          borderStyle: "solid",
          // Due strati opachi (padding-box e border-box) in esclusione: resta visibile solo l'anello del bordo.
          maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
          maskClip: "padding-box, border-box",
          maskComposite: "exclude",
          ...style,
        }}
        {...props}
      >
        <div
          className="absolute aspect-square"
          style={{
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            offsetAnchor: "90% 50%",
            background: `linear-gradient(to left, ${colorTo}, ${colorFrom} 45%, transparent)`,
            filter: `drop-shadow(0 0 6px ${colorTo})`,
            animation: `prompto-border-beam ${duration}s linear ${delay}s infinite${reverse ? " reverse" : ""}`,
          }}
        />
      </div>
    </>
  )
}
