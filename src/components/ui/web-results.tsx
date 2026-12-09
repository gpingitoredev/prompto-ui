import * as React from "react"
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Globe, Search } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi e testi ───────────────── */

export interface WebResult {
  title: string
  url: string
  snippet?: string
  /** Data di pubblicazione */
  date?: Date | string | number
  /** URL di un'icona; se assente, segnaposto colorato con l'iniziale */
  favicon?: string
  /** Nome del sito mostrato al posto del dominio */
  siteName?: string
}

export interface WebResultsLabels {
  searching: string
  /** "6 risultati da 3 ricerche" */
  summary: (results: number, queries: number) => string
  /** Annuncio a ricerca conclusa */
  announce: (results: number) => string
  previous: string
  next: string
  /** "Mostra altri 3 risultati" */
  showMore: (n: number) => string
  showLess: string
  /** Nome della lista */
  list: string
  /** Formato data */
  formatDate: (date: Date) => string
  /** Suffisso accessibile per link esterni */
  external: string
}

const dateFmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", year: "numeric" })

export const webResultsLabelsIt: WebResultsLabels = {
  searching: "Ricerca in corso",
  summary: (r, q) => `${r} ${r === 1 ? "risultato" : "risultati"}${q > 0 ? ` da ${q} ${q === 1 ? "ricerca" : "ricerche"}` : ""}`,
  announce: (r) => `Ricerca completata: ${r} ${r === 1 ? "risultato" : "risultati"}`,
  previous: "Risultati precedenti",
  next: "Risultati successivi",
  showMore: (n) => `Mostra altri ${n} ${n === 1 ? "risultato" : "risultati"}`,
  showLess: "Mostra meno",
  list: "Risultati della ricerca web",
  formatDate: (d) => dateFmt.format(d),
  external: "(si apre in una nuova scheda)",
}

/* ───────────────── Favicon segnaposto ───────────────── */

export function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

function hueOf(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h % 360
}

export function ResultFavicon({ url, src, className }: { url: string; src?: string; className?: string }) {
  const domain = getDomain(url)
  const [failed, setFailed] = React.useState(false)
  const hue = hueOf(domain)
  if (src && !failed)
    return <img src={src} alt="" onError={() => setFailed(true)} className={cn("size-4 shrink-0 rounded-[5px] bg-white object-contain ring-1 ring-black/5", className)} />
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-4 shrink-0 items-center justify-center rounded-[5px] text-[9px] leading-none font-bold text-white uppercase shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]", className)}
      style={{ background: `linear-gradient(160deg, oklch(0.7 0.13 ${hue}), oklch(0.56 0.15 ${(hue + 20) % 360}))` }}
    >
      {domain.charAt(0)}
    </span>
  )
}

/* ───────────────── Card ───────────────── */

