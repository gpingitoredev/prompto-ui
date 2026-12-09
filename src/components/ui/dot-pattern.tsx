import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-dot-glow{0%,100%{opacity:.15}50%{opacity:1}}`

const fades = {
  none: undefined,
  radial: "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 100%)",
  top: "linear-gradient(to bottom, #000 0%, transparent 85%)",
  bottom: "linear-gradient(to top, #000 0%, transparent 85%)",
  edges: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 90%)",
} as const

export interface DotPatternProps extends Omit<React.ComponentProps<"svg">, "x" | "y"> {
  /** Passo della griglia di punti in px (default 16). */
  width?: number
  height?: number
  x?: number
  y?: number
  /** Raggio dei punti in px (default 1). */
  radius?: number
  /** Punti accesi in violet che pulsano lentamente, come coppie [colonna, riga]. */
  glow?: Array<[number, number]>
  /** Sfumatura applicata con mask-image (default "radial"). */
  fade?: keyof typeof fades
}

/** Sfondo decorativo a punti in SVG. Va dentro un contenitore `relative`. */
export function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  radius = 1,
  glow,
  fade = "radial",
  className,
  style,
  ...props
}: DotPatternProps) {
  const id = "dots-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <>
      {glow && <style href="prompto-dot-pattern" precedence="prompto">{CSS}</style>}
      <svg
        aria-hidden="true"
        data-slot="dot-pattern"
        className={cn("pointer-events-none absolute inset-0 size-full fill-foreground/20", className)}
        style={{ maskImage: fades[fade], ...style }}
        {...props}
      >
        <defs>
          <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x={x} y={y}>
            <circle cx={width / 2} cy={height / 2} r={radius} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
        {glow?.map(([cx, cy], i) => {
          const px = x + cx * width + width / 2
          const py = y + cy * height + height / 2
          return (
            <g
              key={`${cx}-${cy}`}
              className="opacity-60 motion-safe:animate-[prompto-dot-glow_3.2s_ease-in-out_infinite]"
              style={{ animationDelay: `${(i * 0.73) % 3.2}s` }}
            >
              {/* alone morbido + punto acceso: il violet è luce, non riempimento */}
              <circle cx={px} cy={py} r={radius * 5} className="fill-brand/15" />
              <circle cx={px} cy={py} r={radius * 1.8} className="fill-brand" style={{ filter: "drop-shadow(0 0 3px var(--brand))" }} />
            </g>
          )
        })}
      </svg>
    </>
  )
}
