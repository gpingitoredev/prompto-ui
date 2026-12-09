import * as React from "react"
import { ArrowLeft, ArrowRight, Braces, Search, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi ───────────────── */

export interface PromptVariable {
  label?: string
  placeholder?: string
  /** Campo su più righe */
  multiline?: boolean
  /** Scelte predefinite (mostrate come pillole) */
  options?: string[]
}

export interface PromptTemplate {
  id: string
  title: string
  description?: string
  /** id della categoria */
  category: string
  icon?: React.ReactNode
  /** Testo con variabili nel formato {{nome}} */
  prompt: string
  variables?: Record<string, PromptVariable>
}

export interface PromptCategory {
  id: string
  label: string
  icon?: React.ReactNode
}

export interface PromptLibraryLabels {
  all: string
  search: string
  searchPlaceholder: string
  categories: string
  empty: string
  variables: (n: number) => string
  back: string
  fill: string
  preview: string
  use: string
  missing: (n: number) => string
  open: (title: string) => string
  results: (n: number) => string
}

export const promptLibraryLabelsIt: PromptLibraryLabels = {
  all: "Tutti",
  search: "Cerca nei prompt",
  searchPlaceholder: "Cerca un template…",
  categories: "Categorie",
  empty: "Nessun template corrisponde alla ricerca.",
  variables: (n) => (n === 0 ? "Pronto all'uso" : n === 1 ? "1 variabile" : `${n} variabili`),
  back: "Tutti i prompt",
  fill: "Compila le variabili",
  preview: "Anteprima",
  use: "Usa prompt",
  missing: (n) => (n === 1 ? "Manca 1 campo" : `Mancano ${n} campi`),
  open: (t) => `Apri il template ${t}`,
  results: (n) => (n === 1 ? "1 template" : `${n} template`),
}

const VAR_RE = /\{\{\s*([\p{L}\p{N}_.-]+)\s*\}\}/gu

export function parsePromptVariables(prompt: string) {
  return [...new Set(Array.from(prompt.matchAll(VAR_RE), (m) => m[1]))]
}

export function fillPrompt(prompt: string, values: Record<string, string>) {
  return prompt.replace(VAR_RE, (all, name: string) => (values[name]?.trim() ? values[name].trim() : all))
}

const humanize = (s: string) => {
  const t = s.replace(/[_.-]+/g, " ").trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Rende il prompt con le variabili evidenziate (compilate o ancora da compilare). */
function Highlighted({ prompt, values, variables }: { prompt: string; values?: Record<string, string>; variables?: Record<string, PromptVariable> }) {
  const out: React.ReactNode[] = []
  let last = 0
  let k = 0
  for (const m of prompt.matchAll(VAR_RE)) {
    const i = m.index ?? 0
    if (i > last) out.push(prompt.slice(last, i))
    const name = m[1]
    const v = values?.[name]?.trim()
    out.push(
      v ? (
        <mark key={k++} className="rounded-[5px] bg-brand/10 px-0.5 font-medium text-foreground transition-colors duration-200 dark:bg-brand/20">
          {v}
        </mark>
      ) : (
        <span
          key={k++}
          className="mx-px inline-flex items-center rounded-[6px] bg-brand/10 px-1.5 align-[0.05em] font-mono text-[0.86em] leading-[1.45] font-medium text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)] dark:bg-brand/20"
        >
          {variables?.[name]?.label ?? name}
        </span>
      )
    )
    last = i + m[0].length
  }
  if (last < prompt.length) out.push(prompt.slice(last))
  return <>{out}</>
}

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/* ───────────────── Componente ───────────────── */

export interface PromptLibraryProps extends React.ComponentProps<"div"> {
  templates: PromptTemplate[]
  /** Ordine ed etichette delle categorie. Se assente, derivate dai template */
  categories?: PromptCategory[]
  /** Chiamata con il prompt compilato */
  onUse?: (prompt: string, template: PromptTemplate, values: Record<string, string>) => void
  /** Nasconde il campo di ricerca */
  hideSearch?: boolean
  labels?: Partial<PromptLibraryLabels>
}

export function PromptLibrary({ templates, categories: categoriesProp, onUse, hideSearch, labels: labelsProp, className, ...props }: PromptLibraryProps) {
  const labels = { ...promptLibraryLabelsIt, ...labelsProp }
  const id = React.useId()
  const categories = React.useMemo<PromptCategory[]>(
    () => categoriesProp ?? [...new Set(templates.map((t) => t.category))].map((c) => ({ id: c, label: humanize(c) })),
    [categoriesProp, templates]
  )
  const [tab, setTab] = React.useState("__all")
  const [query, setQuery] = React.useState("")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [values, setValues] = React.useState<Record<string, string>>({})
  const lastCard = React.useRef<string | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const tabsRef = React.useRef<HTMLDivElement>(null)

  const visible = templates.filter((t) => {
    if (tab !== "__all" && t.category !== tab) return false
    if (!query.trim()) return true
    return normalize(`${t.title} ${t.description ?? ""} ${t.prompt}`).includes(normalize(query.trim()))
  })
  const open = templates.find((t) => t.id === openId) ?? null
  const vars = open ? parsePromptVariables(open.prompt) : []
  const missing = vars.filter((v) => !values[v]?.trim()).length

  // Focus: primo campo all'apertura, card d'origine al ritorno
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (open) root.querySelector<HTMLElement>("[data-pl-form] input, [data-pl-form] textarea, [data-pl-form] button[data-pl-use]")?.focus({ preventScroll: true })
    else if (lastCard.current) root.querySelector<HTMLElement>(`[data-pl-card="${CSS.escape(lastCard.current)}"]`)?.focus({ preventScroll: true })
  }, [open])

  const openTemplate = (t: PromptTemplate) => {
    lastCard.current = t.id
    setValues({})
    setOpenId(t.id)
  }

  const use = () => {
    if (!open || missing) return
    onUse?.(fillPrompt(open.prompt, values), open, values)
  }

  const tabs = [{ id: "__all", label: labels.all, icon: undefined as React.ReactNode }, ...categories]
  const count = (c: string) => (c === "__all" ? templates.length : templates.filter((t) => t.category === c).length)

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab)
    let n = i
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length
    else if (e.key === "Home") n = 0
    else if (e.key === "End") n = tabs.length - 1
    else return
    e.preventDefault()
    setTab(tabs[n].id)
    tabsRef.current?.querySelectorAll<HTMLElement>("[role=tab]")[n]?.focus()
  }

  return (
    <div ref={rootRef} data-slot="prompt-library" className={cn("flex w-full min-w-0 flex-col gap-4", className)} {...props}>
      {!open ? (
        <div className="flex min-w-0 flex-col gap-4 motion-safe:animate-fade">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
            {!hideSearch && (
              <label className="relative flex-1 sm:max-w-64">
                <span className="sr-only">{labels.search}</span>
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={labels.searchPlaceholder}
                  className="h-9 w-full rounded-[10px] border-0 bg-muted/55 pr-3 pl-9 text-sm shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35 dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]"
                />
              </label>
            )}
            <div ref={tabsRef} role="tablist" aria-label={labels.categories} onKeyDown={onTabKey} className="-mx-1 flex min-w-0 gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] sm:order-first sm:flex-1">
              {tabs.map((t) => {
                const on = t.id === tab
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`${id}-tab-${t.id}`}
                    aria-selected={on}
                    aria-controls={`${id}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium outline-none select-none [&_svg]:size-3.5",
                      "transition-[background-color,color,box-shadow,transform] duration-150 ease-out focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]",
                      on
                        ? "bg-primary bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.4)]"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    {t.icon}
                    {t.label}
                    <span className={cn("text-[11px] tabular-nums", on ? "opacity-70" : "opacity-60")}>{count(t.id)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`}>
            <span role="status" aria-live="polite" className="sr-only">
              {labels.results(visible.length)}
            </span>
            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-muted/35 px-6 py-12 text-center text-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/10">
                <span aria-hidden className="flex size-10 items-center justify-center rounded-xl bg-card text-muted-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05),0_8px_20px_-10px_rgb(0_0_0/0.18)] dark:bg-input/30 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]">
                  <Search className="size-[18px]" />
                </span>
                <span className="max-w-xs leading-relaxed">{labels.empty}</span>
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((t, i) => {
                  const n = parsePromptVariables(t.prompt).length
                  const cat = categories.find((c) => c.id === t.category)
                  return (
                    <li key={t.id} className="min-w-0 motion-safe:animate-in" style={{ animationDelay: `${Math.min(i, 8) * 30}ms`, animationFillMode: "both" }}>
                      <button
                        type="button"
                        data-pl-card={t.id}
                        aria-label={labels.open(t.title)}
                        onClick={() => openTemplate(t)}
                        className={cn(
                          "group/card flex h-full w-full cursor-pointer flex-col gap-3 rounded-2xl bg-card p-4 text-left outline-none",
                          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
                          "transition-[box-shadow,transform] duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.99]",
                          "hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_2px_4px_rgb(0_0_0/0.04),0_16px_36px_-16px_color-mix(in_oklch,var(--brand)_35%,transparent)]",
                          "focus-visible:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
                        )}
                      >
                        <span className="flex items-start gap-3">
                          <span
                            aria-hidden
                            className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_20%,transparent)] dark:bg-brand/20 [&_svg]:size-[18px]"
                          >
                            {t.icon ?? <Sparkles />}
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="font-display text-sm leading-snug font-semibold tracking-[-0.02em]">{t.title}</span>
                            {t.description ? (
                              <span className="line-clamp-1 text-xs text-muted-foreground">{t.description}</span>
                            ) : (
                              cat && <span className="text-xs text-muted-foreground">{cat.label}</span>
                            )}
                          </span>
                        </span>
                        <span className="line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">
                          <Highlighted prompt={t.prompt} variables={t.variables} />
                        </span>
                        <span className="mt-auto flex items-center justify-between pt-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-2">
                            {cat && t.description && (
                              <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 text-[11px] font-medium text-foreground/70 ring-1 ring-border ring-inset dark:bg-input/30">
                                {cat.label}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Braces aria-hidden className="size-3.5" />
                              {labels.variables(n)}
                            </span>
                          </span>
                          <ArrowRight
                            aria-hidden
                            className="size-4 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-200 group-hover/card:translate-x-0 group-hover/card:opacity-100 group-focus-visible/card:translate-x-0 group-focus-visible/card:opacity-100"
                          />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <form
          data-pl-form=""
          aria-labelledby={`${id}-title`}
          onSubmit={(e) => {
            e.preventDefault()
            use()
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault()
              setOpenId(null)
            }
          }}
          className="flex flex-col gap-4 motion-safe:animate-in"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="group/back -ml-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] px-2 text-[13px] font-semibold text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
            >
              <ArrowLeft aria-hidden className="size-4 transition-transform duration-200 motion-safe:group-hover/back:-translate-x-0.5" />
              {labels.back}
            </button>
          </div>
          <div className="flex items-start gap-3">
            <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.18),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-10px_var(--brand)] [&_svg]:size-5">
              {open.icon ?? <Sparkles />}
            </span>
            <div className="flex min-w-0 flex-col">
              <h3 id={`${id}-title`} className="font-display text-lg leading-tight font-semibold tracking-[-0.02em]">
                {open.title}
              </h3>
              {open.description && <p className="mt-0.5 text-sm text-muted-foreground">{open.description}</p>}
            </div>
          </div>

          <div className={cn("grid gap-4", vars.length > 0 && "md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}>
            {vars.length > 0 && (
              <fieldset className="flex flex-col gap-3">
                <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{labels.fill}</legend>
                {vars.map((v) => {
                  const meta = open.variables?.[v]
                  const fieldId = `${id}-var-${v}`
                  const common = {
                    id: fieldId,
                    value: values[v] ?? "",
                    placeholder: meta?.placeholder,
                    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((s) => ({ ...s, [v]: e.target.value })),
                    className:
                      "w-full rounded-[10px] border-0 bg-muted/55 px-3 text-sm shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35 dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
                  }
                  return (
                    <div key={v} className="flex flex-col gap-1.5">
                      <label htmlFor={fieldId} className="flex items-center gap-1.5 text-[13px] font-medium">
                        {meta?.label ?? humanize(v)}
                        {values[v]?.trim() && <span aria-hidden className="size-1.5 rounded-full bg-brand motion-safe:animate-in" />}
                      </label>
                      {meta?.multiline ? (
                        <textarea rows={3} {...common} className={cn(common.className, "resize-none py-2")} />
                      ) : (
                        <input type="text" autoComplete="off" {...common} className={cn(common.className, "h-9")} />
                      )}
                      {meta?.options && (
                        <div className="flex flex-wrap gap-1" role="group" aria-label={meta.label ?? humanize(v)}>
                          {meta.options.map((o) => {
                            const on = values[v] === o
                            return (
                              <button
                                key={o}
                                type="button"
                                aria-pressed={on}
                                onClick={() => setValues((s) => ({ ...s, [v]: o }))}
                                className={cn(
                                  "inline-flex h-6 cursor-pointer items-center rounded-full px-2.5 text-xs font-medium outline-none transition-[background-color,color,box-shadow,transform] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-95",
                                  on ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,transparent)] dark:bg-brand/20" : "text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-accent hover:text-foreground"
                                )}
                              >
                                {o}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </fieldset>
            )}

            <div className="flex flex-col gap-2">
              <span className="flex items-center justify-between gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {labels.preview}
                {vars.length > 0 && (
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-normal normal-case tabular-nums" aria-hidden>
                    {vars.length - missing}/{vars.length}
                    <span className="h-1 w-14 overflow-hidden rounded-full bg-foreground/10">
                      <span
                        className="block h-full rounded-full bg-brand transition-[width] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"
                        style={{ width: `${((vars.length - missing) / vars.length) * 100}%` }}
                      />
                    </span>
                  </span>
                )}
              </span>
              <div
                aria-live="polite"
                className="flex-1 rounded-2xl bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15"
              >
                <Highlighted prompt={open.prompt} values={values} variables={open.variables} />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border/70 pt-4">
            {missing > 0 && <span className="text-xs text-muted-foreground">{labels.missing(missing)}</span>}
            <button
              type="submit"
              data-pl-use=""
              disabled={missing > 0}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] bg-brand px-4 text-sm font-semibold text-brand-foreground outline-none",
                "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-8px_var(--brand)]",
                "transition-[background-color,opacity,transform] duration-150 hover:bg-brand/92 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]",
                "disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
              )}
            >
              <Sparkles aria-hidden className="size-4" />
              {labels.use}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
