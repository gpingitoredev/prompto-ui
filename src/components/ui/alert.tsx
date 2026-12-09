import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default:
    "bg-card text-card-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_20px_-14px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] [&>svg]:text-brand before:bg-brand",
  destructive:
    "bg-destructive/[0.06] text-destructive shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_25%,transparent)] before:bg-destructive *:data-[slot=alert-description]:text-destructive/85 dark:bg-destructive/[0.09]",
  success:
    "bg-success/[0.07] text-success shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_25%,transparent)] before:bg-success *:data-[slot=alert-description]:text-success/85 dark:bg-success/[0.09]",
  warning:
    "bg-warning/[0.09] text-[color-mix(in_oklch,var(--warning)_55%,var(--foreground))] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--warning)_35%,transparent)] before:bg-warning [&>svg]:text-warning *:data-[slot=alert-description]:text-foreground/70",
} as const

export interface AlertProps extends React.ComponentProps<"div"> {
  variant?: keyof typeof variants
}

export function Alert({ className, variant = "default", ...props }: AlertProps) {
  return (
    <div
      role="alert"
      data-slot="alert"
      data-variant={variant}
      className={cn(
        "relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 overflow-hidden rounded-xl py-3.5 pr-4 pl-[18px] text-sm",
        // filo di luce laterale: il colore della variante usato come luce, non come riempimento
        "before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-r-full before:opacity-80",
        "has-[>svg]:grid-cols-[calc(var(--spacing)*4.5)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-[18px] [&>svg]:translate-y-px [&>svg]:text-current",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 min-h-4 text-pretty font-display text-[14px] leading-5 font-semibold tracking-[-0.015em]", className)}
      {...props}
    />
  )
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 grid justify-items-start gap-1.5 text-sm text-muted-foreground [&_p]:leading-relaxed [&_ul]:gap-1", className)}
      {...props}
    />
  )
}
