import * as React from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const lift =
  "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)]"

const variants = {
  default: `bg-primary text-primary-foreground hover:bg-primary/92 ${lift} dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.4)]`,
  brand: `bg-brand text-brand-foreground hover:bg-brand/92 ${lift} shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-8px_var(--brand)]`,
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/70 shadow-[inset_0_0_0_1px_var(--border)]",
  outline:
    "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] hover:bg-accent/70 hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,var(--border)),inset_0_-1px_0_rgb(0_0_0/0.04),0_2px_6px_-2px_rgb(0_0_0/0.08)] dark:bg-input/20 dark:hover:bg-input/40 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]",
  ghost: "text-foreground/80 hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
  destructive: `bg-destructive text-white hover:bg-destructive/92 ${lift} focus-visible:ring-destructive/25`,
  link: "h-auto px-0 text-brand underline-offset-4 hover:underline",
} as const

const sizes = {
  sm: "h-8 gap-1.5 rounded-[9px] px-3 text-[13px] has-[>svg]:px-2.5",
  default: "h-9 rounded-[10px] px-4 has-[>svg]:px-3",
  lg: "h-11 rounded-xl px-6 text-[15px] has-[>svg]:px-5",
  icon: "size-9 rounded-[10px]",
  "icon-sm": "size-8 rounded-[9px]",
} as const

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes

export function buttonVariants({ variant = "default", size = "default", className }: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-[-0.005em] outline-none",
    "transition-[background-color,box-shadow,transform,color,opacity] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.97]",
    "aria-busy:cursor-progress",
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "focus-visible:ring-4 focus-visible:ring-brand/25",
    "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    variants[variant],
    sizes[size],
    className
  )
}

export interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Mostra uno spinner, disattiva il pulsante e imposta aria-busy. */
  loading?: boolean
}

export function Button({ className, variant, size, type = "button", loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      className={buttonVariants({ variant, size, className: cn(loading && "disabled:opacity-80", className) })}
      {...props}
    >
      {loading && <Loader2 aria-hidden="true" className="motion-safe:animate-spin" />}
      {children}
    </button>
  )
}
