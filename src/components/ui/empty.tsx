import * as React from "react"
import { cn } from "@/lib/utils"

export function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "relative isolate flex min-w-0 flex-1 flex-col items-center justify-center gap-6 overflow-hidden rounded-2xl border-dashed border-border p-6 text-center text-balance md:p-12",
        // alone violet tenue dietro l'illustrazione
        "before:pointer-events-none before:absolute before:top-0 before:left-1/2 before:-z-20 before:h-48 before:w-80 before:-translate-x-1/2 before:-translate-y-1/3 before:rounded-full before:bg-brand/[0.07] before:blur-3xl",
        className
      )}
      {...props}
    />
  )
}

export function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2 text-center", className)} {...props} />
}

const tile =
  "relative size-12 rounded-xl bg-card text-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.8),transparent)] shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.9),0_1px_2px_rgb(0_0_0/0.06),0_10px_24px_-12px_color-mix(in_oklch,var(--brand)_40%,rgb(0_0_0/0.25))] dark:bg-input/40 dark:bg-[linear-gradient(to_bottom,rgb(255_255_255/0.06),transparent)] dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.08),0_10px_24px_-12px_var(--brand)] [&_svg:not([class*='size-'])]:size-[22px]"

const mediaVariants = {
  default: "bg-transparent",
  /** Riquadro in rilievo con l'icona in violet. */
  icon: tile,
  /** Come `icon`, con due schede "fantasma" inclinate dietro: un piccolo mazzo. */
  stack: `${tile} before:absolute before:inset-0 before:-z-10 before:rounded-xl before:bg-card before:shadow-[0_0_0_1px_var(--border),0_4px_12px_-6px_rgb(0_0_0/0.12)] before:-translate-x-4 before:translate-y-1 before:-rotate-12 after:absolute after:inset-0 after:-z-10 after:rounded-xl after:bg-card after:shadow-[0_0_0_1px_var(--border),0_4px_12px_-6px_rgb(0_0_0/0.12)] after:translate-x-4 after:translate-y-1 after:rotate-12 dark:before:bg-muted dark:after:bg-muted`,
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
        "mb-3 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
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
