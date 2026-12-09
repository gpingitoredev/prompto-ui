import * as React from "react"
import { createPortal } from "react-dom"
import { SearchIcon, SearchX } from "lucide-react"
import { cn } from "@/lib/utils"
import { Kbd } from "@/components/ui/kbd"

/* ───────────────────────── Punteggio fuzzy ───────────────────────── */

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
const BOUNDARY = /[\s\-_/.:,()]/

function scoreWord(hay: string, q: string) {
  const idx = hay.indexOf(q)
  if (idx >= 0) {
    // corrispondenza esatta: meglio se all'inizio o all'inizio di una parola
    const base = idx === 0 ? 1 : BOUNDARY.test(hay[idx - 1]) ? 0.92 : 0.8
    return base - Math.min(idx, 40) * 0.002
  }
  // sottosequenza: premia caratteri consecutivi e iniziali di parola, penalizza i salti
  let from = 0
  let prev = -2
  let first = -1
  let points = 0
  for (const c of q) {
    const j = hay.indexOf(c, from)
    if (j < 0) return 0
    if (first < 0) first = j
    points += j === prev + 1 ? 1 : j === 0 || BOUNDARY.test(hay[j - 1]) ? 0.85 : 0.35
    prev = j
    from = j + 1
  }
  const spread = prev - first + 1
  return Math.max(0.05, 0.65 * (points / q.length) * (q.length / spread) ** 0.25)
}

/** Punteggio 0…1 di quanto `text` (più eventuali parole chiave) corrisponde a `query`. 0 = nessuna corrispondenza. */
export function commandScore(text: string, query: string, keywords: string[] = []) {
  const words = fold(query).trim().split(/\s+/).filter(Boolean)
  if (!words.length) return 1
  const main = fold(text)
  const extra = fold(keywords.join(" "))
  let total = 0
  for (const w of words) {
    const s = Math.max(scoreWord(main, w), scoreWord(extra, w) * 0.85)
    if (s === 0) return 0
    total += s
  }
  return total / words.length
}

/* ───────────────────────── Store interno ───────────────────────── */

type ItemRecord = { score: number; group: string | null; disabled: boolean; select: () => void }

function createStore() {
  let query = ""
  let active: string | null = null
  const items = new Map<string, ItemRecord>()
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((l) => l())
  return {
    items,
    subscribe: (l: () => void) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    emit,
    getQuery: () => query,
    setQuery: (q: string) => {
      if (q === query) return
      query = q
      emit()
    },
    /** Aggiorna il testo senza notificare (usato durante il render per il valore controllato) */
    syncQuery: (q: string) => {
      query = q
    },
    getActive: () => active,
    setActive: (id: string | null) => {
      if (id === active) return
      active = id
      emit()
    },
    visibleCount: () => {
      let n = 0
      for (const it of items.values()) if (it.score > 0) n++
      return n
    },
    groupBest: (group: string) => {
      let best = 0
      for (const it of items.values()) if (it.group === group && it.score > best) best = it.score
      return best
    },
  }
}
type Store = ReturnType<typeof createStore>

type CommandCtx = {
  store: Store
  listId: string
  inputId: string
  labelId: string
  shouldFilter: boolean
  filter: (text: string, query: string, keywords: string[]) => number
  setQuery: (q: string) => void
}

const Ctx = React.createContext<CommandCtx | null>(null)
const GroupCtx = React.createContext<string | null>(null)

function useCommand() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("I componenti Command vanno usati dentro <Command>")
  return c
}
function useStore<T>(store: Store, selector: (s: Store) => T) {
  return React.useSyncExternalStore(store.subscribe, () => selector(store), () => selector(store))
}

/* ───────────────────────── Command ───────────────────────── */

export interface CommandProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  /** Testo di ricerca controllato */
  value?: string
  onValueChange?: (value: string) => void
  /** Funzione di punteggio personalizzata (default: commandScore) */
  filter?: (text: string, query: string, keywords: string[]) => number
  /** false per filtrare/ordinare le voci da sé (es. risultati dal server) */
  shouldFilter?: boolean
  /** Le frecce ricominciano dall'inizio/dalla fine (default true) */
  loop?: boolean
  /** Etichetta accessibile della palette */
  label?: string
}

