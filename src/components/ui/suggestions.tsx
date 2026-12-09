import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface SuggestionsLabels {
  /** aria-label del gruppo di suggerimenti */
  group: string
}

export const suggestionsLabelsIt: SuggestionsLabels = {
  group: "Prompt suggeriti",
}

export interface SuggestionsProps extends React.ComponentProps<"div"> {
  /** Testi dell'interfaccia (default: italiano). `aria-label` ha la precedenza. */
  labels?: Partial<SuggestionsLabels>
  /** Mostra le frecce di scorrimento su desktop quando c'è overflow (default true) */
  showArrows?: boolean
}

export function Suggestions({ showArrows = true, labels, className, children, "aria-label": ariaLabelProp, ...props }: SuggestionsProps) {
  const ariaLabel = ariaLabelProp ?? labels?.group ?? suggestionsLabelsIt.group
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ start: false, end: false })

  const update = React.useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setEdges({ start: el.scrollLeft > 2, end: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 })
  }, [])

  React.useEffect(() => {
    update()
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [update, children])

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollRef.current
    if (!el) return
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: reduce ? "auto" : "smooth" })
  }

  // Frecce sinistra/destra spostano il focus tra i suggerimenti
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return
    const items = Array.from(scrollRef.current?.querySelectorAll<HTMLButtonElement>("[data-slot=suggestion]:not(:disabled)") ?? [])
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    if (i === -1) return
    e.preventDefault()
    const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length
    const el = items[next]
    const box = scrollRef.current
    if (!el || !box) return
    el.focus({ preventScroll: true })
    // Scorre solo il contenitore orizzontale, mai la pagina
    const r = el.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    if (r.left < b.left + 8) box.scrollLeft -= b.left + 8 - r.left
    else if (r.right > b.right - 8) box.scrollLeft += r.right - (b.right - 8)
  }

  const mask =
    edges.start && edges.end
      ? "[mask-image:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]"
      : edges.start
        ? "[mask-image:linear-gradient(to_right,transparent,black_40px)]"
        : edges.end
          ? "[mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]"
          : ""

  const arrow = "absolute top-1/2 z-10 hidden size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-card text-muted-foreground outline-none shadow-[0_0_0_1px_var(--border),0_4px_12px_-4px_rgb(0_0_0/0.18)] transition-[color,transform] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92] sm:flex dark:bg-popover dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] [&_svg]:size-4"

  return (
    <div data-slot="suggestions" className={cn("group/suggestions relative w-full min-w-0 max-w-full", className)} {...props}>
      <div
        ref={scrollRef}
        role="group"
        aria-label={ariaLabel}
        onScroll={update}
        onKeyDown={onKeyDown}
        className={cn("flex w-full min-w-0 snap-x gap-2 overflow-x-auto scroll-px-1 px-px py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", mask)}
      >
        {children}
      </div>
      {showArrows && edges.start && (
        <button type="button" tabIndex={-1} aria-hidden onClick={() => scrollBy(-1)} className={cn(arrow, "-left-2")}>
          <ChevronLeft />
        </button>
      )}
      {showArrows && edges.end && (
        <button type="button" tabIndex={-1} aria-hidden onClick={() => scrollBy(1)} className={cn(arrow, "-right-2")}>
          <ChevronRight />
        </button>
      )}
    </div>
  )
}

export interface SuggestionProps extends Omit<React.ComponentProps<"button">, "onSelect"> {
  /** Testo del prompt inviato a onSelect */
  suggestion: string
  onSelect?: (suggestion: string) => void
  icon?: React.ReactNode
  /** Riga secondaria: trasforma la pillola in una piccola card (stato vuoto della chat) */
  description?: React.ReactNode
}

export function Suggestion({ suggestion, onSelect, icon, description, className, children, onClick, ...props }: SuggestionProps) {
  if (description !== undefined) {
    return (
      <button
        type="button"
        data-slot="suggestion"
        onClick={(e) => {
          onClick?.(e)
          onSelect?.(suggestion)
        }}
        className={cn(
          "group/sugg flex w-60 shrink-0 cursor-pointer snap-start flex-col items-start gap-2.5 rounded-2xl bg-card p-3.5 text-left outline-none",
          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_10px_24px_-16px_rgb(0_0_0/0.16)] dark:bg-input/15 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]",
          "transition-[background-color,box-shadow,transform] duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98]",
          "hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_2px_4px_rgb(0_0_0/0.04),0_14px_30px_-16px_color-mix(in_oklch,var(--brand)_40%,transparent)] focus-visible:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_20%,transparent)]",
          "disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        {icon && (
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-[10px] bg-muted/70 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,color,box-shadow] duration-200 group-hover/sugg:bg-brand/10 group-hover/sugg:text-brand group-hover/sugg:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_28%,transparent)] dark:bg-input/30 [&_svg]:size-4"
          >
            {icon}
          </span>
        )}
        <span className="grid gap-0.5">
          <span className="font-display text-sm leading-snug font-semibold tracking-[-0.02em] text-foreground">{children ?? suggestion}</span>
          <span className="text-xs leading-relaxed text-muted-foreground">{description}</span>
        </span>
      </button>
    )
  }
  return (
    <button
      type="button"
      data-slot="suggestion"
      onClick={(e) => {
        onClick?.(e)
        onSelect?.(suggestion)
      }}
      className={cn(
        "inline-flex h-9 shrink-0 cursor-pointer snap-start items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap text-foreground/85 outline-none",
        "bg-card shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]",
        "transition-[background-color,box-shadow,color,transform] duration-150 ease-out motion-safe:active:scale-[0.97]",
        "hover:bg-brand/[0.06] hover:text-foreground hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_1px_2px_rgb(0_0_0/0.05)] focus-visible:ring-4 focus-visible:ring-brand/25",
        "disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-brand/10",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground [&_svg]:transition-colors [&_svg]:duration-150 hover:[&_svg]:text-brand focus-visible:[&_svg]:text-brand",
        className
      )}
      {...props}
    >
      {icon}
      {children ?? suggestion}
    </button>
  )
}
