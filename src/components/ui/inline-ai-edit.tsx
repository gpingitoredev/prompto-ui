import * as React from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, CornerDownLeft, Languages, Maximize2, Minimize2, RotateCcw, SpellCheck2, Sparkles, SlidersHorizontal, X } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi ───────────────── */

export type InlineAiAction = "improve" | "shorten" | "lengthen" | "fix" | "translate" | "tone"

export interface InlineAiOption {
  id: string
  label: string
}

export interface InlineAiRequest {
  action: InlineAiAction
  /** Testo selezionato */
  text: string
  /** Lingua scelta (solo translate) */
  language?: InlineAiOption
  /** Tono scelto (solo tone) */
  tone?: InlineAiOption
  /** Tutto il testo, come contesto */
  context: string
  /** Annullato quando l'utente rifiuta o riprova */
  signal: AbortSignal
}

/** Restituisci una stringa, una Promise o un AsyncIterable di frammenti (streaming reale). */
export type InlineAiRewrite = (request: InlineAiRequest) => string | Promise<string> | AsyncIterable<string>

export interface InlineAiEditLabels {
  /** aria-label del campo */
  field: string
  toolbar: string
  actions: Record<InlineAiAction, string>
  languages: InlineAiOption[]
  tones: InlineAiOption[]
  /** Stato durante la generazione */
  working: string
  accept: string
  reject: string
  retry: string
  error: string
  done: string
  /** Suggerimento sotto il campo */
  hint: string
}

export const inlineAiEditLabelsIt: InlineAiEditLabels = {
  field: "Testo",
  toolbar: "Modifica con l'AI",
  actions: { improve: "Migliora", shorten: "Accorcia", lengthen: "Allunga", fix: "Correggi", translate: "Traduci", tone: "Tono" },
  languages: [
    { id: "en", label: "Inglese" },
    { id: "fr", label: "Francese" },
    { id: "de", label: "Tedesco" },
    { id: "es", label: "Spagnolo" },
  ],
  tones: [
    { id: "professional", label: "Professionale" },
    { id: "friendly", label: "Amichevole" },
    { id: "confident", label: "Sicuro" },
    { id: "casual", label: "Informale" },
  ],
  working: "Riscrivo…",
  accept: "Accetta",
  reject: "Rifiuta",
  retry: "Riprova",
  error: "Non è stato possibile riscrivere il testo. Riprova.",
  done: "Anteprima pronta",
  hint: "Seleziona del testo per usare l'AI · ⌘J / Ctrl+J per aprire gli strumenti",
}

const ICONS: Record<InlineAiAction, typeof Sparkles> = {
  improve: Sparkles,
  shorten: Minimize2,
  lengthen: Maximize2,
  fix: SpellCheck2,
  translate: Languages,
  tone: SlidersHorizontal,
}

const CSS = `
@keyframes prompto-iae-caret{0%,100%{opacity:1}50%{opacity:0}}
@keyframes prompto-iae-flash{from{background-color:color-mix(in oklch,var(--brand) 28%,transparent)}to{background-color:transparent}}
@keyframes prompto-iae-shine{from{background-position:150% 0}to{background-position:-50% 0}}
@media (prefers-reduced-motion:reduce){[data-slot=inline-ai-edit] *,[data-slot=inline-ai-edit-panel] *{animation:none!important}}
`

type Phase = "idle" | "toolbar" | "streaming" | "done" | "error"
type Job = { action: InlineAiAction; language?: InlineAiOption; tone?: InlineAiOption }

function isAsyncIterable(x: unknown): x is AsyncIterable<string> {
  return !!x && typeof (x as AsyncIterable<string>)[Symbol.asyncIterator] === "function"
}

/* ───────────────── Componente ───────────────── */

export interface InlineAiEditProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onRewrite: InlineAiRewrite
  /** Azioni mostrate nella barra (default: tutte) */
  actions?: InlineAiAction[]
  /** Classi del contenitore esterno */
  containerClassName?: string
  /** Nasconde il suggerimento sotto il campo */
  hideHint?: boolean
  labels?: Partial<InlineAiEditLabels>
}