export function Command({
  value,
  onValueChange,
  filter = commandScore,
  shouldFilter = true,
  loop = true,
  label = "Palette comandi",
  className,
  children,
  onKeyDown,
  ...props
}: CommandProps) {
  const [store] = React.useState(createStore)
  const baseId = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)

  // sincronizza il valore controllato: si aggiorna in render, si notifica dopo il commit
  if (value !== undefined && value !== store.getQuery()) store.syncQuery(value)
  React.useLayoutEffect(() => {
    if (value !== undefined) store.emit()
  }, [value, store])

  const setQuery = React.useCallback(
    (q: string) => {
      if (value === undefined) store.setQuery(q)
      onValueChange?.(q)
    },
    [value, onValueChange, store]
  )

  const query = useStore(store, (s) => s.getQuery())
  const active = useStore(store, (s) => s.getActive())

  /** Voci navigabili nell'ordine visivo (gruppi e voci ordinati per punteggio) */
  const ordered = React.useCallback(() => {
    const root = rootRef.current
    if (!root) return []
    const els = Array.from(root.querySelectorAll<HTMLElement>('[data-command-item]:not([hidden]):not([aria-disabled="true"])'))
    return els
      .map((el, i) => {
        const group = el.closest<HTMLElement>("[data-command-group]")
        return { el, i, g: Number((group ?? el).style.order || 0), o: Number(el.style.order || 0) }
      })
      .sort((a, b) => a.g - b.g || a.o - b.o || a.i - b.i)
      .map((x) => x.el)
  }, [])

  // a ogni nuova ricerca si attiva la prima voce
  React.useLayoutEffect(() => {
    store.setActive(ordered()[0]?.id ?? null)
  }, [query, ordered, store])

  React.useEffect(() => {
    if (!active) return
    scrollIntoContainer(document.getElementById(active))
  }, [active])

  const move = (delta: number | "first" | "last") => {
    const list = ordered()
    if (!list.length) return
    const i = list.findIndex((el) => el.id === store.getActive())
    let next: number
    if (delta === "first") next = 0
    else if (delta === "last") next = list.length - 1
    else if (i < 0) next = delta > 0 ? 0 : list.length - 1
    else {
      next = i + delta
      if (loop) next = (next + list.length) % list.length
      else next = Math.max(0, Math.min(list.length - 1, next))
    }
    store.setActive(list[next].id)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || e.nativeEvent.isComposing) return
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        move(1)
        break
      case "ArrowUp":
        e.preventDefault()
        move(-1)
        break
      case "PageDown":
        e.preventDefault()
        move(5)
        break
      case "PageUp":
        e.preventDefault()
        move(-5)
        break
      case "Home":
      case "End":
        if (e.ctrlKey || e.metaKey || !(e.target instanceof HTMLInputElement)) {
          e.preventDefault()
          move(e.key === "Home" ? "first" : "last")
        }
        break
      case "Enter": {
        const id = store.getActive()
        if (!id) return
        e.preventDefault()
        store.items.get(id)?.select()
        break
      }
    }
  }

  const ctx = React.useMemo<CommandCtx>(
    () => ({
      store,
      listId: `${baseId}-list`,
      inputId: `${baseId}-input`,
      labelId: `${baseId}-label`,
      shouldFilter,
      filter,
      setQuery,
    }),
    [store, baseId, shouldFilter, filter, setQuery]
  )

  return (
    <Ctx.Provider value={ctx}>
      <div
        ref={rootRef}
        data-slot="command"
        onKeyDown={handleKeyDown}
        className={cn(
          "flex h-full w-full flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground",
          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
          className
        )}
        {...props}
      >
        <span id={`${baseId}-label`} className="sr-only">
          {label}
        </span>
        {children}
      </div>
    </Ctx.Provider>
  )
}

/* ───────────────────────── CommandInput ───────────────────────── */

export interface CommandInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  /** Contenuto a destra del campo (es. un Kbd "Esc") */
  trailing?: React.ReactNode
}

