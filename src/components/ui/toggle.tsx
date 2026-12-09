import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "bg-transparent",
  outline: "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:hover:bg-input/50",
} as const

const sizes = {
  sm: "h-8 min-w-8 px-1.5",
  default: "h-9 min-w-9 px-2",
  lg: "h-10 min-w-10 px-2.5",
} as const

export type ToggleVariant = keyof typeof variants
export type ToggleSize = keyof typeof sizes

export function toggleVariants({ variant = "default", size = "default", className }: { variant?: ToggleVariant; size?: ToggleSize; className?: string } = {}) {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,box-shadow,background-color] outline-none",
    "hover:bg-muted hover:text-muted-foreground disabled:pointer-events-none disabled:opacity-50",
    "data-[state=on]:bg-accent data-[state=on]:text-accent-foreground",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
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
