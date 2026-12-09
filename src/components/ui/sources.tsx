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
        "fixed z-50 w-[300px] overflow-hidden rounded-xl bg-popover p-3.5 text-popover-foreground before:pointer-events-none before:absolute before:inset-x-5 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,color-mix(in_oklch,var(--brand)_50%,transparent),transparent)] shadow-[0_0_0_1px_var(--border),0_4px_8px_-2px_rgb(0_0_0/0.06),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        pos ? "motion-safe:animate-in" : "invisible"
      )}
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="flex size-6 items-center justify-center rounded-[7px] bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/30 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
          <SourceFavicon source={source} />
        </span>
        <span className="truncate font-medium">{getDomain(source.url)}</span>
        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand/10 px-1.5 font-mono text-[10.5px] font-semibold text-brand tabular-nums ring-1 ring-brand/20 ring-inset dark:bg-brand/20">{index}</span>
      </div>
      <a
        href={source.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 line-clamp-2 block font-display text-sm leading-snug font-semibold tracking-[-0.02em] outline-none underline-offset-4 decoration-brand/40 hover:text-brand hover:underline focus-visible:underline"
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
          "mx-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] -translate-y-[0.1em] items-center justify-center rounded-full bg-muted px-1.5 align-middle font-mono text-[10.5px] font-semibold text-muted-foreground no-underline outline-none shadow-[inset_0_0_0_1px_var(--border)] transition-[color,background-color,box-shadow] duration-150",
          "hover:bg-brand/10 hover:text-brand hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)] focus-visible:ring-4 focus-visible:ring-brand/25",
          open && "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]",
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
          "group/src -mx-2 inline-flex items-center gap-2 rounded-full px-2 py-1 text-sm font-semibold text-muted-foreground outline-none",
          collapsible && "cursor-pointer transition-[color,background-color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
        )}
      >
        <span className="flex -space-x-1">
          {sources.slice(0, 3).map((s, i) => (
            <SourceFavicon key={i} source={s} className="size-[18px] rounded-full ring-2 ring-background" />
          ))}
        </span>
        {label}
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-semibold text-foreground/70 tabular-nums ring-1 ring-border ring-inset dark:bg-input/30">
          {sources.length}
        </span>
        {collapsible && <ChevronDown className={cn("size-3.5 opacity-60 transition-transform duration-200", !open && "-rotate-90")} />}
      </Heading>
      <div id={id} inert={!isOpen} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="-mx-1.5 min-h-0 overflow-hidden">
          <ol className="grid gap-2 px-1.5 pt-2 pb-1.5 sm:grid-cols-2">
            {sources.map((s, i) => (
              <li key={s.url + i}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group/card flex h-full items-start gap-3 rounded-xl bg-card p-3 text-card-foreground outline-none shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_20px_-14px_rgb(0_0_0/0.14)] transition-[box-shadow,transform] duration-200 ease-out hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_2px_4px_rgb(0_0_0/0.04),0_12px_28px_-14px_color-mix(in_oklch,var(--brand)_40%,transparent)] focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.98] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"
                >
                  <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[10.5px] font-semibold text-muted-foreground tabular-nums ring-1 ring-border ring-inset transition-[background-color,color,box-shadow] duration-150 group-hover/card:bg-brand/10 group-hover/card:text-brand group-hover/card:ring-brand/25 dark:bg-input/30">
                    {i + 1}
                  </span>
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="line-clamp-2 text-sm leading-snug font-semibold tracking-[-0.01em]">{s.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <SourceFavicon source={s} className="size-3.5 text-[8px]" />
                      <span className="truncate">{getDomain(s.url)}</span>
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-brand opacity-0 transition-[opacity,transform] duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:opacity-100" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
