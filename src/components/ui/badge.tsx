import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
  secondary: "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
  outline: "text-foreground [a&]:hover:bg-accent",
  destructive: "border-transparent bg-destructive text-white dark:bg-destructive/60",
  success: "border-transparent bg-success/15 text-success",
} as const

export interface BadgeProps extends React.ComponentProps<"span"> {
  variant?: keyof typeof variants
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
        "[&>svg]:pointer-events-none [&>svg]:size-3",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}
