import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/15 dark:ring-brand/30 [a&]:hover:bg-brand/15",
  brand:
    "bg-brand text-brand-foreground ring-transparent bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent)] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_8px_-2px_color-mix(in_oklch,var(--brand)_60%,transparent)] [a&]:hover:bg-brand/90",
  solid: "bg-primary text-primary-foreground ring-transparent shadow-[inset_0_1px_0_rgb(255_255_255/0.14)] [a&]:hover:bg-primary/90",
  secondary: "bg-muted text-foreground/80 ring-border dark:bg-input/40 [a&]:hover:bg-accent",
  outline: "bg-card text-foreground ring-border shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-transparent [a&]:hover:bg-accent",
  destructive: "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/15",
  success: "bg-success/10 text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] ring-success/25 dark:bg-success/15 dark:text-success",
  warning: "bg-warning/15 text-[color-mix(in_oklch,var(--warning)_60%,var(--foreground))] ring-warning/30 dark:text-warning",
} as const

export interface BadgeProps extends React.ComponentProps<"span"> {
  variant?: keyof typeof variants
  /** Mostra un pallino colorato prima del testo */
  dot?: boolean
  /** Fa pulsare il pallino (stato "live"); disattivato con prefers-reduced-motion */
  pulse?: boolean
}

export function Badge({ className, variant = "default", dot, pulse, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-2.5 text-xs font-semibold tracking-[-0.005em] ring-1 ring-inset transition-colors duration-150",
        "[&>svg]:pointer-events-none [&>svg]:size-3 [&>svg]:shrink-0",
        "[a&]:cursor-pointer [a&]:focus-visible:outline-none [a&]:focus-visible:ring-4 [a&]:focus-visible:ring-brand/25",
        variants[variant],
        className
      )}
      {...props}
    >
      {(dot || pulse) && (
        <span aria-hidden="true" className="relative flex size-1.5 shrink-0">
          {pulse && <span className="absolute inset-0 rounded-full bg-current opacity-60 motion-safe:animate-ping motion-reduce:hidden" />}
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  )
}
