import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@property --prompto-shimmer-angle{syntax:"<angle>";initial-value:0deg;inherits:false}
@keyframes prompto-shimmer-spin{to{--prompto-shimmer-angle:360deg}}
@keyframes prompto-shimmer-slide{0%{transform:translateX(-120%) skewX(-20deg)}55%,100%{transform:translateX(320%) skewX(-20deg)}}`

const variants = {
  default: "bg-primary text-primary-foreground [--shimmer-fill:var(--primary)] [--shimmer-glint:rgb(255_255_255/0.28)] dark:[--shimmer-glint:color-mix(in_oklch,var(--brand)_35%,transparent)]",
  brand: "bg-brand text-brand-foreground [--shimmer-fill:var(--brand)] [--shimmer-glint:rgb(255_255_255/0.35)]",
} as const

const sizes = {
  sm: "h-8 gap-1.5 px-3.5 text-[13px] [--sr:9px]",
  default: "h-10 gap-2 px-5 text-sm [--sr:10px]",
  lg: "h-12 gap-2 px-7 text-[15px] [--sr:12px]",
} as const

export interface ShimmerButtonProps extends React.ComponentProps<"button"> {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Durata di un passaggio del riflesso in secondi (default 3). */
  shimmerDuration?: number
  /** Durata di un giro del bordo in secondi (default 4). */
  borderDuration?: number
}

/** CTA con un riflesso che attraversa il pulsante e un bordo di luce che gira intorno. */
export function ShimmerButton({
  variant = "default",
  size = "default",
  shimmerDuration = 3,
  borderDuration = 4,
  type = "button",
  className,
  style,
  children,
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      data-slot="shimmer-button"
      type={type}
      style={{ "--shimmer-duration": `${shimmerDuration}s`, "--border-duration": `${borderDuration}s`, ...style } as React.CSSProperties}
      className={cn(
        "group/shimmer relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[var(--sr)] font-semibold tracking-[-0.005em] whitespace-nowrap outline-none",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-8px_color-mix(in_oklch,var(--brand)_75%,transparent)] transition-[box-shadow,transform] duration-200 ease-out",
        "hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.15),0_12px_32px_-8px_color-mix(in_oklch,var(--brand)_90%,transparent)] motion-safe:active:scale-[0.97]",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg]:transition-transform [&>svg]:duration-200 [&>svg]:ease-out",
        // la freccia finale scivola di un soffio in avanti al passaggio del mouse
        "motion-safe:hover:[&>svg:last-child:not(:first-child)]:translate-x-0.5",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      <style href="prompto-shimmer-button" precedence="prompto">{CSS}</style>
      {/* Bordo: gradiente conico che gira (angolo animato via @property) */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-20 rounded-[inherit] motion-safe:animate-[prompto-shimmer-spin_var(--border-duration)_linear_infinite]"
        style={{
          background:
            "conic-gradient(from var(--prompto-shimmer-angle), transparent 0deg, transparent 220deg, color-mix(in oklch, var(--brand) 60%, white) 290deg, white 320deg, transparent 360deg)",
        }}
      />
      {/* Riempimento interno, 1px dentro il bordo, con una luce dall'alto */}
      <span
        aria-hidden="true"
        className="absolute inset-px -z-10 rounded-[calc(var(--sr)-1px)] bg-(--shimmer-fill)"
        style={{ backgroundImage: "linear-gradient(to bottom, rgb(255 255 255 / 0.14), transparent 55%)" }}
      />
      {/* Filo di luce sul bordo superiore e leggero schiarimento all'hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-px -z-10 rounded-[calc(var(--sr)-1px)] bg-white/0 shadow-[inset_0_1px_0_rgb(255_255_255/0.22)] transition-colors duration-200 group-hover/shimmer:bg-white/[0.06]"
      />
      {/* Riflesso che attraversa il pulsante */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] motion-reduce:hidden">
        <span
          className="absolute inset-y-0 left-0 w-1/3 animate-[prompto-shimmer-slide_var(--shimmer-duration)_cubic-bezier(0.4,0,0.2,1)_infinite]"
          style={{ background: "linear-gradient(90deg, transparent, var(--shimmer-glint), transparent)" }}
        />
      </span>
      {children}
    </button>
  )
}
