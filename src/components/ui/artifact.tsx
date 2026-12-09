import * as React from "react"
import { createPortal } from "react-dom"
import { BarChart3, Check, ChevronLeft, ChevronRight, Code2, Copy, Download, Eye, FileText, Globe, Maximize2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { CodeBlock, getLanguageName, type CodeBlockLabels } from "@/components/ui/code-block"

/* ───────────────── Tipi ───────────────── */

export type ArtifactType = "document" | "code" | "chart" | "web"

export interface ArtifactVersion {
  /** Contenuto sorgente della versione (testo, codice, HTML…) */
  content: string
  /** Nota della versione, es. "Aggiunto il footer" */
  note?: string
  /** Anteprima personalizzata per questa versione */
  preview?: React.ReactNode
}

export interface ArtifactLabels {
  /** Nomi dei tipi */
  types: Record<ArtifactType, string>
  /** Etichetta breve della versione: "v2" */
  version: (n: number) => string
  /** Annuncio della versione corrente: "Versione 2 di 3" */
  versionOf: (n: number, total: number) => string
  previousVersion: string
  nextVersion: string
  copy: string
  copied: string
  download: string
  open: string
  close: string
  preview: string
  code: string
  /** Nome accessibile della maniglia di ridimensionamento */
  resize: string
  /** Testo per tipi senza anteprima */
  noPreview: string
  /** Nome accessibile del pannello */
  panel: (title: string) => string
}

export const artifactLabelsIt: ArtifactLabels = {
  types: { document: "Documento", code: "Codice", chart: "Grafico", web: "Pagina web" },
  version: (n) => `v${n}`,
  versionOf: (n, total) => `Versione ${n} di ${total}`,
  previousVersion: "Versione precedente",
  nextVersion: "Versione successiva",
  copy: "Copia",
  copied: "Copiato",
  download: "Scarica",
  open: "Apri",
  close: "Chiudi pannello",
  preview: "Anteprima",
  code: "Codice",
  resize: "Ridimensiona il pannello",
  noPreview: "Nessuna anteprima disponibile per questa versione.",
  panel: (title) => `Artefatto: ${title}`,
}

const typeIcon: Record<ArtifactType, typeof FileText> = { document: FileText, code: Code2, chart: BarChart3, web: Globe }
const typeExt: Record<ArtifactType, string> = { document: "md", code: "txt", chart: "json", web: "html" }

/* ───────────────── Utilità ───────────────── */

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value ?? internal
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInternal(next)
      onChange?.(next)
    },
    [value, onChange]
  )
  return [current, set] as const
}

function slugify(s: string) {
  return (
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "artefatto"
  )
}

function downloadText(content: string, filename: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function useCopy() {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])
  const copy = (text: string) => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})
  return [copied, copy] as const
}

const iconBtn =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.94] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

/* ───────────────── Navigatore versioni ───────────────── */

export interface ArtifactVersionNavProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  index: number
  total: number
  onIndexChange: (index: number) => void
  labels?: Partial<ArtifactLabels>
  size?: "sm" | "default"
}

export function ArtifactVersionNav({ index, total, onIndexChange, labels, size = "default", className, ...props }: ArtifactVersionNavProps) {
  const l = { ...artifactLabelsIt, ...labels }
  if (total < 2) return null
  const btn = cn(iconBtn, size === "sm" ? "size-6 rounded-md [&_svg]:size-3.5" : "size-7 rounded-lg [&_svg]:size-3.5")
  return (
    <div
      role="group"
      aria-label={l.versionOf(index + 1, total)}
      data-slot="artifact-version-nav"
      className={cn("inline-flex items-center gap-0.5 rounded-[10px] bg-muted/60 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-white/[0.04]", className)}
      {...props}
    >
      <button type="button" className={btn} aria-label={l.previousVersion} disabled={index === 0} onClick={() => onIndexChange(index - 1)}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <span aria-live="polite" className="min-w-[4.5ch] text-center font-mono text-[11.5px] font-medium text-foreground/80 tabular-nums">
        <span className="sr-only">{l.versionOf(index + 1, total)}</span>
        <span aria-hidden="true">
          {l.version(index + 1)}
          <span className="text-muted-foreground">/{total}</span>
        </span>
      </span>
      <button type="button" className={btn} aria-label={l.nextVersion} disabled={index === total - 1} onClick={() => onIndexChange(index + 1)}>
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  )
}

