import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "bg-transparent",
  outline:
    "bg-card shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] hover:bg-accent hover:text-accent-foreground dark:bg-input/20 dark:hover:bg-input/40 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]",
} as const

const sizes = {
  sm: "h-8 min-w-8 rounded-[9px] px-1.5",
  default: "h-9 min-w-9 rounded-[10px] px-2",
  lg: "h-10 min-w-10 rounded-[10px] px-2.5",
} as const

export type ToggleVariant = keyof typeof variants
export type ToggleSize = keyof typeof sizes

export function toggleVariants({ variant = "default", size = "default", className }: { variant?: ToggleVariant; size?: ToggleSize; className?: string } = {}) {
  return cn(
    "inline-flex cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold text-foreground/80 outline-none",
    "transition-[color,box-shadow,background-color,transform] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.97]",
    "hover:bg-muted/70 hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
    "data-[state=on]:bg-brand/10 data-[state=on]:text-brand data-[state=on]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent),inset_0_1px_2px_color-mix(in_oklch,var(--brand)_12%,transparent)] data-[state=on]:hover:bg-brand/15 dark:data-[state=on]:bg-brand/15 dark:data-[state=on]:hover:bg-brand/20",
    "[&_svg]:transition-transform [&_svg]:duration-200 motion-safe:data-[state=on]:[&_svg]:scale-[1.08] motion-reduce:[&_svg]:transition-none",
    "focus-visible:ring-4 focus-visible:ring-brand/25",
    "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    variants[variant],
    sizes[size],
    className
  )
}

export interface ToggleProps extends Omit<React.ComponentProps<"button">, "onChange"> {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  variant?: ToggleVariant
  size?: ToggleSize
}

export function Toggle({ pressed, defaultPressed = false, onPressedChange, variant, size, className, onClick, ...props }: ToggleProps) {
  const [internal, setInternal] = React.useState(defaultPressed)
  const on = pressed ?? internal

  return (
    <button
      type="button"
      data-slot="toggle"
      aria-pressed={on}
      data-state={on ? "on" : "off"}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (pressed === undefined) setInternal(!on)
        onPressedChange?.(!on)
      }}
      className={toggleVariants({ variant, size, className })}
      {...props}
    />
  )
}