export function CommandInput({ className, placeholder = "Cerca un comando…", trailing, ...props }: CommandInputProps) {
  const { store, setQuery, listId, inputId, labelId } = useCommand()
  const query = useStore(store, (s) => s.getQuery())
  const active = useStore(store, (s) => s.getActive())
  return (
    <div
      data-slot="command-input-wrapper"
      className={cn(
        "group/input relative flex h-12 items-center gap-2.5 border-b border-border/70 px-3.5",
        "after:pointer-events-none after:absolute after:inset-x-6 after:-bottom-px after:h-px after:bg-[linear-gradient(to_right,transparent,var(--brand),transparent)] after:opacity-0 after:transition-opacity after:duration-200 focus-within:after:opacity-70"
      )}
    >
      <SearchIcon
        aria-hidden
        className={cn("size-4 shrink-0 text-muted-foreground transition-colors duration-150 group-focus-within/input:text-foreground", query && "text-brand group-focus-within/input:text-brand")}
      />
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded
        aria-controls={listId}
        aria-labelledby={labelId}
        aria-autocomplete="list"
        aria-activedescendant={active ?? undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        data-slot="command-input"
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        {...props}
      />
      {trailing}
    </div>
  )
}

/* ───────────────────────── CommandList ───────────────────────── */

export function CommandList({ className, children, ...props }: React.ComponentProps<"div">) {
  const { listId, labelId } = useCommand()
  return (
    <div
      id={listId}
      role="listbox"
      aria-labelledby={labelId}
      data-slot="command-list"
      className={cn("flex max-h-80 scroll-py-2 flex-col overflow-x-hidden overflow-y-auto overscroll-contain p-1.5", className)}
      {...props}
    >
      {children}
    </div>
  )
}

/* ───────────────────────── CommandEmpty ───────────────────────── */

export function CommandEmpty({ className, children = "Nessun risultato.", ...props }: React.ComponentProps<"div">) {
  const { store } = useCommand()
  const count = useStore(store, (s) => s.visibleCount())
  const query = useStore(store, (s) => s.getQuery())
  if (count > 0) return null
  return (
    <div
      role="status"
      data-slot="command-empty"
      className={cn("order-last flex flex-col items-center gap-1 px-4 py-10 text-center text-sm font-medium text-foreground/80 motion-safe:animate-fade", className)}
      {...props}
    >
      <span
        aria-hidden
        className="mb-2 grid size-10 place-items-center rounded-xl bg-muted/60 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/30"
      >
        <SearchX className="size-[18px]" />
      </span>
      {children}
      {query && <span className="max-w-full truncate text-xs font-normal text-muted-foreground">per “<span className="text-foreground">{query}</span>”</span>}
    </div>
  )
}

/* ───────────────────────── CommandGroup ───────────────────────── */

export interface CommandGroupProps extends React.ComponentProps<"div"> {
  heading?: React.ReactNode
}

export function CommandGroup({ heading, className, children, style, ...props }: CommandGroupProps) {
  const { store } = useCommand()
  const id = React.useId()
  const best = useStore(store, (s) => s.groupBest(id))
  const query = useStore(store, (s) => s.getQuery())
  const hidden = query.trim() !== "" && best === 0
  return (
    <GroupCtx.Provider value={id}>
      <div
        role="group"
        aria-labelledby={heading ? `${id}-heading` : undefined}
        data-command-group=""
        data-slot="command-group"
        hidden={hidden}
        style={{ ...style, order: query.trim() ? Math.round((1 - best) * 1000) : undefined }}
        className={cn("flex flex-col py-1 [&+&]:mt-0.5", className)}
        {...props}
      >
        {heading && (
          <div id={`${id}-heading`} aria-hidden className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground/80 uppercase">
            {heading}
          </div>
        )}
        {children}
      </div>
    </GroupCtx.Provider>
  )
}

/* ───────────────────────── CommandSeparator ───────────────────────── */

export function CommandSeparator({ className, alwaysRender = false, ...props }: React.ComponentProps<"div"> & { alwaysRender?: boolean }) {
  const { store } = useCommand()
  const query = useStore(store, (s) => s.getQuery())
  if (query.trim() && !alwaysRender) return null
  return <div role="separator" data-slot="command-separator" className={cn("-mx-1.5 my-1.5 h-px shrink-0 bg-border/70", className)} {...props} />
}

/* ───────────────────────── CommandItem ───────────────────────── */

export interface CommandItemProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** Testo usato per la ricerca e passato a onSelect (default: il testo dei children) */
  value?: string
  /** Sinonimi considerati dalla ricerca */
  keywords?: string[]
  disabled?: boolean
  onSelect?: (value: string) => void
  icon?: React.ReactNode
  /** Scorciatoia da tastiera mostrata a destra, es. ["⌘", "K"] */
  shortcut?: string[]
}

