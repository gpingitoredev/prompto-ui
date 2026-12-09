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

type PaginationVariant = "default" | "pill"
const VariantCtx = React.createContext<PaginationVariant>("default")

export interface PaginationContentProps extends React.ComponentProps<"ul"> {
  /** `default`: pulsanti liberi. `pill`: capsula incassata con la pagina corrente in rilievo. */
  variant?: PaginationVariant
}

export function PaginationContent({ className, variant = "default", ...props }: PaginationContentProps) {
  return (
    <VariantCtx.Provider value={variant}>
      <ul
        data-slot="pagination-content"
        data-variant={variant}
        className={cn(
          "flex flex-row items-center gap-1",
          variant === "pill" &&
            "gap-0.5 rounded-full bg-muted/50 p-1 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/25",
          className
        )}
        {...props}
      />
    </VariantCtx.Provider>
  )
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
  const variant = React.useContext(VariantCtx)
  const classes = cn(
    buttonVariants({ variant: "ghost", size }),
    "font-medium tabular-nums text-muted-foreground hover:text-foreground motion-safe:active:scale-[0.94]",
    variant === "pill" && "rounded-full hover:bg-background/60 dark:hover:bg-input/40",
    isActive &&
      variant === "default" &&
      "bg-brand/10 font-bold text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_28%,transparent),0_4px_14px_-6px_color-mix(in_oklch,var(--brand)_60%,transparent)] hover:bg-brand/15 hover:text-brand dark:bg-brand/15",
    isActive &&
      variant === "pill" &&
      "bg-card font-bold text-brand shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06),0_2px_8px_-2px_rgb(0_0_0/0.1)] hover:bg-card hover:text-brand dark:bg-input/60 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.07)]",
    disabled && "pointer-events-none opacity-40",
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
      className={cn("gap-1 px-2.5 text-foreground/80 sm:pr-3.5 sm:pl-2.5 [&_svg]:transition-transform [&_svg]:duration-150 motion-safe:hover:[&_svg]:-translate-x-0.5", className)}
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
      className={cn("gap-1 px-2.5 text-foreground/80 sm:pr-2.5 sm:pl-3.5 [&_svg]:transition-transform [&_svg]:duration-150 motion-safe:hover:[&_svg]:translate-x-0.5", className)}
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
      className={cn("flex size-9 items-center justify-center text-muted-foreground/50", className)}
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
