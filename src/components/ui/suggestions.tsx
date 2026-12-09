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
    items[next]?.focus()
    items[next]?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  const mask =
    edges.start && edges.end
      ? "[mask-image:linear-gradient(to_right,transparent,black_40px,black_calc(100%-40px),transparent)]"
      : edges.start
        ? "[mask-image:linear-gradient(to_right,transparent,black_40px)]"
        : edges.end
          ? "[mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]"
          : ""

  const arrow = "absolute top-1/2 z-10 hidden size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-all outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:flex dark:bg-popover [&_svg]:size-4"

  return (
    <div data-slot="suggestions" className={cn("group/suggestions relative w-full", className)} {...props}>
      <div
        ref={scrollRef}
        role="group"
        aria-label={ariaLabel}
        onScroll={update}
        onKeyDown={onKeyDown}
        className={cn("flex snap-x gap-2 overflow-x-auto scroll-px-1 px-px py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", mask)}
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
}

export function Suggestion({ suggestion, onSelect, icon, className, children, onClick, ...props }: SuggestionProps) {
  return (
    <button
      type="button"
      data-slot="suggestion"
      onClick={(e) => {
        onClick?.(e)
        onSelect?.(suggestion)
      }}
      className={cn(
        "inline-flex h-9 shrink-0 cursor-pointer snap-start items-center gap-2 rounded-full border bg-background px-3.5 text-sm whitespace-nowrap text-foreground/85 shadow-xs transition-all outline-none",
        "hover:border-brand/30 hover:bg-brand/5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98]",
        "disabled:pointer-events-none disabled:opacity-50 dark:bg-input/20 dark:hover:bg-brand/10",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground hover:[&_svg]:text-brand",
        className
      )}
      {...props}
    >
      {icon}
      {children ?? suggestion}
    </button>
  )
}
