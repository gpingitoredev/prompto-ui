import * as React from "react"
import { createPortal } from "react-dom"
import { Check, CornerDownLeft, SearchX } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi ───────────────── */

export interface SlashCommand {
  id: string
  label: string
  description?: string
  /** Icona (componente lucide già istanziato, avatar, emoji…) */
  icon?: React.ReactNode
  /** Nome del gruppo: le voci con lo stesso gruppo sono raccolte sotto un'intestazione */
  group?: string
  /** Scorciatoia mostrata a destra, un tasto per elemento (es. ["⌘", "K"]) */
  shortcut?: string[]
  /** Parole chiave aggiuntive usate dal filtro */
  keywords?: string[]
  disabled?: boolean
}

export interface SlashCommandMenuLabels {
  /** aria-label della lista */
  list: string
  /** Messaggio quando il filtro non trova nulla */
  empty: (query: string) => string
  /** Suggerimento nel piè del menu */
  navigate: string
  select: string
  close: string
  /** Annuncio live del numero di risultati */
  results: (n: number) => string
}

export const slashCommandMenuLabelsIt: SlashCommandMenuLabels = {
  list: "Comandi",
  empty: (q) => (q ? `Nessun comando per “${q}”` : "Nessun comando disponibile"),
  navigate: "per muoverti",
  select: "per scegliere",
  close: "per chiudere",
  results: (n) => (n === 1 ? "1 risultato" : `${n} risultati`),
}

/** Imperativo: da collegare all'onKeyDown del campo che possiede il focus. */
export interface SlashCommandMenuHandle {
  /** Gestisce frecce, Home/End, Invio, Tab ed Esc. Restituisce true se il tasto è stato consumato. */
  handleKeyDown: (e: React.KeyboardEvent | KeyboardEvent) => boolean
}

export type SlashCommandAnchor = HTMLElement | DOMRect | { x: number; y: number; height?: number } | null

/* ───────────────── Utilità esportate ───────────────── */

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/** Filtra e ordina: prima chi inizia con la query, poi chi la contiene (etichetta, descrizione, parole chiave). */
export function filterSlashCommands<T extends SlashCommand>(commands: T[], query: string): T[] {
  const q = normalize(query.trim())
  if (!q) return commands
  const scored: { c: T; s: number; i: number }[] = []
  commands.forEach((c, i) => {
    const label = normalize(c.label)
    const extra = normalize([c.description ?? "", ...(c.keywords ?? []), c.id].join(" "))
    const s = label.startsWith(q) ? 0 : label.includes(q) ? 1 : extra.includes(q) ? 2 : -1
    if (s >= 0) scored.push({ c, s, i })
  })
  return scored.sort((a, b) => a.s - b.s || a.i - b.i).map((x) => x.c)
}

/**
 * Cerca un carattere di attivazione ("/" o "@") prima del cursore: deve trovarsi a inizio testo o dopo uno spazio,
 * e la query non può contenere spazi. Restituisce { trigger, query, start } oppure null.
 */
export function detectTrigger(text: string, caret: number, triggers: string[] = ["/"]) {
  const before = text.slice(0, caret)
  for (let i = before.length - 1; i >= 0; i--) {
    const ch = before[i]
    if (/\s/.test(ch)) return null
    if (triggers.includes(ch) && (i === 0 || /\s/.test(before[i - 1]))) {
      return { trigger: ch, query: before.slice(i + 1), start: i }
    }
  }
  return null
}

const MIRROR_PROPS = [
  "boxSizing", "width", "height", "overflowX", "overflowY", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "fontStyle", "fontVariant", "fontWeight", "fontStretch", "fontSize",
  "lineHeight", "fontFamily", "textAlign", "textTransform", "textIndent", "letterSpacing", "wordSpacing", "tabSize",
] as const

