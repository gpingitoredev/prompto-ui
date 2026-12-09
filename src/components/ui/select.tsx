import * as React from "react"
import { createPortal } from "react-dom"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Contesto ───────────────────────── */

type SelectCtx = {
  value: string | undefined
  select: (v: string) => void
  open: boolean
  setOpen: (open: boolean) => void
  disabled: boolean
  required: boolean
  name?: string
  labels: Map<string, React.ReactNode>
  register: (value: string, label: React.ReactNode, text?: string) => void
  highlighted: string | null
  setHighlighted: (v: string | null) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
  contentRef: React.RefObject<HTMLDivElement | null>
  contentId: string
  baseId: string
  typeahead: (key: string, from: string | null) => string | null
}

const Ctx = React.createContext<SelectCtx | null>(null)
function useSelect() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("I componenti Select vanno usati dentro <Select>")
  return c
}

const GroupCtx = React.createContext<string | null>(null)

const optionId = (base: string, value: string) => `${base}-opt-${value.replace(/[^\w-]/g, "_")}`

function getOptions(root: HTMLElement | null) {
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>('[role="option"]:not([data-disabled])'))
}

/* ───────────────────────── Select ───────────────────────── */

export interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  required?: boolean
  /** Nome del campo: crea un input nascosto per l'invio dei form nativi */
  name?: string
  children?: React.ReactNode
}

export function Select({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  required = false,
  name,
  children,
}: SelectProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const [labels, setLabels] = React.useState<Map<string, React.ReactNode>>(() => new Map())
  const [highlighted, setHighlighted] = React.useState<string | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const textRef = React.useRef(new Map<string, string>())
  const search = React.useRef({ text: "", timer: 0 })
  const baseId = React.useId()

  const current = value !== undefined ? value : internalValue
  const isOpen = open ?? internalOpen

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInternalOpen(next)
      onOpenChange?.(next)
    },
    [open, onOpenChange]
  )

  const select = React.useCallback(
    (v: string) => {
      if (value === undefined) setInternalValue(v)
      onValueChange?.(v)
    },
    [value, onValueChange]
  )

  const register = React.useCallback((v: string, label: React.ReactNode) => {
    setLabels((prev) => {
      if (prev.get(v) === label) return prev
      const next = new Map(prev)
      next.set(v, label)
      return next
    })
  }, [])

  // Ricerca per digitazione: accumula i caratteri per ~500ms
  const typeahead = React.useCallback(
    (key: string, from: string | null) => {
      window.clearTimeout(search.current.timer)
      search.current.text += key.toLowerCase()
      search.current.timer = window.setTimeout(() => (search.current.text = ""), 500)
      const q = search.current.text
      const entries = Array.from(textRef.current.entries())
      // Se si ripete la stessa lettera, scorre tra le voci che iniziano con quella lettera
      const same = q.length > 1 && q.split("").every((c) => c === q[0])
      const needle = same ? q[0] : q
      const start = from ? entries.findIndex(([v]) => v === from) : -1
      const ordered = [...entries.slice(start + 1), ...entries.slice(0, start + 1)]
      const pool = same || q.length === 1 ? ordered : [...entries.slice(start), ...entries.slice(0, start)]
      return pool.find(([, t]) => t.toLowerCase().startsWith(needle))?.[0] ?? null
    },
    []
  )

  const ctx: SelectCtx = {
    value: current,
    select,
    open: isOpen,
    setOpen,
    disabled,
    required,
    name,
    labels,
    register: (v, label, text) => {
      if (text !== undefined) textRef.current.set(v, text)
      register(v, label)
    },
    highlighted,
    setHighlighted,
    triggerRef,
    contentRef,
    contentId: `${baseId}-listbox`,
    baseId,
    typeahead,
  }

  return (
    <Ctx.Provider value={ctx}>
      {children}
      {name && <input type="hidden" name={name} value={current ?? ""} required={required} disabled={disabled} />}
    </Ctx.Provider>
  )
}

/* ───────────────────────── Trigger ───────────────────────── */

export interface SelectTriggerProps extends React.ComponentProps<"button"> {
  size?: "sm" | "default"
}

