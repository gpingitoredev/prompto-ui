import * as React from "react"
import { createPortal } from "react-dom"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Source {
  title: string
  url: string
  /** Estratto mostrato nell'anteprima */
  description?: string
  /** URL della favicon; se assente viene mostrato un segnaposto con l'iniziale */
  favicon?: string
}

export interface SourcesLabels {
  /** Titolo dell'elenco fonti */
  title: string
  /** aria-label della citazione inline */
  citation: (index: number, title: string, domain: string) => string
}

export const sourcesLabelsIt: SourcesLabels = {
  title: "Fonti",
  citation: (index, title, domain) => `Fonte ${index}: ${title} (${domain})`,
}

export function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/* ───────────────── Favicon ───────────────── */

export function SourceFavicon({ source, className }: { source: Source; className?: string }) {
  const [failed, setFailed] = React.useState(false)
  const domain = getDomain(source.url)
  if (source.favicon && !failed) {
    return <img src={source.favicon} alt="" onError={() => setFailed(true)} className={cn("size-4 shrink-0 rounded-[4px] object-contain", className)} />
  }
  return (
    <span
      aria-hidden
      className={cn("flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-foreground/90 text-[9px] font-semibold text-background uppercase", className)}
    >
      {domain.charAt(0)}
    </span>
  )
}

/* ───────────────── Anteprima (popover al passaggio) ───────────────── */

function SourcePreview({ source, index, anchor, id, onEnter, onLeave }: { source: Source; index: number; anchor: HTMLElement; id: string; onEnter: () => void; onLeave: () => void }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ top: number; left: number; side: "top" | "bottom" } | null>(null)

  React.useLayoutEffect(() => {
    const place = () => {
      const r = anchor.getBoundingClientRect()
      const el = ref.current
      const w = el?.offsetWidth ?? 300
      const h = el?.offsetHeight ?? 120
      const side = r.top > h + 16 ? "top" : "bottom"
      const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8)
      const top = side === "top" ? r.top - h - 8 : r.bottom + 8
      setPos({ top, left, side })
    }
    place()
    window.addEventListener("scroll", place, true)
    window.addEventListener("resize", place)
    return () => {
      window.removeEventListener("scroll", place, true)
      window.removeEventListener("resize", place)
    }
  }, [anchor])

  return createPortal(
    <div
      ref={ref}
      id={id}
      role="tooltip"
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      className={cn(
        "fixed z-50 w-[300px] rounded-xl border bg-popover p-3.5 text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.18),0_2px_6px_rgb(0_0_0/0.06)]",
        pos ? "motion-safe:animate-in" : "invisible"
      )}
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <SourceFavicon source={source} />
        <span className="truncate">{getDomain(source.url)}</span>
        <span className="ml-auto font-mono tabular-nums">[{index}]</span>
      </div>
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2 line-clamp-2 block text-sm leading-snug font-medium outline-none hover:underline focus-visible:underline"
      >
        {source.title}
      </a>
      {source.description && <p className="mt-1.5 line-clamp-3 text-xs leading-5 text-muted-foreground">{source.description}</p>}
    </div>,
    document.body
  )
}

/* ───────────────── Citazione inline [n] ───────────────── */

export interface SourceCitationProps extends Omit<React.ComponentProps<"a">, "href"> {
  index: number
  source: Source
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<Pick<SourcesLabels, "citation">>
}

export function SourceCitation({ index, source, labels, className, ...props }: SourceCitationProps) {
  const [anchor, setAnchor] = React.useState<HTMLAnchorElement | null>(null)
  const [open, setOpen] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  const id = React.useId()

  const show = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(true), 120)
  }
  const hide = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setOpen(false), 160)
  }
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <>
      <a
        ref={setAnchor}
        href={source.url}
        target="_blank"
        rel="noreferrer"
        data-slot="source-citation"
        aria-label={(labels?.citation ?? sourcesLabelsIt.citation)(index, source.title, getDomain(source.url))}
        aria-describedby={open ? id : undefined}
        onPointerEnter={show}
        onPointerLeave={hide}
        onFocus={() => setOpen(true)}
        onBlur={hide}
        className={cn(
          "mx-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] -translate-y-[0.1em] items-center justify-center rounded-[6px] bg-muted px-1 align-middle font-mono text-[10.5px] font-medium text-muted-foreground no-underline transition-colors outline-none",
          "hover:bg-brand/12 hover:text-brand focus-visible:ring-[3px] focus-visible:ring-ring/50",
          open && "bg-brand/12 text-brand",
          className
        )}
        {...props}
      >
        {index}
      </a>
      {open && anchor && <SourcePreview source={source} index={index} anchor={anchor} id={id} onEnter={show} onLeave={hide} />}
    </>
  )
}

/* ───────────────── Elenco fonti ───────────────── */

export interface SourcesProps extends React.ComponentProps<"div"> {
  sources: Source[]
  /** Etichetta del titolo (default `labels.title`, "Fonti") */
  label?: string
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<SourcesLabels>
  /** Elenco richiudibile (default true) */
  collapsible?: boolean
  defaultOpen?: boolean
}

export function Sources({ sources, label: labelProp, labels, collapsible = true, defaultOpen = true, className, ...props }: SourcesProps) {
  const label = labelProp ?? labels?.title ?? sourcesLabelsIt.title
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  const isOpen = !collapsible || open
  const Heading = collapsible ? "button" : "div"
  return (
    <div data-slot="sources" className={cn("w-full", className)} {...props}>
      <Heading
        {...(collapsible ? { type: "button" as const, onClick: () => setOpen(!open), "aria-expanded": open, "aria-controls": id } : {})}
        className={cn(
          "group/src -mx-1 inline-flex items-center gap-2 rounded-lg px-1 py-1 text-sm font-medium text-muted-foreground outline-none",
          collapsible && "cursor-pointer transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        )}
      >
        <span className="flex -space-x-1">
          {sources.slice(0, 3).map((s, i) => (
            <SourceFavicon key={i} source={s} className="size-[18px] ring-2 ring-background" />
          ))}
        </span>
        {label} · {sources.length}
        {collapsible && <ChevronDown className={cn("size-3.5 opacity-60 transition-transform duration-200", !open && "-rotate-90")} />}
      </Heading>
      <div id={id} inert={!isOpen} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="overflow-hidden">
          <ol className="grid gap-2 pt-2 sm:grid-cols-2">
            {sources.map((s, i) => (
              <li key={s.url + i}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group/card flex h-full items-start gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs transition-all outline-none hover:border-brand/30 hover:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[11px] font-medium text-muted-foreground transition-colors group-hover/card:bg-brand/12 group-hover/card:text-brand">
                    {i + 1}
                  </span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="line-clamp-2 text-sm leading-snug font-medium">{s.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <SourceFavicon source={s} className="size-3.5 text-[8px]" />
                      <span className="truncate">{getDomain(s.url)}</span>
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:opacity-100" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
