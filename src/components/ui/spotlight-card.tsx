import * as React from "react"
import { cn } from "@/lib/utils"

export interface SpotlightCardProps extends React.ComponentProps<"div"> {
  /** Diametro dell'alone in px (default 360). */
  size?: number
  /** Intensità dell'alone sullo sfondo, 0–100 (default 12). */
  intensity?: number
}

/**
 * Card con alone violet che segue il puntatore: una luce morbida sullo sfondo e una più netta sul bordo.
 * La posizione è scritta in variabili CSS (--spot-x / --spot-y), quindi nessun re-render al movimento.
 */
export function SpotlightCard({
  size = 360,
  intensity = 12,
  className,
  style,
  children,
  onPointerMove,
  onFocus,
  ...props
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null)

  const place = (x: number, y: number) => {
    ref.current?.style.setProperty("--spot-x", `${x}px`)
    ref.current?.style.setProperty("--spot-y", `${y}px`)
  }

  return (
    <div
      ref={ref}
      data-slot="spotlight-card"
      onPointerMove={(e) => {
        onPointerMove?.(e)
        const r = e.currentTarget.getBoundingClientRect()
        place(e.clientX - r.left, e.clientY - r.top)
      }}
      onFocus={(e) => {
        onFocus?.(e)
        // Con la tastiera l'alone si accende al centro in alto.
        if (e.currentTarget.matches(":focus-within:not(:hover)")) place(e.currentTarget.offsetWidth / 2, 0)
      }}
      style={
        {
          "--spot-size": `${size}px`,
          "--spot-x": "50%",
          "--spot-y": "0px",
          "--spot-intensity": `${intensity}%`,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "group/spotlight relative isolate flex flex-col gap-6 rounded-2xl bg-card py-6 text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "transition-shadow duration-300 hover:shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_20px_44px_-18px_color-mix(in_oklch,var(--brand)_35%,rgb(0_0_0/0.2))]",
        // filo di luce sul bordo superiore
        "before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-[linear-gradient(to_right,transparent,rgb(255_255_255/0.9),transparent)] dark:before:bg-[linear-gradient(to_right,transparent,rgb(255_255_255/0.14),transparent)]",
        className
      )}
      {...props}
    >
      {/* Alone sullo sfondo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-focus-within/spotlight:opacity-100 group-hover/spotlight:opacity-100 motion-reduce:transition-none"
        style={{
          background:
            "radial-gradient(var(--spot-size) circle at var(--spot-x) var(--spot-y), color-mix(in oklch, var(--brand) var(--spot-intensity), transparent), transparent 70%)",
        }}
      />
      {/* Alone sul bordo: stesso gradiente, visibile solo nella fascia di 1px del bordo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px z-10 rounded-[inherit] border border-transparent opacity-0 transition-opacity duration-300 group-focus-within/spotlight:opacity-100 group-hover/spotlight:opacity-100 motion-reduce:transition-none"
        style={{
          background:
            "radial-gradient(calc(var(--spot-size) * 0.6) circle at calc(var(--spot-x) + 1px) calc(var(--spot-y) + 1px), var(--brand), transparent 70%) border-box",
          maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
          maskClip: "padding-box, border-box",
          maskComposite: "exclude",
        }}
      />
      {children}
    </div>
  )
}
