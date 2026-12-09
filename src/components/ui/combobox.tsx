import * as React from "react"
import { createPortal } from "react-dom"
import { CheckIcon, ChevronsUpDownIcon, LoaderCircleIcon, PlusIcon, SearchXIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Tipi ───────────────────────── */

export type ComboboxOption = {
  value: string
  label: string
  /** Testo secondario sotto l'etichetta */
  description?: string
  icon?: React.ReactNode
  /** Nome del gruppo in cui mostrare la voce */
  group?: string
  disabled?: boolean
  /** Parole aggiuntive considerate dalla ricerca */
  keywords?: string[]
}

interface ComboboxBaseProps {
  /** Opzioni statiche (filtrate localmente) */
  options?: ComboboxOption[]
  /** Caricamento asincrono: riceve il testo cercato e restituisce le opzioni */
  loadOptions?: (query: string) => Promise<ComboboxOption[]>
  /** Ritardo prima di chiamare loadOptions (default 250ms) */
  debounce?: number
  /** Consente di creare una nuova voce dal testo digitato */
  creatable?: boolean
  /** Chiamata alla creazione: può restituire l'opzione creata (default: value = label = testo) */
  onCreate?: (text: string) => ComboboxOption | void
  placeholder?: string
  emptyMessage?: React.ReactNode
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null, option?: ComboboxOption) => void
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[], options: ComboboxOption[]) => void
  /** Numero massimo di chip visibili prima di "+N" (default: tutte) */
  maxChips?: number
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps

/* ───────────────────────── Ricerca ───────────────────────── */

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

/** Evidenzia la parte di testo che corrisponde alla ricerca (senza badare ad accenti e maiuscole) */
export function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = fold(query.trim())
  if (!q) return <>{text}</>
  const chars = Array.from(text)
  const folded = chars.map((c) => {
    const f = fold(c)
    return f.length === 1 ? f : c.toLowerCase()
  })
  const hay = folded.join("")
  // l'indice è valido solo se ogni carattere "piegato" ha lunghezza 1
  const at = folded.every((c) => c.length === 1) ? hay.indexOf(q) : -1
  if (at < 0) return <>{text}</>
  return (
    <>
      {chars.slice(0, at).join("")}
      <mark className="rounded-[4px] bg-brand/12 px-px font-semibold text-brand dark:bg-brand/25">
        {chars.slice(at, at + q.length).join("")}
      </mark>
      {chars.slice(at + q.length).join("")}
    </>
  )
}

const matches = (o: ComboboxOption, q: string) => {
  if (!q) return true
  const needle = fold(q.trim())
  return [o.label, o.description ?? "", ...(o.keywords ?? [])].some((t) => fold(t).includes(needle))
}

/* ───────────────────────── Posizionamento ───────────────────────── */

function useAnchoredPosition(open: boolean, anchorRef: React.RefObject<HTMLElement | null>, contentRef: React.RefObject<HTMLElement | null>) {
  const [pos, setPos] = React.useState<{ top: number; left: number; width: number; maxHeight: number; side: "top" | "bottom" } | null>(null)
  React.useLayoutEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    const update = () => {
      const a = anchorRef.current
      const c = contentRef.current
      if (!a || !c) return
      const r = a.getBoundingClientRect()
      const gap = 6
      const below = window.innerHeight - r.bottom - gap - 8
      const above = r.top - gap - 8
      const h = Math.min(c.scrollHeight, 320)
      const side = below < h && above > below ? "top" : "bottom"
      const maxHeight = Math.min(320, side === "bottom" ? below : above)
      const top = side === "bottom" ? r.bottom + gap : r.top - gap - Math.min(h, maxHeight)
      const left = Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - r.width - 8))
      setPos({ top, left, width: r.width, maxHeight, side })
    }
    update()
    const ro = new ResizeObserver(update)
    if (anchorRef.current) ro.observe(anchorRef.current)
    if (contentRef.current) ro.observe(contentRef.current)
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
    }
  }, [open, anchorRef, contentRef])
  return pos
}

