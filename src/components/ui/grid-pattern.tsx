import * as React from "react"
import { cn } from "@/lib/utils"

export type PatternFade = "none" | "radial" | "top" | "bottom" | "edges"

const patternFades: Record<PatternFade, string | undefined> = {
  none: undefined,
  radial: "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 100%)",
  top: "linear-gradient(to bottom, #000 0%, transparent 85%)",
  bottom: "linear-gradient(to top, #000 0%, transparent 85%)",
  edges: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 90%)",
}

export interface GridPatternProps extends Omit<React.ComponentProps<"svg">, "x" | "y"> {
  /** Lato della cella in px (default 40). */
  width?: number
  height?: number
  /** Offset del pattern in px (default -1 per allineare le linee al bordo). */
  x?: number
  y?: number
  /** Linee tratteggiate, es. "4 2". */
  strokeDasharray?: string
  /** Celle da evidenziare, come coppie [colonna, riga]. */
  squares?: Array<[number, number]>
  /** Sfumatura applicata con mask-image (default "radial"). */
  fade?: PatternFade
  /** Le celle evidenziate si accendono e spengono lentamente, sfasate (rispetta prefers-reduced-motion). */
  animated?: boolean
}

const CSS = `@keyframes prompto-grid-cell{0%,100%{opacity:.35}50%{opacity:1}}`

/** Sfondo decorativo a griglia in SVG. Va dentro un contenitore `relative`. */
export function GridPattern({
  width = 40,
  height = 40,
  x = -1,
  y = -1,
  strokeDasharray = "0",
  squares,
  fade = "radial",
  animated = false,
  className,
  style,
  ...props
}: GridPatternProps) {
  const id = "grid-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  return (
    <>
      {animated && squares && <style href="prompto-grid-pattern" precedence="prompto">{CSS}</style>}
      <svg
        aria-hidden="true"
        data-slot="grid-pattern"
        className={cn("pointer-events-none absolute inset-0 size-full fill-foreground/[0.035] stroke-foreground/[0.09]", className)}
        style={{ maskImage: patternFades[fade], ...style }}
        {...props}
      >
        <defs>
          <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x={x} y={y}>
            <path d={`M.5 ${height}V.5H${width}`} fill="none" strokeDasharray={strokeDasharray} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
        {squares && (
          <svg x={x} y={y} className="overflow-visible">
            {squares.map(([sx, sy], i) => (
              <rect
                key={`${sx}-${sy}`}
                strokeWidth="0"
                rx={Math.min(4, width / 10)}
                width={width - 1}
                height={height - 1}
                x={sx * width + 1}
                y={sy * height + 1}
                className={animated ? "motion-safe:animate-[prompto-grid-cell_4s_ease-in-out_infinite]" : undefined}
                style={animated ? { animationDelay: `${(i * 0.9) % 4}s` } : undefined}
              />
            ))}
          </svg>
        )}
      </svg>
    </>
  )
}