/* ───────────────── Props comuni ───────────────── */

interface ArtifactBaseProps {
  title: string
  type: ArtifactType
  versions: ArtifactVersion[]
  /** Versione selezionata (indice, default: ultima) */
  version?: number
  defaultVersion?: number
  onVersionChange?: (index: number) => void
  /** Linguaggio del sorgente per la scheda Codice (es. "tsx", "html") */
  language?: string
  /** Nome del file scaricato (default: titolo + estensione) */
  filename?: string
  /** Anteprima personalizzata; altrimenti: iframe per "web", testo per "document", codice per "code" */
  renderPreview?: (version: ArtifactVersion, index: number) => React.ReactNode
  /** Sostituisce il download predefinito (file di testo) */
  onDownload?: (version: ArtifactVersion, index: number) => void
  labels?: Partial<ArtifactLabels>
  codeLabels?: Partial<CodeBlockLabels>
}

function filenameFor(title: string, type: ArtifactType, language?: string, filename?: string) {
  if (filename) return filename
  const ext = language && language !== "text" ? (language === "python" ? "py" : language === "bash" ? "sh" : language) : typeExt[type]
  return `${slugify(title)}.${ext}`
}

/* ───────────────── Pannello ───────────────── */

export interface ArtifactPanelProps extends ArtifactBaseProps, Omit<React.ComponentProps<"aside">, "title"> {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** "overlay": fisso a destra del viewport (default). "inline": nel flusso, per layout chat a due colonne */
  mode?: "overlay" | "inline"
  /** Larghezza in px (controllata o iniziale) */
  width?: number
  defaultWidth?: number
  onWidthChange?: (width: number) => void
  minWidth?: number
  maxWidth?: number
  /** Scheda iniziale */
  defaultTab?: "preview" | "code"
  /** Permessi della sandbox dell'iframe per il tipo "web" (default: nessuno) */
  sandbox?: string
}

