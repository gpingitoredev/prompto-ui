import * as React from "react"
import { cn } from "@/lib/utils"

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-[6px] bg-background px-1.5 align-middle font-sans text-[11px] leading-none font-semibold text-foreground/65 tabular-nums select-none",
        "bg-[linear-gradient(to_bottom,var(--background),color-mix(in_oklch,var(--muted)_70%,var(--background)))]",
        "shadow-[inset_0_0_0_1px_var(--border),inset_0_-1.5px_0_var(--border),0_1px_1px_rgb(0_0_0/0.05)] dark:bg-none dark:bg-input/40 dark:text-foreground/75 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.07),0_1px_0_rgb(0_0_0/0.4)]",
        "[&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:bg-none [[data-slot=tooltip-content]_&]:bg-background/20 [[data-slot=tooltip-content]_&]:text-background [[data-slot=tooltip-content]_&]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

export function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props} />
}