/* ───────────────────────── Combobox ───────────────────────── */

type Row =
  | { kind: "option"; option: ComboboxOption; id: string }
  | { kind: "create"; text: string; id: string }

export function Combobox(props: ComboboxProps) {
  const {
    options: staticOptions = [],
    loadOptions,
    debounce = 250,
    creatable = false,
    onCreate,
    placeholder,
    emptyMessage = "Nessun risultato",
    disabled = false,
    id,
    name,
    className,
    "aria-invalid": ariaInvalid,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
  } = props
  const multiple = props.multiple === true
  const maxChips = multiple ? (props as ComboboxMultipleProps).maxChips : undefined

  const baseId = React.useId()
  const inputId = id ?? `${baseId}-input`
  const listId = `${baseId}-listbox`

  /* ── valore ── */
  const toArray = (v: string | string[] | null | undefined) => (v == null ? [] : Array.isArray(v) ? v : [v])
  const [internal, setInternal] = React.useState<string[]>(() => toArray(props.defaultValue))
  const isControlled = props.value !== undefined
  const selected = isControlled ? toArray(props.value) : internal

  // memoria delle opzioni viste (necessaria per mostrare le etichette dei valori caricati in modo asincrono o creati)
  const known = React.useRef(new Map<string, ComboboxOption>())
  for (const o of staticOptions) known.current.set(o.value, o)
  const optionFor = (v: string) => known.current.get(v) ?? { value: v, label: v }

  const commit = (next: string[]) => {
    if (!isControlled) setInternal(next)
    if (multiple) (props as ComboboxMultipleProps).onValueChange?.(next, next.map(optionFor))
    else (props as ComboboxSingleProps).onValueChange?.(next[0] ?? null, next[0] ? optionFor(next[0]) : undefined)
  }

  /* ── stato ── */
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [typing, setTyping] = React.useState(false)
  const [active, setActive] = React.useState<string | null>(null)
  const [asyncOptions, setAsyncOptions] = React.useState<ComboboxOption[]>([])
  const [loading, setLoading] = React.useState(false)
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const pos = useAnchoredPosition(open, anchorRef, listRef)

  /* ── caricamento asincrono ── */
  const requestId = React.useRef(0)
  React.useEffect(() => {
    if (!loadOptions || !open) return
    const id = ++requestId.current
    setLoading(true)
    const t = window.setTimeout(() => {
      loadOptions(query)
        .then((res) => {
          if (id !== requestId.current) return
          for (const o of res) known.current.set(o.value, o)
          setAsyncOptions(res)
        })
        .catch(() => id === requestId.current && setAsyncOptions([]))
        .finally(() => id === requestId.current && setLoading(false))
    }, query ? debounce : 0)
    return () => window.clearTimeout(t)
  }, [query, open, loadOptions, debounce])

  /* ── righe visibili ── */
  const effectiveQuery = typing ? query : ""
  const source = loadOptions ? asyncOptions : staticOptions.filter((o) => matches(o, effectiveQuery))
  const trimmed = query.trim()
  const exact = [...source, ...staticOptions].some((o) => fold(o.label) === fold(trimmed))
  const canCreate = creatable && typing && !!trimmed && !exact && !loading

  const groups: { name: string | undefined; rows: Row[] }[] = []
  for (const o of source) {
    const row: Row = { kind: "option", option: o, id: `${baseId}-opt-${o.value.replace(/[^\w-]/g, "_")}` }
    const g = groups.find((x) => x.name === o.group)
    if (g) g.rows.push(row)
    else groups.push({ name: o.group, rows: [row] })
  }
  const createRow: Row | null = canCreate ? { kind: "create", text: trimmed, id: `${baseId}-create` } : null
  const rows: Row[] = [...groups.flatMap((g) => g.rows), ...(createRow ? [createRow] : [])]
  const navigable = rows.filter((r) => r.kind === "create" || !r.option.disabled)

  // mantiene valida la voce attiva
  React.useEffect(() => {
    if (!open) return
    if (active && navigable.some((r) => r.id === active)) return
    const sel = navigable.find((r) => r.kind === "option" && selected.includes(r.option.value))
    setActive((typing ? navigable[0] : sel ?? navigable[0])?.id ?? null)
  })

  React.useEffect(() => {
    if (!active) return
    scrollIntoContainer(document.getElementById(active))
  }, [active])

  /* ── azioni ── */
  const openList = () => {
    if (disabled) return
    setOpen(true)
  }
  const closeList = () => {
    setOpen(false)
    setTyping(false)
    setQuery("")
    setActive(null)
  }

  const choose = (row: Row) => {
    let value: string
    if (row.kind === "create") {
      const created = onCreate?.(row.text) ?? { value: row.text, label: row.text }
      known.current.set(created.value, created)
      value = created.value
    } else {
      if (row.option.disabled) return
      value = row.option.value
    }
    if (multiple) {
      commit(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value])
      setQuery("")
      setTyping(false)
      inputRef.current?.focus()
    } else {
      commit([value])
      closeList()
    }
  }

  const remove = (v: string) => {
    commit(selected.filter((x) => x !== v))
    inputRef.current?.focus()
  }

  const move = (delta: number | "first" | "last") => {
    if (!navigable.length) return
    const i = navigable.findIndex((r) => r.id === active)
    let next: number
    if (delta === "first") next = 0
    else if (delta === "last") next = navigable.length - 1
    else next = i < 0 ? (delta > 0 ? 0 : navigable.length - 1) : (i + delta + navigable.length) % navigable.length
    setActive(navigable[next].id)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp":
        e.preventDefault()
        if (!open) openList()
        else move(e.key === "ArrowDown" ? 1 : -1)
        break
      case "PageDown":
      case "PageUp":
        if (open) {
          e.preventDefault()
          move(e.key === "PageDown" ? 5 : -5)
        }
        break
      case "Home":
      case "End":
        if (open && !query) {
          e.preventDefault()
          move(e.key === "Home" ? "first" : "last")
        }
        break
      case "Enter": {
        if (!open) return
        e.preventDefault()
        const row = rows.find((r) => r.id === active)
        if (row) choose(row)
        break
      }
      case "Escape":
        if (open) {
          e.preventDefault()
          closeList()
        } else if (!multiple && selected.length) {
          e.preventDefault()
          commit([])
        }
        break
      case "Backspace":
        if (multiple && !query && selected.length) remove(selected[selected.length - 1])
        break
      case "Tab":
        if (open) closeList()
        break
    }
  }

  // click fuori
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (anchorRef.current?.contains(t) || listRef.current?.contains(t)) return
      closeList()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  /* ── testo nel campo ── */
  const singleLabel = !multiple && selected[0] ? optionFor(selected[0]).label : ""
  const inputValue = typing ? query : multiple ? query : singleLabel
  const chips = multiple ? selected : []
  const visibleChips = maxChips !== undefined ? chips.slice(0, maxChips) : chips
  const hiddenChips = chips.length - visibleChips.length

  return (
    <>
      <div
        ref={anchorRef}
        data-slot="combobox"
        onPointerDown={(e) => {
          if (disabled) return
          if (e.target === e.currentTarget) {
            e.preventDefault()
            inputRef.current?.focus()
            setOpen((o) => !o)
          }
        }}
        className={cn(
          "group/combobox relative flex min-h-10 w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 py-1.5 pr-9 pl-3.5 rounded-[10px] bg-muted/55 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] transition-[background-color,box-shadow] duration-150 ease-out hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
          multiple && chips.length > 0 && "pl-1.5",
          "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-within:bg-input/15 dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
          ariaInvalid && "bg-destructive/[0.03] shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] focus-within:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:focus-within:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]",
          disabled && "pointer-events-none cursor-not-allowed opacity-50",
          className
        )}
      >
        {visibleChips.map((v) => {
          const o = optionFor(v)
          return (
            <span
              key={v}
              className="inline-flex h-6 max-w-48 items-center gap-1 rounded-full bg-brand/10 pr-0.5 pl-2.5 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20 motion-safe:animate-in dark:bg-brand/15 dark:ring-brand/30"
            >
              {o.icon && <span className="flex text-brand [&_svg]:size-3">{o.icon}</span>}
              <span className="truncate">{o.label}</span>
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Rimuovi ${o.label}`}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => remove(v)}
                className="flex size-5 cursor-pointer items-center justify-center rounded-full text-brand/70 transition-[color,background-color,transform] duration-150 hover:bg-brand/15 hover:text-brand motion-safe:active:scale-[0.97]"
              >
                <XIcon className="size-3" />
              </button>
            </span>
          )
        })}
        {hiddenChips > 0 && (
          <span className="inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-xs font-semibold text-muted-foreground ring-1 ring-inset ring-border">
            +{hiddenChips}
          </span>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active ? active : undefined}
          aria-invalid={ariaInvalid || undefined}
          aria-busy={loading || undefined}
          placeholder={multiple && chips.length ? "" : (placeholder ?? "Cerca…")}
          value={inputValue}
          onChange={(e) => {
            setQuery(e.target.value)
            setTyping(true)
            setActive(null)
            if (!open) setOpen(true)
          }}
          onFocus={(e) => {
            if (!multiple) e.currentTarget.select()
          }}
          onClick={() => !open && openList()}
          onKeyDown={onKeyDown}
          onBlur={(e) => {
            if (listRef.current?.contains(e.relatedTarget as Node)) return
            if (open) closeList()
          }}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          className="h-7 min-w-16 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground/80 selection:bg-brand/25 md:text-sm"
        />
        <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center text-muted-foreground group-focus-within/combobox:text-brand">
          {loading ? (
            <LoaderCircleIcon aria-hidden className="size-4 animate-spin text-brand motion-reduce:animate-[spin_1.5s_linear_infinite]" />
          ) : (
            <ChevronsUpDownIcon aria-hidden className={cn("size-4 opacity-70 transition-[opacity,transform] duration-200 ease-out motion-safe:group-hover/combobox:opacity-100", open && "opacity-100")} />
          )}
        </span>
        {name && selected.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      </div>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            aria-label={ariaLabel ?? "Opzioni"}
            onPointerDown={(e) => e.preventDefault()}
            style={{ position: "fixed", top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: pos?.width, maxHeight: pos?.maxHeight }}
            className={cn(
              "z-50 overflow-y-auto overscroll-contain rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
              pos ? "motion-safe:animate-in" : "invisible"
            )}
          >
            {loading && rows.length === 0 && (
              <div role="status" className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-muted-foreground">
                <LoaderCircleIcon aria-hidden className="size-4 animate-spin text-brand motion-reduce:animate-[spin_1.5s_linear_infinite]" /> Caricamento in corso…
              </div>
            )}
            {!loading && rows.length === 0 && (
              <div role="status" className="flex flex-col items-center gap-2.5 px-3 py-7 text-center text-sm text-muted-foreground">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand/10 text-brand ring-1 ring-inset ring-brand/20 shadow-[0_6px_18px_-8px_var(--brand)]">
                  <SearchXIcon aria-hidden className="size-4" />
                </span>
                {emptyMessage}
              </div>
            )}
            {groups.map((g, gi) => (
              <div key={g.name ?? `__${gi}`} role="group" aria-labelledby={g.name ? `${baseId}-g-${gi}` : undefined}>
                {g.name && (
                  <div
                    id={`${baseId}-g-${gi}`}
                    className={cn(
                      "px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase",
                      gi > 0 && "mt-1.5 border-t border-border/70 pt-3"
                    )}
                  >
                    {g.name}
                  </div>
                )}
                {g.rows.map((row) => {
                  if (row.kind !== "option") return null
                  const o = row.option
                  const isSel = selected.includes(o.value)
                  const isActive = active === row.id
                  return (
                    <div
                      key={row.id}
                      id={row.id}
                      role="option"
                      aria-selected={isSel}
                      aria-disabled={o.disabled || undefined}
                      data-active={isActive || undefined}
                      onPointerMove={() => !o.disabled && active !== row.id && setActive(row.id)}
                      onClick={() => choose(row)}
                      className={cn(
                        "group/option relative flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none select-none transition-colors duration-150",
                        "data-[active]:bg-accent data-[active]:text-accent-foreground",
                        !multiple && isSel && "font-semibold",
                        o.disabled && "pointer-events-none opacity-50"
                      )}
                    >
                      {multiple && (
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-4 shrink-0 items-center justify-center rounded-[5px] bg-background shadow-[inset_0_0_0_1.5px_var(--input)] transition-[background-color,box-shadow] duration-150 dark:bg-input/25",
                            isSel && "bg-brand text-brand-foreground shadow-[inset_0_0_0_1px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.2),0_2px_6px_-2px_var(--brand)] dark:bg-brand"
                          )}
                        >
                          {isSel && <CheckIcon className="size-3" strokeWidth={3} />}
                        </span>
                      )}
                      {o.icon && (
                        <span className={cn("flex shrink-0 text-muted-foreground transition-colors duration-150 group-data-[active]/option:text-foreground [&_svg]:size-4", isSel && "text-brand group-data-[active]/option:text-brand")}>
                          {o.icon}
                        </span>
                      )}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="truncate">
                          <HighlightMatch text={o.label} query={effectiveQuery} />
                        </span>
                        {o.description && (
                          <span className="truncate text-xs font-normal text-muted-foreground">
                            <HighlightMatch text={o.description} query={effectiveQuery} />
                          </span>
                        )}
                      </span>
                      {!multiple && isSel && <CheckIcon aria-hidden className="size-4 shrink-0 text-brand" strokeWidth={2.5} />}
                    </div>
                  )
                })}
              </div>
            ))}
            {createRow && (
              <div
                id={createRow.id}
                role="option"
                aria-selected={false}
                data-active={active === createRow.id || undefined}
                onPointerMove={() => active !== createRow.id && setActive(createRow.id)}
                onClick={() => choose(createRow)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm select-none transition-colors duration-150 data-[active]:bg-accent",
                  rows.length > 1 && "mt-1"
                )}
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_6px_-2px_var(--brand)]">
                  <PlusIcon aria-hidden className="size-3.5" strokeWidth={2.5} />
                </span>
                <span className="truncate">
                  Crea <span className="font-semibold">“{createRow.text}”</span>
                </span>
              </div>
            )}
            {loading && rows.length > 0 && (
              <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-muted-foreground">
                <LoaderCircleIcon aria-hidden className="size-3.5 animate-spin text-brand motion-reduce:animate-[spin_1.5s_linear_infinite]" /> Aggiornamento…
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  )
}

/** Porta in vista un elemento scorrendo SOLO il suo contenitore scorrevole (mai la pagina). */
function scrollIntoContainer(el: HTMLElement | null) {
  if (!el) return
  let box = el.parentElement
  while (box && box !== document.body) {
    const { overflowY } = getComputedStyle(box)
    if ((overflowY === "auto" || overflowY === "scroll") && box.scrollHeight > box.clientHeight) break
    box = box.parentElement
  }
  if (!box || box === document.body) return
  const r = el.getBoundingClientRect()
  const b = box.getBoundingClientRect()
  if (r.top < b.top) box.scrollTop -= b.top - r.top
  else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom
}