/** Coordinate (viewport) del cursore in una textarea o input, calcolate con un div specchio. */
export function getCaretCoordinates(el: HTMLTextAreaElement | HTMLInputElement, position = el.selectionStart ?? 0) {
  const div = document.createElement("div")
  const cs = window.getComputedStyle(el)
  const s = div.style
  for (const p of MIRROR_PROPS) s[p] = cs[p]
  s.position = "absolute"
  s.visibility = "hidden"
  s.top = "0"
  s.left = "-9999px"
  s.whiteSpace = el.tagName === "INPUT" ? "pre" : "pre-wrap"
  s.overflowWrap = "break-word"
  div.textContent = el.value.slice(0, position)
  const span = document.createElement("span")
  span.textContent = el.value.slice(position) || "."
  div.appendChild(span)
  document.body.appendChild(div)
  const r = el.getBoundingClientRect()
  const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4
  const x = r.left + span.offsetLeft + parseFloat(cs.borderLeftWidth) - el.scrollLeft
  const y = r.top + span.offsetTop + parseFloat(cs.borderTopWidth) - el.scrollTop
  document.body.removeChild(div)
  return { x, y, height: lineHeight }
}

/* ───────────────── Componente ───────────────── */

export interface SlashCommandMenuProps extends Omit<React.ComponentProps<"div">, "onSelect" | "ref"> {
  commands: SlashCommand[]
  /** Testo digitato dopo il carattere di attivazione */
  query?: string
  open: boolean
  onSelect: (command: SlashCommand) => void
  /** Esc, Tab senza risultati o click fuori */
  onClose?: () => void
  /** Elemento, rettangolo o punto (cursore) a cui ancorare il menu */
  anchor: SlashCommandAnchor
  /** Lato preferito: si ribalta se manca spazio. Default "top" (sopra il campo, come nelle chat). */
  side?: "top" | "bottom"
  /** Voce mostrata con la spunta (es. modello attivo) */
  selectedId?: string
  /** Chiamata quando cambia la voce attiva: utile per aria-activedescendant sul campo */
  onActiveIdChange?: (id: string | undefined) => void
  /** Disattiva il filtro interno (se filtri già a monte) */
  shouldFilter?: boolean
  /** Nasconde il piè con i suggerimenti da tastiera */
  hideFooter?: boolean
  /** Intestazione opzionale (es. "Comandi") */
  heading?: React.ReactNode
  labels?: Partial<SlashCommandMenuLabels>
  ref?: React.Ref<SlashCommandMenuHandle>
}

function anchorRect(anchor: SlashCommandAnchor) {
  if (!anchor) return null
  if (anchor instanceof HTMLElement) return anchor.getBoundingClientRect()
  if (anchor instanceof DOMRect) return anchor
  return new DOMRect(anchor.x, anchor.y, 0, anchor.height ?? 20)
}

export const optionId = (listId: string, commandId: string) => `${listId}-opt-${commandId.replace(/[^a-zA-Z0-9_-]/g, "_")}`

