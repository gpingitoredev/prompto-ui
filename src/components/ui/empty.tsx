import * as React from "react"
import { cn } from "@/lib/utils"

export function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-2xl border-dashed border-border p-6 text-center text-balance md:p-12",
        className
      )}
      {...props}
    />
  )
}

export function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2 text-center", className)} {...props} />
}

const mediaVariants = {
  default: "bg-transparent",
  icon: "size-11 rounded-xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] dark:bg-brand/15 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] [&_svg:not([class*='size-'])]:size-5",
} as const

export interface EmptyMediaProps extends React.ComponentProps<"div"> {
  variant?: keyof typeof mediaVariants
}

export function EmptyMedia({ className, variant = "default", ...props }: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      aria-hidden="true"
      className={cn(
        "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        mediaVariants[variant],
        className
      )}
      {...props}
    />
  )
}

export function EmptyTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="empty-title" className={cn("font-display text-lg font-semibold tracking-[-0.02em]", className)} {...props} />
}

export function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "text-sm/relaxed text-muted-foreground [&>a]:font-medium [&>a]:text-brand [&>a]:underline [&>a]:decoration-brand/40 [&>a]:underline-offset-4 [&>a:hover]:decoration-brand",
        className
      )}
      {...props}
    />
  )
}

export function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance", className)}
      {...props}
    />
  )
}