export function SelectTrigger({ className, size = "default", children, onKeyDown, onClick, ref, ...props }: SelectTriggerProps) {
  const s = useSelect()

  const setRefs = (el: HTMLButtonElement | null) => {
    s.triggerRef.current = el
    if (typeof ref === "function") ref(el)
    else if (ref) ref.current = el
  }

  const openWith = (highlight: string | null) => {
    s.setHighlighted(highlight)
    s.setOpen(true)
  }

  return (
    <button
      ref={setRefs}
      type="button"
      role="combobox"
      data-slot="select-trigger"
      data-size={size}
      data-state={s.open ? "open" : "closed"}
      data-placeholder={s.value === undefined || s.value === "" ? "" : undefined}
      aria-haspopup="listbox"
      aria-expanded={s.open}
      aria-controls={s.open ? s.contentId : undefined}
      aria-required={s.required || undefined}
      disabled={s.disabled}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (s.open) s.setOpen(false)
        else openWith(s.value ?? null)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented || s.open) return
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
          e.preventDefault()
          openWith(s.value ?? null)
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // Digitazione a menu chiuso: seleziona direttamente la voce corrispondente
          const match = s.typeahead(e.key, s.value ?? null)
          if (match) s.select(match)
        }
      }}
      className={cn(
        "group/select flex w-fit cursor-pointer items-center justify-between gap-2 whitespace-nowrap border-0 px-3.5 py-2 text-sm font-medium outline-none rounded-[10px] bg-muted/55 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] transition-[background-color,box-shadow] duration-150 ease-out hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
        "data-[size=default]:h-10 data-[size=sm]:h-8 data-[size=sm]:rounded-[9px] data-[size=sm]:px-3 data-[placeholder]:font-normal data-[placeholder]:text-muted-foreground",
        "focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
        "aria-expanded:bg-background aria-expanded:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:aria-expanded:bg-input/15 dark:aria-expanded:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
        "aria-invalid:bg-destructive/[0.03] aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_20%,transparent)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        "*:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:flex-1 *:data-[slot=select-value]:text-left",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "size-4 opacity-60 transition-[transform,opacity,color] duration-200 ease-out group-hover/select:opacity-100 motion-reduce:transition-none",
          s.open && "rotate-180 text-brand opacity-100"
        )}
      />
    </button>
  )
}

/* ───────────────────────── Value ───────────────────────── */

export function SelectValue({ placeholder, className, ...props }: React.ComponentProps<"span"> & { placeholder?: React.ReactNode }) {
  const s = useSelect()
  const label = s.value !== undefined ? s.labels.get(s.value) : undefined
  return (
    <span data-slot="select-value" className={cn("pointer-events-none truncate", className)} {...props}>
      {label ?? (s.value ? s.value : placeholder)}
    </span>
  )
}

/* ───────────────────────── Content ───────────────────────── */

export interface SelectContentProps extends React.ComponentProps<"div"> {
  /** Distanza dal trigger in px */
  sideOffset?: number
  align?: "start" | "center" | "end"
}

export function SelectContent({ className, children, sideOffset = 4, align = "start", style, ...props }: SelectContentProps) {
  const s = useSelect()
  const [pos, setPos] = React.useState<{ top: number; left: number; minWidth: number; maxHeight: number; side: "top" | "bottom" } | null>(null)

  // Posizionamento rispetto al trigger (con ribaltamento verso l'alto se manca spazio)
  React.useLayoutEffect(() => {
    if (!s.open) {
      setPos(null)
      return
    }
    const update = () => {
      const t = s.triggerRef.current
      const c = s.contentRef.current
      if (!t) return
      const r = t.getBoundingClientRect()
      const margin = 8
      const h = c?.scrollHeight ?? 0
      const below = window.innerHeight - r.bottom - sideOffset - margin
      const above = r.top - sideOffset - margin
      const side: "top" | "bottom" = below < Math.min(h, 240) && above > below ? "top" : "bottom"
      const maxHeight = Math.min(384, side === "bottom" ? below : above)
      const cw = Math.max(c?.offsetWidth ?? r.width, r.width)
      let left = align === "start" ? r.left : align === "end" ? r.right - cw : r.left + r.width / 2 - cw / 2
      left = Math.max(margin, Math.min(left, window.innerWidth - cw - margin))
      const height = Math.min(h, maxHeight)
      const top = side === "bottom" ? r.bottom + sideOffset : r.top - sideOffset - height
      setPos({ top, left, minWidth: r.width, maxHeight, side })
    }
    update()
    // Seconda misura dopo che il contenuto ha preso le sue dimensioni reali
    const raf = requestAnimationFrame(update)
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
    }
  }, [s.open, s.triggerRef, s.contentRef, sideOffset, align])

  // Focus sulla lista all'apertura; evidenzia il valore corrente o la prima voce
  React.useEffect(() => {
    if (!s.open) return
    const el = s.contentRef.current
    el?.focus({ preventScroll: true })
    if (s.highlighted === null) {
      const first = getOptions(el)[0]
      if (first) s.setHighlighted(first.dataset.value ?? null)
    }
  }, [s.open])

  // Chiusura con click esterno
  React.useEffect(() => {
    if (!s.open) return
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (s.contentRef.current?.contains(target) || s.triggerRef.current?.contains(target)) return
      s.setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [s])

  // Mantiene visibile la voce evidenziata
  React.useEffect(() => {
    if (!s.open || s.highlighted === null) return
    scrollIntoContainer(document.getElementById(optionId(s.baseId, s.highlighted)))
  }, [s.open, s.highlighted, s.baseId])

  if (!s.open) {
    // Montato nascosto: le voci registrano le loro etichette per <SelectValue>
    return (
      <div hidden aria-hidden="true">
        {children}
      </div>
    )
  }

  const close = (refocus = true) => {
    s.setOpen(false)
    if (refocus) s.triggerRef.current?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const options = getOptions(s.contentRef.current)
    const values = options.map((o) => o.dataset.value ?? "")
    const i = s.highlighted !== null ? values.indexOf(s.highlighted) : -1
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        s.setHighlighted(values[Math.min(i + 1, values.length - 1)] ?? null)
        break
      case "ArrowUp":
        e.preventDefault()
        s.setHighlighted(values[i <= 0 ? 0 : i - 1] ?? null)
        break
      case "Home":
      case "PageUp":
        e.preventDefault()
        s.setHighlighted(values[0] ?? null)
        break
      case "End":
      case "PageDown":
        e.preventDefault()
        s.setHighlighted(values.at(-1) ?? null)
        break
      case "Enter":
      case " ":
        e.preventDefault()
        if (s.highlighted !== null && values.includes(s.highlighted)) {
          s.select(s.highlighted)
          close()
        }
        break
      case "Escape":
        e.preventDefault()
        close()
        break
      case "Tab":
        e.preventDefault()
        close()
        break
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const match = s.typeahead(e.key, s.highlighted)
          if (match && values.includes(match)) s.setHighlighted(match)
        }
    }
  }

  return createPortal(
    <div
      ref={s.contentRef}
      id={s.contentId}
      role="listbox"
      tabIndex={-1}
      data-slot="select-content"
      data-state="open"
      data-side={pos?.side ?? "bottom"}
      aria-activedescendant={s.highlighted !== null ? optionId(s.baseId, s.highlighted) : undefined}
      onKeyDown={onKeyDown}
      style={{
        position: "fixed",
        top: pos?.top ?? -9999,
        left: pos?.left ?? -9999,
        minWidth: pos?.minWidth,
        maxHeight: pos?.maxHeight,
        visibility: pos ? undefined : "hidden",
        ...style,
      }}
      className={cn(
        "z-50 flex min-w-[8rem] motion-safe:animate-in flex-col overflow-x-hidden overflow-y-auto rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.6)] outline-none",
        "scroll-py-1.5 data-[side=top]:origin-bottom data-[side=bottom]:origin-top",
        className
      )}
      {...props}
    >
      <style href="prompto-select" precedence="prompto">{`@keyframes prompto-select-check{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:none}}`}</style>
      {children}
    </div>,
    document.body
  )
}