function toDate(d?: Date | string | number) {
  if (d === undefined) return undefined
  const date = d instanceof Date ? d : new Date(d)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function ResultCard({
  result,
  index,
  layout,
  labels,
  onResultClick,
}: {
  result: WebResult
  index: number
  layout: "list" | "carousel"
  labels: WebResultsLabels
  onResultClick?: (r: WebResult, e: React.MouseEvent<HTMLAnchorElement>) => void
}) {
  const domain = getDomain(result.url)
  const date = toDate(result.date)
  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => onResultClick?.(result, e)}
      className={cn(
        "group/result relative flex min-w-0 flex-col gap-1.5 rounded-xl bg-card p-3 text-left outline-none",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_20px_-14px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        "transition-[box-shadow,transform,background-color] duration-200 ease-out hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_2px_4px_rgb(0_0_0/0.04),0_12px_28px_-14px_color-mix(in_oklch,var(--brand)_40%,transparent)] motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.99]",
        "focus-visible:shadow-[0_0_0_1.5px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
        "motion-safe:animate-[prompto-web-in_320ms_cubic-bezier(.2,.8,.2,1)_both]",
        layout === "carousel" ? "w-[248px] shrink-0 snap-start" : "w-full"
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <ResultFavicon url={result.url} src={result.favicon} />
        <span className="truncate font-medium">{result.siteName ?? domain}</span>
        {date && (
          <>
            <span aria-hidden="true">·</span>
            <time dateTime={date.toISOString()} className="shrink-0 tabular-nums">
              {labels.formatDate(date)}
            </time>
          </>
        )}
        <ArrowUpRight
          aria-hidden="true"
          className="ml-auto size-3.5 shrink-0 text-brand opacity-0 transition-[opacity,transform] duration-200 group-hover/result:opacity-100 group-focus-visible/result:opacity-100 motion-safe:group-hover/result:translate-x-px motion-safe:group-hover/result:-translate-y-px"
        />
      </span>
      <span className={cn("text-[13.5px] leading-5 font-semibold tracking-[-0.01em] text-foreground transition-colors group-hover/result:text-brand", layout === "carousel" ? "line-clamp-2" : "line-clamp-1")}>
        {result.title}
        <span className="sr-only"> {labels.external}</span>
      </span>
      {result.snippet && <span className={cn("text-[12.5px] leading-[18px] text-muted-foreground", layout === "carousel" ? "line-clamp-3" : "line-clamp-2")}>{result.snippet}</span>}
    </a>
  )
}

function SkeletonCard({ layout, index }: { layout: "list" | "carousel"; index: number }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex flex-col gap-2.5 overflow-hidden rounded-xl bg-card p-3 shadow-[0_0_0_1px_var(--border)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        layout === "carousel" && "w-[248px] shrink-0"
      )}
    >
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent_20%,color-mix(in_oklch,var(--brand)_7%,transparent)_50%,transparent_80%)] motion-safe:animate-[prompto-web-sweep_1.6s_ease-in-out_infinite] motion-reduce:hidden"
        style={{ animationDelay: `${index * 140}ms` }}
      />
      <div className="flex items-center gap-1.5">
        <div className="size-4 rounded-[5px] bg-muted motion-safe:animate-pulse dark:bg-input/40" />
        <div className="h-2.5 w-24 rounded-full bg-muted motion-safe:animate-pulse dark:bg-input/40" />
      </div>
      <div className="h-3 w-4/5 rounded-full bg-muted motion-safe:animate-pulse dark:bg-input/40" />
      <div className="grid gap-1.5">
        <div className="h-2.5 w-full rounded-full bg-muted/70 motion-safe:animate-pulse dark:bg-input/30" />
        <div className="h-2.5 w-2/3 rounded-full bg-muted/70 motion-safe:animate-pulse dark:bg-input/30" />
      </div>
    </div>
  )
}

/* ───────────────── Componente ───────────────── */

export interface WebResultsProps extends Omit<React.ComponentProps<"section">, "results"> {
  results: WebResult[]
  /** "searching" mostra query e skeleton */
  status?: "searching" | "done"
  /** Le query eseguite dall'assistente */
  queries?: string[]
  /** "list" (default) o "carousel" orizzontale */
  layout?: "list" | "carousel"
  /** In elenco: quanti risultati mostrare prima di "Mostra altri" (default 4) */
  maxVisible?: number
  /** Numero di skeleton durante la ricerca (default 3) */
  skeletonCount?: number
  onResultClick?: (result: WebResult, event: React.MouseEvent<HTMLAnchorElement>) => void
  labels?: Partial<WebResultsLabels>
}