export function SlashCommandMenu({
  commands,
  query = "",
  open,
  onSelect,
  onClose,
  anchor,
  side = "top",
  selectedId,
  onActiveIdChange,
  shouldFilter = true,
  hideFooter,
  heading,
  labels: labelsProp,
  id: idProp,
  className,
  style,
  ref,
  ...props
}: SlashCommandMenuProps) {
  const labels = { ...slashCommandMenuLabelsIt, ...labelsProp }
  const autoId = React.useId()
  const listId = idProp ?? `${autoId}-slash`
  const filtered = React.useMemo(() => (shouldFilter ? filterSlashCommands(commands, query) : commands), [commands, query, shouldFilter])
  const enabled = React.useMemo(() => filtered.filter((c) => !c.disabled), [filtered])
  const [active, setActive] = React.useState(0)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number; side: "top" | "bottom" } | null>(null)

  // Nuova query → torna alla prima voce (o a quella selezionata)
  React.useEffect(() => {
    const i = selectedId ? enabled.findIndex((c) => c.id === selectedId) : -1
    setActive(i >= 0 ? i : 0)
  }, [query, open, enabled, selectedId])

  const activeCmd = open ? enabled[active] : undefined
  const activeId = activeCmd ? optionId(listId, activeCmd.id) : undefined
  const onActiveRef = React.useRef(onActiveIdChange)
  onActiveRef.current = onActiveIdChange
  React.useEffect(() => onActiveRef.current?.(activeId), [activeId])

  // Mantieni visibile la voce attiva
  React.useEffect(() => {
    if (!activeId) return
    scrollIntoContainer(document.getElementById(activeId))
  }, [activeId])

  React.useImperativeHandle(
    ref,
    () => ({
      handleKeyDown(e) {
        if (!open) return false
        const n = enabled.length
        const stop = () => {
          e.preventDefault()
          e.stopPropagation()
          return true
        }
        switch (e.key) {
          case "ArrowDown":
            if (n) setActive((i) => (i + 1) % n)
            return stop()
          case "ArrowUp":
            if (n) setActive((i) => (i - 1 + n) % n)
            return stop()
          case "Home":
            setActive(0)
            return stop()
          case "End":
            setActive(Math.max(0, n - 1))
            return stop()
          case "Enter":
          case "Tab":
            if (e.shiftKey && e.key === "Tab") return false
            if (enabled[active]) {
              onSelect(enabled[active])
              return stop()
            }
            if (e.key === "Tab") onClose?.()
            return e.key === "Enter" ? stop() : false
          case "Escape":
            onClose?.()
            return stop()
        }
        return false
      },
    }),
    [open, enabled, active, onSelect, onClose]
  )

  // Posizionamento fisso rispetto all'ancora, con ribaltamento e contenimento nel viewport
  React.useLayoutEffect(() => {
    if (!open) return
    const update = () => {
      const r = anchorRect(anchor)
      const panel = panelRef.current
      if (!r || !panel) return
      const w = panel.offsetWidth
      const h = panel.offsetHeight
      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      const gap = 6
      const above = r.top - gap - 8
      const below = vh - r.bottom - gap - 8
      const placed = side === "top" ? (above < h && below > above ? "bottom" : "top") : below < h && above > below ? "top" : "bottom"
      const y = placed === "top" ? r.top - h - gap : r.bottom + gap
      const x = Math.max(8, Math.min(r.left - 8, vw - w - 8))
      setPos((p) => (p && p.x === Math.round(x) && p.y === Math.round(y) && p.side === placed ? p : { x: Math.round(x), y: Math.round(y), side: placed }))
    }
    update()
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    const ro = new ResizeObserver(update)
    if (panelRef.current) ro.observe(panelRef.current)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
      ro.disconnect()
    }
  }, [open, anchor, side, filtered.length])

  // Click fuori chiude
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (panelRef.current?.contains(t)) return
      if (anchor instanceof HTMLElement && anchor.contains(t)) return
      onClose?.()
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
  }, [open, anchor, onClose])

  if (!open || typeof document === "undefined") return null

  // Raggruppa preservando l'ordine di apparizione
  const groups: { name: string | undefined; items: SlashCommand[] }[] = []
  for (const c of filtered) {
    const g = groups.find((x) => x.name === c.group)
    if (g) g.items.push(c)
    else groups.push({ name: c.group, items: [c] })
  }

  return createPortal(
    <div
      ref={panelRef}
      data-slot="slash-command-menu"
      data-floating-layer=""
      data-side={pos?.side ?? side}
      style={{ position: "fixed", top: pos?.y ?? 0, left: pos?.x ?? 0, visibility: pos ? undefined : "hidden", ...style }}
      className={cn(
        "z-50 flex w-80 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.55)]",
        "motion-safe:animate-in",
        className
      )}
      onPointerDown={(e) => e.preventDefault() /* il focus resta nel campo */}
      {...props}
    >
      {heading && (
        <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
          <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">{heading}</span>
          <span className="rounded-full bg-muted px-1.5 text-[10px] leading-4 font-semibold text-muted-foreground tabular-nums ring-1 ring-border ring-inset dark:bg-input/30">
            {enabled.length}
          </span>
        </div>
      )}
      <div id={listId} role="listbox" aria-label={labels.list} className="max-h-72 overflow-y-auto overscroll-contain p-1.5">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-3 py-6 text-center text-sm text-muted-foreground">
            <span aria-hidden className="flex size-9 items-center justify-center rounded-[10px] bg-muted/70 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
              <SearchX className="size-4" />
            </span>
            {labels.empty(query)}
          </div>
        )}
        {groups.map((g, gi) => (
          <div key={g.name ?? `g${gi}`} role={g.name ? "group" : undefined} aria-labelledby={g.name ? `${listId}-g${gi}` : undefined} className={cn(gi > 0 && "mt-1 border-t border-border/70 pt-1")}>
            {g.name && (
              <div id={`${listId}-g${gi}`} className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.02em] text-muted-foreground">
                {g.name}
              </div>
            )}
            {g.items.map((c) => {
              const isActive = activeCmd?.id === c.id
              const isSelected = selectedId === c.id
              return (
                <div
                  key={c.id}
                  id={optionId(listId, c.id)}
                  role="option"
                  aria-selected={isActive}
                  aria-disabled={c.disabled || undefined}
                  data-active={isActive || undefined}
                  onPointerMove={() => {
                    const i = enabled.indexOf(c)
                    if (i >= 0 && i !== active) setActive(i)
                  }}
                  onClick={() => !c.disabled && onSelect(c)}
                  className={cn(
                    "group/opt relative flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm outline-none select-none",
                    "transition-colors duration-100 data-[active]:bg-accent",
                    "before:absolute before:top-2 before:bottom-2 before:left-0 before:w-[3px] before:scale-y-0 before:rounded-full before:bg-brand before:transition-transform before:duration-150 data-[active]:before:scale-y-100 motion-reduce:before:transition-none",
                    c.disabled && "cursor-not-allowed opacity-45"
                  )}
                >
                  {c.icon !== undefined && (
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-background text-muted-foreground [&_svg]:size-4",
                        "shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/30",
                        "transition-[background-color,color,box-shadow] duration-150 group-data-[active]/opt:bg-brand/10 group-data-[active]/opt:text-brand group-data-[active]/opt:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,transparent)] dark:group-data-[active]/opt:bg-brand/20",
                        "[&:has(>[data-slot=avatar])]:bg-transparent [&:has(>[data-slot=avatar])]:shadow-none"
                      )}
                    >
                      {c.icon}
                    </span>
                  )}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">
                      <HighlightMatch text={c.label} query={query} />
                    </span>
                    {c.description && <span className="truncate text-xs text-muted-foreground">{c.description}</span>}
                  </span>
                  {isSelected && <Check aria-hidden className="size-4 shrink-0 text-brand" />}
                  {c.shortcut && !isSelected && (
                    <span className="flex shrink-0 gap-1" aria-hidden>
                      {c.shortcut.map((k) => (
                        <MiniKbd key={k}>{k}</MiniKbd>
                      ))}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      {!hideFooter && (
        <div className="flex items-center gap-3 border-t border-border/70 bg-muted/40 px-3 py-1.5 text-[11px] text-muted-foreground dark:bg-input/10" aria-hidden>
          <span className="flex items-center gap-1">
            <MiniKbd>↑</MiniKbd>
            <MiniKbd>↓</MiniKbd>
            {labels.navigate}
          </span>
          <span className="flex items-center gap-1">
            <MiniKbd>
              <CornerDownLeft className="size-3" />
            </MiniKbd>
            {labels.select}
          </span>
          <span className="ml-auto flex items-center gap-1">
            <MiniKbd>Esc</MiniKbd>
            {labels.close}
          </span>
        </div>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {labels.results(filtered.length)}
      </span>
    </div>,
    document.body
  )
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase()
  const i = q ? text.toLowerCase().indexOf(q) : -1
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="font-semibold text-brand">{text.slice(i, i + q.length)}</span>
      {text.slice(i + q.length)}
    </>
  )
}

function MiniKbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] bg-background px-1 font-sans text-[10px] font-semibold text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_var(--border)] dark:bg-input/40">
      {children}
    </kbd>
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