/* ───────────────────────── Group / Label / Separator ───────────────────────── */

export function SelectGroup({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()
  return (
    <GroupCtx.Provider value={id}>
      <div role="group" aria-labelledby={id} data-slot="select-group" className={cn("scroll-my-1", className)} {...props} />
    </GroupCtx.Provider>
  )
}

export function SelectLabel({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useContext(GroupCtx) ?? undefined
  return (
    <div
      id={id}
      data-slot="select-label"
      className={cn("px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase", className)}
      {...props}
    />
  )
}

export function SelectSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      aria-hidden="true"
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1.5 my-1.5 h-px bg-border/70", className)}
      {...props}
    />
  )
}

/* ───────────────────────── Item ───────────────────────── */

export interface SelectItemProps extends Omit<React.ComponentProps<"div">, "children"> {
  value: string
  disabled?: boolean
  /** Testo usato per la ricerca da tastiera quando i children non sono una stringa */
  textValue?: string
  /** Riga secondaria in grigio sotto l'etichetta (mostrata solo nella lista) */
  description?: React.ReactNode
  children?: React.ReactNode
}

export function SelectItem({ value, disabled = false, textValue, description, className, children, onClick, onPointerMove, ...props }: SelectItemProps) {
  const s = useSelect()
  const selected = s.value === value
  const highlighted = s.highlighted === value
  const { register } = s

  React.useLayoutEffect(() => {
    const text = textValue ?? (typeof children === "string" ? children : undefined)
    register(value, children, text)
  }, [value, textValue, children])

  if (!s.open) return null

  return (
    <div
      id={optionId(s.baseId, value)}
      role="option"
      data-slot="select-item"
      data-value={value}
      data-state={selected ? "checked" : "unchecked"}
      data-highlighted={highlighted ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (!disabled && !highlighted) s.setHighlighted(value)
      }}
      onClick={(e) => {
        onClick?.(e)
        if (disabled || e.defaultPrevented) return
        s.select(value)
        s.setOpen(false)
        s.triggerRef.current?.focus()
      }}
      className={cn(
        "relative flex w-full cursor-pointer select-none items-center gap-2.5 rounded-lg py-2 pr-9 pl-2.5 text-sm outline-hidden transition-colors duration-150",
        "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground aria-selected:font-semibold",
        "data-[state=checked]:[&_svg:not([class*='text-'])]:text-brand",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        "*:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span className="absolute right-2.5 flex size-4 items-center justify-center">
        {selected && (
          <CheckIcon
            className="size-4 text-brand motion-safe:animate-[prompto-select-check_200ms_cubic-bezier(0.3,1.4,0.6,1)]"
            strokeWidth={2.5}
            aria-hidden="true"
          />
        )}
      </span>
      {description ? (
        <span className="flex min-w-0 flex-1 flex-col items-stretch! gap-0.5!">
          <span className="flex items-center gap-2">{children}</span>
          <span className="truncate text-xs font-normal text-muted-foreground">{description}</span>
        </span>
      ) : (
        <span>{children}</span>
      )}
    </div>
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
