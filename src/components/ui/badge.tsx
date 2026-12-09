import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/15 dark:ring-brand/30 [a&]:hover:bg-brand/15",
  solid: "bg-primary text-primary-foreground ring-transparent [a&]:hover:bg-primary/90",
  secondary: "bg-muted text-foreground/80 ring-border [a&]:hover:bg-accent",
  outline: "bg-transparent text-foreground ring-border [a&]:hover:bg-accent",
  destructive: "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/15",
  success: "bg-success/10 text-success ring-success/20 dark:bg-success/15",
  warning: "bg-warning/15 text-[color-mix(in_oklch,var(--warning)_60%,var(--foreground))] ring-warning/30",
} as const

export interface BadgeProps extends React.ComponentProps<"span"> {
  variant?: keyof typeof variants
  /** Mostra un pallino colorato prima del testo */
  dot?: boolean
}

export function Badge({ className, variant = "default", dot, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset transition-colors",
        "[&>svg]:pointer-events-none [&>svg]:size-3",
        variants[variant],
        className
      )}
      {...props}
    >
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}
