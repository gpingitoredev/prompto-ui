import * as React from "react"
import { ChevronRight, MoreHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"

type BreadcrumbVariant = "default" | "pill"
const VariantCtx = React.createContext<BreadcrumbVariant>("default")

export function Breadcrumb({ "aria-label": ariaLabel = "Percorso di navigazione", ...props }: React.ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" aria-label={ariaLabel} {...props} />
}

export interface BreadcrumbListProps extends React.ComponentProps<"ol"> {
  /** `default`: testo in linea. `pill`: percorso dentro una capsula incassata, pagina corrente in rilievo. */
  variant?: BreadcrumbVariant
}

export function BreadcrumbList({ className, variant = "default", ...props }: BreadcrumbListProps) {
  return (
    <VariantCtx.Provider value={variant}>
      <ol
        data-slot="breadcrumb-list"
        data-variant={variant}
        className={cn(
          "flex flex-wrap items-center gap-1 text-sm break-words text-muted-foreground sm:gap-1.5",
          variant === "pill" &&
            "w-fit max-w-full rounded-full bg-muted/50 p-1 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/25 sm:gap-1",
          // Su schermi stretti la capsula non va a capo: scorre in orizzontale restando una pillola.
          variant === "pill" && "max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:whitespace-nowrap max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden max-sm:[&>li]:shrink-0",
          className
        )}
        {...props}
      />
    </VariantCtx.Provider>
  )
}

export function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex min-w-0 items-center gap-1.5", className)} {...props} />
}

export function BreadcrumbLink({ className, ...props }: React.ComponentProps<"a">) {
  const variant = React.useContext(VariantCtx)
  return (
    <a
      data-slot="breadcrumb-link"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 font-medium outline-none select-none",
        "transition-[color,background-color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.97]",
        "focus-visible:ring-4 focus-visible:ring-brand/25",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        variant === "pill" ? "h-7 rounded-full px-2.5" : "-mx-1.5 rounded-lg px-1.5 py-0.5",
        className
      )}
      {...props}
    />
  )
}

export function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  const variant = React.useContext(VariantCtx)
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 font-semibold tracking-[-0.005em] text-foreground [&_svg]:shrink-0 [&_svg]:text-brand [&_svg:not([class*='size-'])]:size-3.5",
        variant === "pill" &&
          "h-7 rounded-full bg-card px-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06),0_2px_8px_-2px_rgb(0_0_0/0.08)] dark:bg-input/60 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.07)]",
        className
      )}
      {...props}
    />
  )
}

export function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("inline-flex items-center text-muted-foreground/45 [&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
}

export function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-7 items-center justify-center rounded-lg", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">Altre pagine</span>
    </span>
  )
}
