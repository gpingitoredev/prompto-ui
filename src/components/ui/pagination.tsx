import * as React from "react"
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants, type ButtonSize } from "@/components/ui/button"

export function Pagination({ className, "aria-label": ariaLabel = "Paginazione", ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="pagination"
      aria-label={ariaLabel}
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

export function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-row items-center gap-1", className)} {...props} />
}

export function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type LinkOrButton =
  | ({ href: string } & React.ComponentProps<"a">)
  | ({ href?: undefined } & React.ComponentProps<"button">)

export type PaginationLinkProps = LinkOrButton & {
  isActive?: boolean
  size?: ButtonSize
  disabled?: boolean
}

/** Renderizza un <a> se riceve `href`, altrimenti un <button>. */
export function PaginationLink({ className, isActive, size = "icon", disabled, ...props }: PaginationLinkProps) {
  const classes = cn(
    buttonVariants({ variant: "ghost", size }),
    "tabular-nums text-muted-foreground hover:text-foreground",
    isActive &&
      "bg-brand/10 font-bold text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)] hover:bg-brand/15 hover:text-brand dark:bg-brand/15",
    disabled && "pointer-events-none opacity-50",
    className
  )
  if (props.href !== undefined) {
    return (
      <a
        data-slot="pagination-link"
        data-active={isActive || undefined}
        aria-current={isActive ? "page" : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={classes}
        {...(props as React.ComponentProps<"a">)}
      />
    )
  }
  return (
    <button
      type="button"
      data-slot="pagination-link"
      data-active={isActive || undefined}
      aria-current={isActive ? "page" : undefined}
      disabled={disabled}
      className={classes}
      {...(props as React.ComponentProps<"button">)}
    />
  )
}

export function PaginationPrevious({ className, children = "Precedente", ...props }: PaginationLinkProps) {
  return (
    <PaginationLink
      aria-label="Vai alla pagina precedente"
      size="default"
      className={cn("gap-1 px-2.5 text-foreground/80 sm:pl-2.5", className)}
      {...props}
    >
      <ChevronLeft />
      <span className="hidden sm:block">{children}</span>
    </PaginationLink>
  )
}

export function PaginationNext({ className, children = "Successiva", ...props }: PaginationLinkProps) {
  return (
    <PaginationLink
      aria-label="Vai alla pagina successiva"
      size="default"
      className={cn("gap-1 px-2.5 text-foreground/80 sm:pr-2.5", className)}
      {...props}
    >
      <span className="hidden sm:block">{children}</span>
      <ChevronRight />
    </PaginationLink>
  )
}

export function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="pagination-ellipsis"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center text-muted-foreground/60", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">Altre pagine</span>
    </span>
  )
}

/**
 * Calcola le pagine da mostrare, con "ellipsis" dove servono.
 * Es. getPaginationRange(6, 20) -> [1, "ellipsis", 5, 6, 7, "ellipsis", 20]
 */
export function getPaginationRange(current: number, total: number, siblings = 1): (number | "ellipsis")[] {
  const totalSlots = siblings * 2 + 5
  if (total <= totalSlots) return Array.from({ length: total }, (_, i) => i + 1)
  const left = Math.max(current - siblings, 1)
  const right = Math.min(current + siblings, total)
  const showLeft = left > 3
  const showRight = right < total - 2
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
  if (!showLeft && showRight) return [...range(1, 3 + siblings * 2), "ellipsis", total]
  if (showLeft && !showRight) return [1, "ellipsis", ...range(total - (2 + siblings * 2), total)]
  return [1, "ellipsis", ...range(left, right), "ellipsis", total]
}
