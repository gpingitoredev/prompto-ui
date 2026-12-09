import * as React from "react"
import { cn } from "@/lib/utils"

const variants = {
  default: "bg-card text-card-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] [&>svg]:text-brand",
  destructive: "bg-destructive/[0.06] text-destructive shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_25%,transparent)] *:data-[slot=alert-description]:text-destructive/85",
  success: "bg-success/[0.07] text-success shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_25%,transparent)] *:data-[slot=alert-description]:text-success/85",
} as const

export interface AlertProps extends React.ComponentProps<"div"> {
  variant?: keyof typeof variants
}

export function Alert({ className, variant = "default", ...props }: AlertProps) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(
        "relative grid w-full grid-cols-[0_1fr] items-start gap-y-1 rounded-xl px-4 py-3.5 text-sm",
        "has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("col-start-2 line-clamp-1 min-h-4 font-semibold tracking-[-0.01em]", className)} {...props} />
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed", className)}
      {...props}
    />
  )
}