export function CommandItem({
  value,
  keywords,
  disabled = false,
  onSelect,
  icon,
  shortcut,
  className,
  children,
  style,
  ...props
}: CommandItemProps) {
  const { store, shouldFilter, filter } = useCommand()
  const group = React.useContext(GroupCtx)
  const id = React.useId()
  const labelRef = React.useRef<HTMLSpanElement>(null)
  const [text, setText] = React.useState(value ?? "")
  const onSelectRef = React.useRef(onSelect)

  React.useLayoutEffect(() => {
    onSelectRef.current = onSelect
    const t = value ?? labelRef.current?.textContent?.trim() ?? ""
    if (t !== text) setText(t)
  })

  const query = useStore(store, (s) => s.getQuery())
  const kw = keywords?.join("|") ?? ""
  const score = React.useMemo(
    () => (!shouldFilter || !query.trim() ? 1 : filter(text, query, kw ? kw.split("|") : [])),
    [shouldFilter, query, filter, text, kw]
  )
  const visible = score > 0

  React.useLayoutEffect(() => {
    store.items.set(id, { score, group, disabled, select: () => !disabled && onSelectRef.current?.(text) })
    store.emit()
  }, [store, id, score, group, disabled, text])

  React.useLayoutEffect(
    () => () => {
      store.items.delete(id)
      store.emit()
    },
    [store, id]
  )

  const active = useStore(store, (s) => s.getActive() === id)

  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-command-item=""
      data-active={active || undefined}
      data-slot="command-item"
      hidden={!visible}
      style={{ ...style, order: query.trim() && shouldFilter ? Math.round((1 - score) * 1000) : undefined }}
      onPointerMove={() => !disabled && store.setActive(id)}
      onClick={() => !disabled && onSelectRef.current?.(text)}
      className={cn(
        "group/item relative flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-foreground/85 outline-none select-none",
        "transition-colors duration-100 data-[active]:bg-accent data-[active]:text-accent-foreground",
        "before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-brand before:opacity-0 before:shadow-[0_0_8px_var(--brand)] before:transition-opacity before:duration-150 data-[active]:before:opacity-100",
        "aria-disabled:pointer-events-none aria-disabled:opacity-45",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden
          className="flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-background text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-[color,background-color,box-shadow] duration-150 group-data-[active]/item:bg-brand/10 group-data-[active]/item:text-brand group-data-[active]/item:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)] dark:bg-input/30 [&_svg:not([class*='size-'])]:size-3.5"
        >
          {icon}
        </span>
      )}
      <span ref={labelRef} className="flex min-w-0 flex-1 items-center gap-2 truncate">
        {children}
      </span>
      {shortcut && <CommandShortcut keys={shortcut} />}
    </div>
  )
}

/** Scorciatoia da tastiera allineata a destra in una CommandItem */
export function CommandShortcut({ keys, className }: { keys: string[]; className?: string }) {
  return (
    <span data-slot="command-shortcut" className={cn("ml-auto flex shrink-0 items-center gap-1", className)}>
      {keys.map((k, i) => (
        <Kbd key={i}>{k}</Kbd>
      ))}
    </span>
  )
}

/* ───────────────────────── CommandDialog ───────────────────────── */

export interface CommandDialogProps extends Omit<CommandProps, "title"> {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Titolo letto dagli screen reader */
  title?: string
  contentClassName?: string
}

export function CommandDialog({ open, onOpenChange, title = "Palette comandi", contentClassName, children, ...props }: CommandDialogProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = "hidden"
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    requestAnimationFrame(() => contentRef.current?.querySelector<HTMLInputElement>("input")?.focus())
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      previous?.focus?.()
    }
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault()
      e.stopPropagation()
      onOpenChange(false)
      return
    }
    if (e.key !== "Tab") return
    // trappola del focus
    const focusables = Array.from(
      contentRef.current?.querySelectorAll<HTMLElement>('input, button, [href], select, textarea, [tabindex]:not([tabindex="-1"])') ?? []
    ).filter((el) => !el.hasAttribute("disabled") && !el.closest("[hidden]"))
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  if (!open || typeof document === "undefined") return null
  return createPortal(
    <div className="fixed inset-0 z-50" data-slot="command-dialog">
      <div
        aria-hidden
        onClick={() => onOpenChange(false)}
        className="absolute inset-0 bg-[oklch(0.2_0.02_285/0.4)] backdrop-blur-[3px] motion-safe:animate-fade dark:bg-black/60"
      />
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onKeyDown={onKeyDown}
        className={cn(
          "absolute top-[12vh] left-1/2 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 motion-safe:animate-in",
          contentClassName
        )}
      >
        <Command
          label={title}
          className="shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_24px_80px_-20px_rgb(0_0_0/0.35)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_24px_80px_-12px_rgb(0_0_0/0.8)]"
          {...props}
        >
          {children}
        </Command>
      </div>
    </div>,
    document.body
  )
}

/** Apre/chiude qualcosa con ⌘K (Mac) o Ctrl+K (Windows/Linux) */
export function useCommandShortcut(callback: () => void, key = "k") {
  const ref = React.useRef(callback)
  React.useEffect(() => {
    ref.current = callback
  })
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key.toLowerCase() && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        ref.current()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [key])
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