export function WebResults({
  results,
  status = "done",
  queries = [],
  layout = "list",
  maxVisible = 4,
  skeletonCount = 3,
  onResultClick,
  labels,
  className,
  ...props
}: WebResultsProps) {
  const l = { ...webResultsLabelsIt, ...labels }
  const searching = status === "searching"
  const [showAll, setShowAll] = React.useState(false)
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ start: true, end: false })
  const titleId = React.useId()

  const updateEdges = React.useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])
  React.useEffect(() => {
    updateEdges()
    const el = scrollerRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(updateEdges)
    ro.observe(el)
    return () => ro.disconnect()
  }, [updateEdges, results.length, layout, searching])

  const scroll = (dir: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: dir * (el.clientWidth - 48), behavior: reduce ? "auto" : "smooth" })
  }

  const visible = layout === "list" && !showAll ? results.slice(0, maxVisible) : results
  const hiddenCount = results.length - visible.length

  return (
    <section data-slot="web-results" data-status={status} aria-labelledby={titleId} aria-busy={searching || undefined} className={cn("flex min-w-0 flex-col gap-2.5", className)} {...props}>
      <header className="flex min-h-7 items-center gap-2">
        <span
          className={cn(
            "relative flex size-7 shrink-0 items-center justify-center rounded-[8px] transition-[background-color,color,box-shadow] duration-300",
            searching
              ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_28%,transparent),0_6px_16px_-10px_var(--brand)] dark:bg-brand/20"
              : "bg-card text-foreground/70 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/30 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
          )}
        >
          {searching ? <Search aria-hidden="true" className="size-3.5 motion-safe:animate-[prompto-web-search_1.6s_ease-in-out_infinite]" /> : <Globe aria-hidden="true" className="size-3.5" />}
        </span>
        <h3 id={titleId} className="min-w-0 truncate font-display text-[13.5px] font-semibold tracking-[-0.02em]">
          {searching ? (
            <span className="bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%,var(--muted-foreground)_100%)] bg-[length:250%_100%] bg-clip-text text-transparent motion-safe:animate-[prompto-web-shimmer_2.2s_linear_infinite] motion-reduce:bg-none motion-reduce:text-muted-foreground">
              {l.searching}…
            </span>
          ) : (
            <span className="text-foreground/90 tabular-nums">{l.summary(results.length, queries.length)}</span>
          )}
        </h3>
        {layout === "carousel" && !searching && results.length > 1 && (
          <div className="ml-auto flex gap-1">
            {([-1, 1] as const).map((d) => {
              const Icon = d === -1 ? ChevronLeft : ChevronRight
              return (
                <button
                  key={d}
                  type="button"
                  aria-label={d === -1 ? l.previous : l.next}
                  disabled={d === -1 ? edges.start : edges.end}
                  onClick={() => scroll(d)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-card text-muted-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color,color,opacity,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-35 motion-safe:active:scale-[0.92] dark:bg-input/30 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </button>
              )
            })}
          </div>
        )}
      </header>

      {queries.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={l.searching}>
          {queries.map((q, i) => (
            <li
              key={q}
              className={cn(
                "inline-flex h-7 max-w-full items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium ring-1 ring-inset motion-safe:animate-[prompto-web-chip_260ms_cubic-bezier(.2,.8,.2,1)_both]",
                searching ? "bg-brand/[0.08] text-foreground/85 ring-brand/20" : "bg-muted/70 text-muted-foreground ring-border"
              )}
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <Search aria-hidden="true" className={cn("size-3 shrink-0", searching ? "text-brand" : "")} />
              <span className="truncate">{q}</span>
            </li>
          ))}
        </ul>
      )}

      {searching ? (
        <div className={cn(layout === "carousel" ? "flex gap-2.5 overflow-hidden" : "grid gap-2")}>
          {Array.from({ length: skeletonCount }, (_, i) => (
            <SkeletonCard key={i} layout={layout} index={i} />
          ))}
        </div>
      ) : layout === "carousel" ? (
        <div className="relative -mx-1">
          <div
            ref={scrollerRef}
            onScroll={updateEdges}
            role="list"
            aria-label={l.list}
            className="flex snap-x snap-mandatory scroll-px-1 gap-2.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {results.map((r, i) => (
              <div role="listitem" key={r.url + i} className="flex">
                <ResultCard result={r} index={i} layout="carousel" labels={l} onResultClick={onResultClick} />
              </div>
            ))}
          </div>
          <div aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-background to-transparent transition-opacity duration-200", edges.start ? "opacity-0" : "opacity-100")} />
          <div aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent transition-opacity duration-200", edges.end ? "opacity-0" : "opacity-100")} />
        </div>
      ) : (
        <>
          <ol className="grid gap-2" aria-label={l.list}>
            {visible.map((r, i) => (
              <li key={r.url + i} className="flex">
                <ResultCard result={r} index={i} layout="list" labels={l} onResultClick={onResultClick} />
              </li>
            ))}
          </ol>
          {(hiddenCount > 0 || showAll) && results.length > maxVisible && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex h-8 w-fit cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[12.5px] font-semibold text-foreground/80 shadow-[0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:bg-input/25 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]"
            >
              {showAll ? l.showLess : l.showMore(hiddenCount)}
              <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform duration-200", showAll && "rotate-180")} />
            </button>
          )}
        </>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {searching ? l.searching : l.announce(results.length)}
      </span>
      <style href="prompto-web-results" precedence="prompto">{`@keyframes prompto-web-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@keyframes prompto-web-chip{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}@keyframes prompto-web-shimmer{from{background-position:100% 0}to{background-position:-150% 0}}@keyframes prompto-web-sweep{from{transform:translateX(-100%)}to{transform:translateX(100%)}}@keyframes prompto-web-search{0%,100%{transform:translate(0,0)}25%{transform:translate(1.5px,-1px)}50%{transform:translate(0,-1.5px)}75%{transform:translate(-1.5px,-.5px)}}`}</style>
    </section>
  )
}