export function ArtifactPanel({
  title,
  type,
  versions,
  version,
  defaultVersion,
  onVersionChange,
  language,
  filename,
  renderPreview,
  onDownload,
  labels,
  codeLabels,
  open = true,
  onOpenChange,
  mode = "overlay",
  width: widthProp,
  defaultWidth = 640,
  onWidthChange,
  minWidth = 360,
  maxWidth = 1100,
  defaultTab = "preview",
  sandbox = "",
  className,
  ...props
}: ArtifactPanelProps) {
  const l = { ...artifactLabelsIt, ...labels }
  const [index, setIndex] = useControllable(version, defaultVersion ?? versions.length - 1, onVersionChange)
  const safeIndex = Math.min(Math.max(index, 0), versions.length - 1)
  const current = versions[safeIndex]
  const [width, setWidthRaw] = useControllable(widthProp, defaultWidth, onWidthChange)
  const [tab, setTab] = React.useState<"preview" | "code">(type === "code" && !renderPreview ? "code" : defaultTab)
  const [copied, copy] = useCopy()
  const [dragging, setDragging] = React.useState(false)
  const panelRef = React.useRef<HTMLElement>(null)
  const id = React.useId()
  const Icon = typeIcon[type]
  const lang = language ?? (type === "web" ? "html" : type === "chart" ? "json" : "text")

  const clampWidth = React.useCallback(
    (w: number) => {
      const vwMax = typeof window === "undefined" ? maxWidth : Math.min(maxWidth, window.innerWidth - 24)
      return Math.round(Math.min(Math.max(w, minWidth), Math.max(vwMax, minWidth)))
    },
    [minWidth, maxWidth]
  )
  const setWidth = (w: number) => setWidthRaw(clampWidth(w))

  // Presenza per l'animazione d'uscita (solo overlay)
  const [mounted, setMounted] = React.useState(open)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (open || !mounted) return
    const t = window.setTimeout(() => setMounted(false), 220)
    return () => window.clearTimeout(t)
  }, [open, mounted])

  // Focus nel pannello all'apertura, ritorno all'elemento precedente alla chiusura
  React.useEffect(() => {
    if (!open || mode !== "overlay") return
    const previous = document.activeElement as HTMLElement | null
    panelRef.current?.focus({ preventScroll: true })
    return () => {
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [open, mode])

  const onResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    const startX = e.clientX
    const startW = width
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    setDragging(true)
    const move = (ev: PointerEvent) => setWidth(startW + (startX - ev.clientX))
    const up = () => {
      setDragging(false)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
  }

  const onResizeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 64 : 16
    if (e.key === "ArrowLeft") setWidth(width + step)
    else if (e.key === "ArrowRight") setWidth(width - step)
    else if (e.key === "Home") setWidth(maxWidth)
    else if (e.key === "End") setWidth(minWidth)
    else return
    e.preventDefault()
  }

  const download = () => {
    if (onDownload) return onDownload(current, safeIndex)
    downloadText(current.content, filenameFor(title, type, language, filename), type === "web" ? "text/html" : "text/plain")
  }

  const preview = (() => {
    if (current.preview) return current.preview
    if (renderPreview) return renderPreview(current, safeIndex)
    if (type === "web")
      return <iframe title={title} srcDoc={current.content} sandbox={sandbox} className="min-h-[360px] w-full flex-1 rounded-xl bg-white shadow-[0_0_0_1px_var(--border)]" />
    if (type === "document")
      return <div className="mx-auto max-w-[68ch] text-[15px] leading-7 whitespace-pre-wrap text-foreground/90">{current.content}</div>
    if (type === "code") return <CodeBlock code={current.content} language={lang} labels={codeLabels} />
    return <p className="text-sm text-muted-foreground">{l.noPreview}</p>
  })()

  if (mode === "overlay" && (!mounted || typeof document === "undefined")) return null
  if (mode === "inline" && !open) return null
  const state = open ? "open" : "closed"

  const panel = (
    <aside
      ref={panelRef}
      tabIndex={-1}
      role={mode === "overlay" ? "dialog" : "complementary"}
      aria-modal={mode === "overlay" ? false : undefined}
      aria-label={l.panel(title)}
      data-slot="artifact-panel"
      data-state={state}
      onKeyDown={(e) => {
        if (e.key === "Escape" && mode === "overlay") {
          e.stopPropagation()
          onOpenChange?.(false)
        }
      }}
      style={{ width: mode === "overlay" ? `min(${width}px, 100vw)` : width }}
      className={cn(
        "flex flex-col bg-card text-card-foreground outline-none",
        mode === "overlay"
          ? cn(
              "fixed inset-y-0 right-0 z-50 max-w-full",
              "shadow-[0_0_0_1px_var(--border),-24px_0_64px_-24px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_var(--border),inset_1px_0_0_rgb(255_255_255/0.04),-24px_0_64px_-24px_rgb(0_0_0/0.7)]",
              "transition-[translate,opacity] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
              "data-[state=closed]:pointer-events-none data-[state=closed]:translate-x-8 data-[state=closed]:opacity-0",
              "starting:translate-x-8 starting:opacity-0"
            )
          : "relative h-full min-w-0 shrink-0 rounded-2xl shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        dragging && "transition-none select-none",
        className
      )}
      {...props}
    >
      {/* Maniglia di ridimensionamento */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={l.resize}
        aria-valuenow={width}
        aria-valuemin={minWidth}
        aria-valuemax={maxWidth}
        tabIndex={0}
        onPointerDown={onResizePointerDown}
        onKeyDown={onResizeKeyDown}
        onDoubleClick={() => setWidth(defaultWidth)}
        data-dragging={dragging ? "" : undefined}
        className="group/resize absolute inset-y-0 -left-1.5 z-10 hidden w-3 cursor-col-resize touch-none outline-none sm:block"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition-[background-color,width] duration-150",
            "group-hover/resize:w-[3px] group-hover/resize:bg-brand/40 group-focus-visible/resize:w-[3px] group-focus-visible/resize:bg-brand group-data-dragging/resize:w-[3px] group-data-dragging/resize:bg-brand"
          )}
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 h-9 w-1.5 -translate-1/2 rounded-full bg-border shadow-[0_0_0_3px_var(--card)] transition-colors group-hover/resize:bg-brand group-focus-visible/resize:bg-brand group-data-dragging/resize:bg-brand"
        />
      </div>

      {/* Intestazione */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border/70 px-4 py-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] dark:bg-brand/15 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
          <Icon aria-hidden="true" className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">{title}</h2>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {l.types[type]}
            {current.note ? <> · {current.note}</> : null}
          </p>
        </div>
        <ArtifactVersionNav index={safeIndex} total={versions.length} onIndexChange={setIndex} labels={labels} />
        {(mode === "overlay" || onOpenChange) && (
          <button type="button" className={iconBtn} aria-label={l.close} onClick={() => onOpenChange?.(false)}>
            <X aria-hidden="true" />
          </button>
        )}
      </header>

      {/* Schede e azioni */}
      <div className="flex shrink-0 items-center gap-2 px-4 pt-3">
        <div role="tablist" aria-label={title} className="inline-flex h-9 items-center gap-0.5 rounded-xl bg-muted/80 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25"
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
            e.preventDefault()
            const next = tab === "preview" ? "code" : "preview"
            setTab(next)
            ;(e.currentTarget.querySelector(`#${CSS.escape(`${id}-tab-${next}`)}`) as HTMLElement | null)?.focus()
          }}
        >
          {(["preview", "code"] as const).map((t) => {
            const TabIcon = t === "preview" ? Eye : Code2
            const active = tab === t
            return (
              <button
                key={t}
                id={`${id}-tab-${t}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`${id}-panel`}
                tabIndex={active ? 0 : -1}
                onClick={() => setTab(t)}
                data-state={active ? "active" : "inactive"}
                className={cn(
                  "inline-flex h-full cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-semibold text-muted-foreground outline-none transition-[color,background-color,box-shadow,transform] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]",
                  "data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_0_0_1px_var(--border),0_1px_3px_rgb(0_0_0/0.08)] dark:data-[state=active]:bg-input/50 dark:data-[state=active]:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_var(--input)]",
                  "[&[data-state=active]>svg]:text-brand"
                )}
              >
                <TabIcon aria-hidden="true" className="size-3.5" />
                {t === "preview" ? l.preview : l.code}
              </button>
            )
          })}
        </div>
        <div className="ml-auto flex items-center gap-0.5">
          <button type="button" className={cn(iconBtn, copied && "text-success hover:text-success")} aria-label={copied ? l.copied : l.copy} title={l.copy} onClick={() => copy(current.content)}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </button>
          <button type="button" className={iconBtn} aria-label={l.download} title={l.download} onClick={download}>
            <Download aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Contenuto */}
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${tab}`}
        className="min-h-0 flex-1 overflow-auto p-4 [scrollbar-width:thin]"
      >
        <div key={`${tab}-${safeIndex}`} className="flex h-full flex-col motion-safe:animate-[prompto-artifact-in_220ms_cubic-bezier(.2,.8,.2,1)]">
          {tab === "preview" ? (
            preview
          ) : (
            <CodeBlock code={current.content} language={lang} filename={filenameFor(title, type, language, filename)} labels={codeLabels} />
          )}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? l.copied : ""}
      </span>
      <style href="prompto-artifact" precedence="prompto">{`@keyframes prompto-artifact-in{from{opacity:0;transform:translateY(6px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}`}</style>
    </aside>
  )

  return mode === "overlay" ? createPortal(panel, document.body) : panel
}

/* ───────────────── Card ───────────────── */

export interface ArtifactProps extends ArtifactBaseProps, Omit<React.ComponentProps<"div">, "title"> {
  /** Breve descrizione sotto il titolo */
  description?: React.ReactNode
  /** Pannello aperto (controllato) */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Props inoltrate al pannello (larghezza, mode…). Con mode "inline" il pannello va renderizzato da te. */
  panelProps?: Partial<Omit<ArtifactPanelProps, keyof ArtifactBaseProps>>
  /** Mostra una piccola anteprima del sorgente nella card */
  showSnippet?: boolean
}

export function Artifact({
  title,
  type,
  versions,
  version,
  defaultVersion,
  onVersionChange,
  language,
  filename,
  renderPreview,
  onDownload,
  labels,
  codeLabels,
  description,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  panelProps,
  showSnippet = true,
  className,
  ...props
}: ArtifactProps) {
  const l = { ...artifactLabelsIt, ...labels }
  const [index, setIndex] = useControllable(version, defaultVersion ?? versions.length - 1, onVersionChange)
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const [copied, copy] = useCopy()
  const safeIndex = Math.min(Math.max(index, 0), versions.length - 1)
  const current = versions[safeIndex]
  const Icon = typeIcon[type]
  const subtitle = [l.types[type], language && type === "code" ? getLanguageName(language) : null].filter(Boolean).join(" · ")
  const snippet = current.content.split("\n").filter((s) => s.trim()).slice(0, 3).join("\n")

  return (
    <div
      data-slot="artifact"
      data-state={open ? "open" : "closed"}
      className={cn(
        "group/artifact relative w-full max-w-md overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "transition-[box-shadow,transform] duration-200 ease-out hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_-16px_rgb(0_0_0/0.18)] motion-safe:hover:-translate-y-px",
        "dark:hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-16px_rgb(0_0_0/0.6)]",
        "data-[state=open]:shadow-[0_0_0_1.5px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_14%,transparent),0_12px_32px_-16px_rgb(0_0_0/0.12)]",
        "dark:data-[state=open]:shadow-[0_0_0_1.5px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_22%,transparent),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3 p-3.5">
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] dark:bg-brand/15 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="line-clamp-2 max-w-full cursor-pointer text-left font-display text-[15px] leading-tight font-semibold tracking-[-0.02em] outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-4 focus-visible:after:ring-brand/25"
          >
            {title}
          </button>
          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <span>{subtitle}</span>
            <span aria-hidden="true">·</span>
            <span className="rounded-full bg-brand/10 px-1.5 font-mono text-[10.5px] font-medium text-brand tabular-nums ring-1 ring-brand/20 ring-inset">{l.version(safeIndex + 1)}</span>
          </p>
          {description && <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-foreground/75">{description}</p>}
        </div>
      </div>

      {showSnippet && snippet && (
        <div aria-hidden="true" className="relative mx-3.5 mb-3 overflow-hidden rounded-[10px] bg-muted/50 px-3 py-2 font-mono text-[11.5px] leading-[18px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
          <pre className="truncate whitespace-pre">{snippet}</pre>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-b from-transparent to-[color-mix(in_oklch,var(--muted)_50%,var(--card))]" />
        </div>
      )}

      <div className="relative z-[1] flex items-center gap-1 border-t border-border/70 bg-muted/30 px-2.5 py-2 dark:bg-white/[0.02]">
        <ArtifactVersionNav index={safeIndex} total={versions.length} onIndexChange={setIndex} labels={labels} size="sm" />
        <div className="ml-auto flex items-center gap-0.5">
          <button type="button" className={cn(iconBtn, "size-7 rounded-lg [&_svg]:size-3.5", copied && "text-success hover:text-success")} aria-label={copied ? l.copied : l.copy} title={l.copy} onClick={() => copy(current.content)}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </button>
          <button
            type="button"
            className={cn(iconBtn, "size-7 rounded-lg [&_svg]:size-3.5")}
            aria-label={l.download}
            title={l.download}
            onClick={() => (onDownload ? onDownload(current, safeIndex) : downloadText(current.content, filenameFor(title, type, language, filename), type === "web" ? "text/html" : "text/plain"))}
          >
            <Download aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-1 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[9px] bg-primary px-2.5 text-[12.5px] font-semibold text-primary-foreground outline-none bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)] transition-[transform,background-color] duration-150 hover:bg-primary/92 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.4)]"
          >
            <Maximize2 aria-hidden="true" className="size-3.5" />
            {l.open}
          </button>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {copied ? l.copied : ""}
      </span>

      {panelProps?.mode !== "inline" && (
        <ArtifactPanel
          title={title}
          type={type}
          versions={versions}
          version={safeIndex}
          onVersionChange={setIndex}
          language={language}
          filename={filename}
          renderPreview={renderPreview}
          onDownload={onDownload}
          labels={labels}
          codeLabels={codeLabels}
          {...panelProps}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </div>
  )
}