export function InlineAiEdit({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onRewrite,
  actions = ["improve", "shorten", "lengthen", "fix", "translate", "tone"],
  containerClassName,
  hideHint,
  labels: labelsProp,
  className,
  rows = 6,
  onKeyDown,
  ...props
}: InlineAiEditProps) {
  const labels = { ...inlineAiEditLabelsIt, ...labelsProp }
  const uid = React.useId()
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  const [range, setRange] = React.useState<{ start: number; end: number } | null>(null)
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [draft, setDraft] = React.useState("")
  const [job, setJob] = React.useState<Job | null>(null)
  const [submenu, setSubmenu] = React.useState<"translate" | "tone" | null>(null)
  const [flash, setFlash] = React.useState<{ start: number; end: number; key: number } | null>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number; below: boolean } | null>(null)

  const taRef = React.useRef<HTMLTextAreaElement>(null)
  const backRef = React.useRef<HTMLDivElement>(null)
  const markRef = React.useRef<HTMLElement>(null)
  const floatRef = React.useRef<HTMLDivElement>(null)
  const abortRef = React.useRef<AbortController | null>(null)

  const setValue = (v: string) => {
    if (valueProp === undefined) setInner(v)
    onValueChange?.(v)
  }

  /* Selezione */
  const readSelection = () => {
    const ta = taRef.current
    if (!ta || phase === "streaming" || phase === "done" || phase === "error") return
    const { selectionStart: s, selectionEnd: e } = ta
    if (e > s && value.slice(s, e).trim()) {
      setRange({ start: s, end: e })
      setPhase("toolbar")
    } else {
      setRange(null)
      setPhase("idle")
      setSubmenu(null)
    }
  }

  const close = (refocus = true) => {
    abortRef.current?.abort()
    const r = range
    setPhase("idle")
    setRange(null)
    setSubmenu(null)
    setDraft("")
    if (refocus && taRef.current) {
      taRef.current.focus({ preventScroll: true })
      if (r) taRef.current.setSelectionRange(r.start, r.end)
    }
  }

  /* Generazione */
  const run = async (j: Job) => {
    if (!range) return
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setJob(j)
    setSubmenu(null)
    setDraft("")
    setPhase("streaming")
    const text = value.slice(range.start, range.end)
    try {
      const res = onRewrite({ ...j, text, context: value, signal: ctrl.signal })
      if (isAsyncIterable(res)) {
        let acc = ""
        for await (const chunk of res) {
          if (ctrl.signal.aborted) return
          acc += chunk
          setDraft(acc)
        }
      } else {
        const full = await res
        if (ctrl.signal.aborted) return
        // Streaming simulato parola per parola
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (reduce) setDraft(full)
        else {
          const parts = full.match(/\S+\s*/g) ?? [full]
          let acc = ""
          for (const p of parts) {
            await new Promise((r) => window.setTimeout(r, 28 + Math.random() * 40))
            if (ctrl.signal.aborted) return
            acc += p
            setDraft(acc)
          }
        }
      }
      if (!ctrl.signal.aborted) setPhase("done")
    } catch {
      if (!ctrl.signal.aborted) setPhase("error")
    }
  }

  const accept = () => {
    if (!range || phase !== "done") return
    const next = value.slice(0, range.start) + draft + value.slice(range.end)
    const end = range.start + draft.length
    setValue(next)
    setFlash({ start: range.start, end, key: Date.now() })
    setPhase("idle")
    setRange(null)
    setDraft("")
    requestAnimationFrame(() => {
      taRef.current?.focus({ preventScroll: true })
      taRef.current?.setSelectionRange(end, end)
    })
  }

  React.useEffect(() => {
    if (!flash) return
    const t = window.setTimeout(() => setFlash(null), 1200)
    return () => window.clearTimeout(t)
  }, [flash])

  React.useEffect(() => () => abortRef.current?.abort(), [])

  /* Posizionamento della barra/anteprima sopra la selezione */
  const open = phase !== "idle" && !!range
  React.useLayoutEffect(() => {
    if (!open) return
    const update = () => {
      const mark = markRef.current
      const fl = floatRef.current
      const ta = taRef.current
      if (!mark || !fl || !ta) return
      const rects = mark.getClientRects()
      const first = rects[0] ?? mark.getBoundingClientRect()
      const last = rects[rects.length - 1] ?? first
      const box = ta.getBoundingClientRect()
      const w = fl.offsetWidth
      const h = fl.offsetHeight
      const vw = document.documentElement.clientWidth
      const top = Math.max(first.top, box.top)
      const below = top - h - 10 < 8
      const y = below ? Math.min(last.bottom, box.bottom) + 10 : top - h - 10
      const x = Math.max(8, Math.min(first.left, vw - w - 8))
      setPos({ x: Math.round(x), y: Math.round(y), below })
    }
    update()
    const ro = new ResizeObserver(update)
    if (floatRef.current) ro.observe(floatRef.current)
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    return () => {
      ro.disconnect()
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
    }
  }, [open, range, phase, draft])

  // Click fuori chiude (rifiuta)
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (floatRef.current?.contains(t) || taRef.current?.contains(t)) return
      close(false)
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
  })

  // Focus sull'anteprima appena pronta
  React.useEffect(() => {
    if (phase === "done") floatRef.current?.querySelector<HTMLElement>("[data-accept]")?.focus({ preventScroll: true })
    if (phase === "error") floatRef.current?.querySelector<HTMLElement>("[data-retry]")?.focus({ preventScroll: true })
  }, [phase])

  /* Tastiera */
  const onTextareaKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j" && phase === "toolbar") {
      e.preventDefault()
      floatRef.current?.querySelector<HTMLElement>("[data-tool]")?.focus()
    } else if (e.key === "Escape" && phase === "toolbar") {
      e.preventDefault()
      const end = range?.end ?? 0
      close(false)
      taRef.current?.setSelectionRange(end, end)
    } else if (e.key === "Escape" && open) {
      e.preventDefault()
      close()
    }
  }

  const onToolbarKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(floatRef.current?.querySelectorAll<HTMLElement>("[data-tool]") ?? [])
    const i = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.preventDefault()
      if (submenu) {
        setSubmenu(null)
        return
      }
      close()
      return
    }
    if (i < 0) return
    if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
      e.preventDefault()
      setSubmenu(null)
      const n = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length
      items[n]?.focus()
    }
  }

  const onPanelKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault()
      close()
    } else if (e.key === "Enter" && phase === "done" && !(e.target instanceof HTMLButtonElement && !e.target.dataset.accept)) {
      e.preventDefault()
      accept()
    }
  }

  // Testo dello sfondo (evidenziazione della selezione / del testo appena sostituito)
  const hl = open && range ? range : flash
  const backdrop = hl ? (
    <>
      {value.slice(0, hl.start)}
      <mark
        ref={markRef}
        key={flash && !open ? flash.key : "sel"}
        className={cn("rounded-[4px] text-transparent", open ? "bg-brand/18 dark:bg-brand/30" : "bg-transparent")}
        style={!open ? { animation: "prompto-iae-flash 1.2s ease-out" } : undefined}
      >
        {value.slice(hl.start, hl.end)}
      </mark>
      {value.slice(hl.end)}
      {"\n"}
    </>
  ) : (
    value + "\n"
  )

  const fieldText = "px-4 py-3 text-sm leading-6 font-sans tracking-[inherit] whitespace-pre-wrap break-words [overflow-wrap:anywhere] [scrollbar-gutter:stable]"

  const toolBtn =
    "group/tool inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-foreground/85 outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.96] aria-expanded:bg-brand/10 aria-expanded:text-brand [&_svg]:size-4 [&_svg]:text-muted-foreground [&_svg]:transition-colors hover:[&_svg]:text-brand focus-visible:[&_svg]:text-brand aria-expanded:[&_svg]:text-brand"

  const sub = (kind: "translate" | "tone", alignEnd = false) => {
    const opts = kind === "translate" ? labels.languages : labels.tones
    return (
      <div
        role="menu"
        id={`${uid}-${kind}`}
        aria-label={labels.actions[kind]}
        className={cn("absolute top-full z-10 mt-1.5 w-44 rounded-xl bg-popover p-1.5 shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.22)] motion-safe:animate-in dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_12px_32px_-12px_rgb(0_0_0/0.55)]", alignEnd ? "right-0" : "left-0")}
        onKeyDown={(e) => {
          const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]"))
          const i = items.indexOf(document.activeElement as HTMLElement)
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            e.stopPropagation()
            items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus()
          } else if (e.key === "Escape" || e.key === "ArrowLeft") {
            e.preventDefault()
            e.stopPropagation()
            setSubmenu(null)
            floatRef.current?.querySelector<HTMLElement>(`[data-sub="${kind}"]`)?.focus()
          } else if (e.key === "ArrowRight") e.stopPropagation()
        }}
      >
        {opts.map((o) => (
          <button
            key={o.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => run(kind === "translate" ? { action: kind, language: o } : { action: kind, tone: o })}
            className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-[13px] outline-none transition-colors duration-100 hover:bg-accent focus-visible:bg-brand/10 focus-visible:text-brand"
          >
            {o.label}
          </button>
        ))}
      </div>
    )
  }

  const jobLabel = job ? `${labels.actions[job.action]}${job.language ? ` · ${job.language.label}` : job.tone ? ` · ${job.tone.label}` : ""}` : ""
  const JobIcon = job ? ICONS[job.action] : Sparkles

  return (
    <div data-slot="inline-ai-edit" className={cn("flex w-full flex-col gap-2", containerClassName)}>
      <style href="prompto-inline-ai-edit" precedence="prompto">
        {CSS}
      </style>
      <div
        className={cn(
          "relative rounded-2xl bg-muted/50 shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 dark:bg-input/20",
          "hover:bg-muted/70 focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent)] dark:hover:bg-input/30 dark:focus-within:bg-input/10",
          "dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]"
        )}
      >
        <div ref={backRef} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden text-transparent", fieldText)}>
          {backdrop}
        </div>
        <textarea
          ref={taRef}
          rows={rows}
          value={value}
          aria-label={props["aria-label"] ?? labels.field}
          aria-describedby={hideHint ? undefined : `${uid}-hint`}
          onChange={(e) => {
            setValue(e.target.value)
            if (phase === "toolbar") {
              setPhase("idle")
              setRange(null)
            }
          }}
          onSelect={readSelection}
          onMouseUp={readSelection}
          onKeyUp={(e) => {
            if (e.shiftKey || e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End" || (e.key === "a" && (e.metaKey || e.ctrlKey))) readSelection()
          }}
          onScroll={(e) => {
            if (backRef.current) backRef.current.scrollTop = e.currentTarget.scrollTop
          }}
          onKeyDown={onTextareaKey}
          readOnly={phase === "streaming" || phase === "done" || phase === "error" || props.readOnly}
          className={cn("relative block w-full resize-none overflow-y-auto bg-transparent text-foreground outline-none placeholder:text-muted-foreground", fieldText, className)}
          {...props}
        />
      </div>
      {!hideHint && (
        <p id={`${uid}-hint`} className="px-1 text-xs text-muted-foreground">
          {labels.hint}
        </p>
      )}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={floatRef}
            data-slot="inline-ai-edit-panel"
            data-floating-layer=""
            style={{ position: "fixed", top: pos?.y ?? 0, left: pos?.x ?? 0, visibility: pos ? undefined : "hidden" }}
            className="z-50 motion-safe:animate-in"
          >
            {phase === "toolbar" ? (
              <div
                role="toolbar"
                aria-label={labels.toolbar}
                onKeyDown={onToolbarKey}
                onPointerDown={(e) => {
                  // Mantiene la selezione nel campo durante il click col mouse
                  if (!(e.target as HTMLElement).closest("[role=menu]")) e.preventDefault()
                }}
                className={cn(
                  "relative flex items-center gap-0.5 rounded-xl bg-popover p-1 text-popover-foreground",
                  "shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.05),0_16px_36px_-12px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_36px_-12px_rgb(0_0_0/0.6)]"
                )}
              >
                <span aria-hidden className="mx-1 hidden size-6 items-center sm:flex justify-center rounded-[7px] bg-foreground text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.2)]">
                  <PromptoMark className="size-3.5" />
                </span>
                <span aria-hidden className="mr-0.5 hidden h-5 w-px bg-border sm:block" />
                {actions.map((a, i) => {
                  const Icon = ICONS[a]
                  const hasSub = a === "translate" || a === "tone"
                  return (
                    <div key={a} className="relative">
                      <button
                        type="button"
                        data-tool=""
                        data-sub={hasSub ? a : undefined}
                        tabIndex={i === 0 ? 0 : -1}
                        aria-haspopup={hasSub ? "menu" : undefined}
                        aria-expanded={hasSub ? submenu === a : undefined}
                        aria-controls={hasSub && submenu === a ? `${uid}-${a}` : undefined}
                        onClick={() => {
                          if (hasSub) setSubmenu((s) => (s === a ? null : a))
                          else run({ action: a })
                        }}
                        onKeyDown={(e) => {
                          if (hasSub && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
                            e.preventDefault()
                            setSubmenu(a)
                            requestAnimationFrame(() => floatRef.current?.querySelector<HTMLElement>(`#${CSS_ESC(`${uid}-${a}`)} [role=menuitem]`)?.focus())
                          }
                        }}
                        className={toolBtn}
                      >
                        <Icon aria-hidden />
                        <span className={cn(i > 0 && "max-sm:sr-only")}>{labels.actions[a]}</span>
                        {hasSub && <ChevronDown aria-hidden className="!size-3 transition-transform duration-150 [[aria-expanded=true]>&]:rotate-180" />}
                      </button>
                      {hasSub && submenu === a && sub(a, i >= actions.length / 2)}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div
                role="dialog"
                aria-label={jobLabel}
                tabIndex={-1}
                onKeyDown={onPanelKey}
                className={cn(
                  "relative w-[min(26rem,calc(100vw-1rem))] overflow-hidden rounded-2xl bg-popover text-popover-foreground outline-none",
                  "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.05),0_20px_44px_-16px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_20px_44px_-16px_rgb(0_0_0/0.65)]"
                )}
              >
                {phase === "streaming" && (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,transparent,var(--brand),transparent)] bg-[length:50%_100%] bg-no-repeat motion-safe:[animation:prompto-iae-shine_1.2s_linear_infinite]"
                  />
                )}
                <div className="flex items-center gap-2 border-b border-border/70 px-3.5 py-2.5">
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-6 items-center justify-center rounded-[7px] ring-1 ring-inset transition-colors duration-200",
                      phase === "error" ? "bg-destructive/10 text-destructive ring-destructive/20" : "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/20"
                    )}
                  >
                    <JobIcon className="size-3.5" />
                  </span>
                  <span className="font-display text-[13px] font-semibold tracking-[-0.01em]">{jobLabel}</span>
                  {phase === "streaming" && (
                    <span className="ml-auto bg-[linear-gradient(100deg,var(--muted-foreground)_40%,var(--brand)_50%,var(--muted-foreground)_60%)] bg-[length:250%_100%] bg-clip-text text-xs font-medium text-transparent motion-safe:[animation:prompto-iae-shine_1.6s_linear_infinite]">
                      {labels.working}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={labels.reject}
                    onClick={() => close()}
                    className={cn(
                      "inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-90",
                      phase !== "streaming" && "ml-auto"
                    )}
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div aria-live="polite" aria-busy={phase === "streaming"} className="max-h-60 overflow-y-auto px-3.5 py-3 text-sm leading-relaxed whitespace-pre-wrap">
                  {phase === "error" ? (
                    <span className="flex items-start gap-2 rounded-[10px] bg-destructive/[0.07] px-3 py-2 text-[13px] text-destructive ring-1 ring-destructive/20 ring-inset">{labels.error}</span>
                  ) : (
                    <>
                      {draft}
                      {phase === "streaming" && (
                        <span aria-hidden className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.2em] rounded-full bg-brand" style={{ animation: "prompto-iae-caret 1s steps(1) infinite" }} />
                      )}
                    </>
                  )}
                  {phase === "done" && <span className="sr-only">{labels.done}</span>}
                </div>
                <div className="flex items-center gap-1.5 border-t border-border/70 bg-muted/40 px-2.5 py-2 dark:bg-input/10">
                  <button
                    type="button"
                    data-accept=""
                    disabled={phase !== "done"}
                    onClick={accept}
                    className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[9px] bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] px-3 text-[13px] font-semibold text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_6px_18px_-8px_var(--brand)] outline-none transition-[opacity,transform,background-color,box-shadow] duration-150 hover:bg-brand/92 focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-[inset_0_1px_0_rgb(255_255_255/0.22)] motion-safe:active:scale-[0.97]"
                  >
                    <Check aria-hidden className="size-4" />
                    {labels.accept}
                    <kbd aria-hidden className="inline-flex h-[18px] items-center rounded-[5px] bg-white/20 px-1">
                      <CornerDownLeft className="size-3" />
                    </kbd>
                  </button>
                  <button
                    type="button"
                    onClick={() => close()}
                    className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[9px] px-3 text-[13px] font-semibold text-foreground/80 outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
                  >
                    {labels.reject}
                    <kbd aria-hidden className="inline-flex h-[18px] items-center rounded-[5px] bg-background px-1 font-sans text-[10px] font-semibold text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_var(--border)] dark:bg-input/40">
                      Esc
                    </kbd>
                  </button>
                  <button
                    type="button"
                    data-retry=""
                    disabled={phase === "streaming" || !job}
                    onClick={() => job && run(job)}
                    className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 text-[13px] font-medium text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-50 motion-safe:active:scale-[0.97]"
                  >
                    <RotateCcw aria-hidden className="size-3.5" />
                    {labels.retry}
                  </button>
                </div>
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  )
}

/** Marchio Prompto: identità dell'assistente. */
function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}

const CSS_ESC = (s: string) => window.CSS.escape(s)
