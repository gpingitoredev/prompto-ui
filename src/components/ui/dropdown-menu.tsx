import * as React from "react"
import { createPortal } from "react-dom"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Utilità interne ───────────────────────── */

type AnyProps = Record<string, unknown>

function composeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<T | null>).current = node
    }
  }
}

function Slot({ children, ...props }: AnyProps & { children?: React.ReactNode }) {
  if (!React.isValidElement(children)) return null
  const child = children as React.ReactElement<AnyProps>
  const merged: AnyProps = { ...props, ...child.props }
  for (const key of Object.keys(props)) {
    const ours = props[key]
    const theirs = child.props[key]
    if (/^on[A-Z]/.test(key) && typeof ours === "function" && typeof theirs === "function") {
      merged[key] = (...args: unknown[]) => {
        theirs(...args)
        ours(...args)
      }
    }
  }
  merged.className = cn(props.className as string, child.props.className as string)
  merged.ref = composeRefs(props.ref as React.Ref<unknown>, child.props.ref as React.Ref<unknown>)
  return React.cloneElement(child, merged)
}

function usePresence(open: boolean, ms: number) {
  const [mounted, setMounted] = React.useState(open)
  const [visible, setVisible] = React.useState(false)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (open) {
      let raf2 = 0
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
        setVisible(false)
      }
    }
    if (!mounted) return
    const t = window.setTimeout(() => setMounted(false), ms)
    return () => window.clearTimeout(t)
  }, [open, mounted, ms])
  return { mounted: mounted || open, state: open && visible ? ("open" as const) : ("closed" as const) }
}

export type FloatingSide = "top" | "right" | "bottom" | "left"
export type FloatingAlign = "start" | "center" | "end"

type FloatingOptions = {
  side: FloatingSide
  align: FloatingAlign
  sideOffset: number
  alignOffset: number
  collisionPadding: number
  arrowPadding?: number
}

type FloatingPosition = { x: number; y: number; side: FloatingSide; arrow: number; available: number; anchorWidth: number }

const OPPOSITE: Record<FloatingSide, FloatingSide> = { top: "bottom", bottom: "top", left: "right", right: "left" }
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))

/**
 * Posiziona un elemento `fixed` rispetto all'ancora: lato + allineamento, ribaltamento sul lato opposto
 * se non c'è spazio, contenimento nel viewport e aggiornamento su scroll/resize.
 */
function useFloating(
  active: boolean,
  anchorRef: React.RefObject<HTMLElement | null>,
  floatingRef: React.RefObject<HTMLElement | null>,
  { side, align, sideOffset, alignOffset, collisionPadding, arrowPadding = 12 }: FloatingOptions
) {
  const [pos, setPos] = React.useState<FloatingPosition | null>(null)

  const update = React.useCallback(() => {
    const anchor = anchorRef.current
    const floating = floatingRef.current
    if (!anchor || !floating) return
    const r = anchor.getBoundingClientRect()
    const w = floating.offsetWidth
    const h = floating.offsetHeight
    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    const pad = collisionPadding
    const space: Record<FloatingSide, number> = {
      top: r.top - pad - sideOffset,
      bottom: vh - r.bottom - pad - sideOffset,
      left: r.left - pad - sideOffset,
      right: vw - r.right - pad - sideOffset,
    }
    const size = (s: FloatingSide) => (s === "top" || s === "bottom" ? h : w)
    let placed = side
    if (space[side] < size(side) && space[OPPOSITE[side]] > space[side]) placed = OPPOSITE[side]
    const vertical = placed === "top" || placed === "bottom"
    let x: number
    let y: number
    if (vertical) {
      y = placed === "bottom" ? r.bottom + sideOffset : r.top - h - sideOffset
      x = align === "start" ? r.left + alignOffset : align === "end" ? r.right - w - alignOffset : r.left + r.width / 2 - w / 2
      x = clamp(x, pad, vw - w - pad)
    } else {
      x = placed === "right" ? r.right + sideOffset : r.left - w - sideOffset
      y = align === "start" ? r.top + alignOffset : align === "end" ? r.bottom - h - alignOffset : r.top + r.height / 2 - h / 2
      y = clamp(y, pad, vh - h - pad)
    }
    const arrow = vertical
      ? clamp(r.left + r.width / 2 - x, arrowPadding, w - arrowPadding)
      : clamp(r.top + r.height / 2 - y, arrowPadding, h - arrowPadding)
    const next = { x: Math.round(x), y: Math.round(y), side: placed, arrow: Math.round(arrow), available: Math.max(0, Math.floor(space[placed])), anchorWidth: r.width }
    setPos((prev) =>
      prev && prev.x === next.x && prev.y === next.y && prev.side === next.side && prev.arrow === next.arrow && prev.available === next.available && prev.anchorWidth === next.anchorWidth
        ? prev
        : next
    )
  }, [anchorRef, floatingRef, side, align, sideOffset, alignOffset, collisionPadding, arrowPadding])

  React.useLayoutEffect(() => {
    if (!active) return
    update()
    window.addEventListener("scroll", update, true)
    window.addEventListener("resize", update)
    const ro = new ResizeObserver(update)
    if (anchorRef.current) ro.observe(anchorRef.current)
    if (floatingRef.current) ro.observe(floatingRef.current)
    return () => {
      window.removeEventListener("scroll", update, true)
      window.removeEventListener("resize", update)
      ro.disconnect()
    }
  }, [active, update, anchorRef, floatingRef])

  const style: React.CSSProperties = pos
    ? ({
        position: "fixed",
        top: pos.y,
        left: pos.x,
        transformOrigin:
          pos.side === "top" || pos.side === "bottom"
            ? `${pos.arrow}px ${pos.side === "bottom" ? "top" : "bottom"}`
            : `${pos.side === "right" ? "left" : "right"} ${pos.arrow}px`,
        "--available-height": `${pos.side === "top" || pos.side === "bottom" ? pos.available : window.innerHeight - 2 * collisionPadding}px`,
        "--anchor-width": `${pos.anchorWidth}px`,
      } as React.CSSProperties)
    : { position: "fixed", top: 0, left: 0, visibility: "hidden" }

  return { style, side: pos?.side ?? side, arrow: pos?.arrow ?? 0 }
}

const ITEM_SELECTOR = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]'

function getItems(menu: HTMLElement) {
  return Array.from(menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter((el) => el.getAttribute("aria-disabled") !== "true")
}

/* ───────────────────────── Contesto ───────────────────────── */

type InitialFocus = "first" | "last" | "content"

type DropdownMenuContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  /** Chiude il menu e riporta il focus sul trigger. */
  closeAndFocusTrigger: () => void
  triggerRef: React.RefObject<HTMLElement | null>
  initialFocus: React.RefObject<InitialFocus>
  triggerId: string
  contentId: string
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null)

function useDropdownMenu() {
  const ctx = React.useContext(DropdownMenuContext)
  if (!ctx) throw new Error("I componenti DropdownMenu vanno usati dentro <DropdownMenu>")
  return ctx
}

export interface DropdownMenuProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function DropdownMenu({ open: openProp, defaultOpen = false, onOpenChange, children }: DropdownMenuProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const initialFocus = React.useRef<InitialFocus>("content")
  const id = React.useId()
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const closeAndFocusTrigger = React.useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }, [setOpen])
  return (
    <DropdownMenuContext.Provider
      value={{ open, setOpen, closeAndFocusTrigger, triggerRef, initialFocus, triggerId: `${id}-trigger`, contentId: `${id}-menu` }}
    >
      {children}
    </DropdownMenuContext.Provider>
  )
}

export interface DropdownMenuTriggerProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function DropdownMenuTrigger({ asChild, onClick, onKeyDown, ref, ...props }: DropdownMenuTriggerProps) {
  const ctx = useDropdownMenu()
  const triggerProps = {
    id: ctx.triggerId,
    "data-slot": "dropdown-menu-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "aria-haspopup": "menu" as const,
    "aria-expanded": ctx.open,
    "aria-controls": ctx.open ? ctx.contentId : undefined,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLButtonElement>),
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (e.defaultPrevented) return
      ctx.initialFocus.current = "content"
      ctx.setOpen(!ctx.open)
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented) return
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault()
        ctx.initialFocus.current = e.key === "ArrowUp" ? "last" : "first"
        ctx.setOpen(true)
      }
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} />
  return <button type="button" {...triggerProps} />
}

export interface DropdownMenuContentProps extends React.ComponentProps<"div"> {
  /** Default: "bottom". Si ribalta se manca spazio. */
  side?: FloatingSide
  /** Default: "start". */
  align?: FloatingAlign
  /** Default: 4. */
  sideOffset?: number
  alignOffset?: number
  collisionPadding?: number
}

export function DropdownMenuContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  alignOffset = 0,
  collisionPadding = 8,
  onKeyDown,
  style,
  ref,
  ...props
}: DropdownMenuContentProps) {
  const ctx = useDropdownMenu()
  const { open, setOpen, triggerRef, initialFocus, closeAndFocusTrigger } = ctx
  const { mounted, state } = usePresence(open, 150)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const floating = useFloating(mounted, triggerRef, contentRef, { side, align, sideOffset, alignOffset, collisionPadding })
  const search = React.useRef({ value: "", timer: 0 })

  // Focus iniziale: primo/ultimo elemento (da tastiera) o il menu stesso (da mouse).
  // Si aspetta il primo posizionamento: finché il menu è visibility:hidden, focus() non ha effetto.
  const positioned = floating.style.visibility !== "hidden"
  React.useEffect(() => {
    if (!open || !positioned) return
    const menu = contentRef.current
    if (!menu) return
    const items = getItems(menu)
    const target = initialFocus.current === "first" ? items[0] : initialFocus.current === "last" ? items.at(-1) : undefined
    ;(target ?? menu).focus({ preventScroll: true })
  }, [open, positioned, initialFocus])

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (contentRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [open, setOpen, triggerRef])

  React.useEffect(() => () => window.clearTimeout(search.current.timer), [])

  if (!mounted || typeof document === "undefined") return null

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    const menu = e.currentTarget
    const items = getItems(menu)
    const index = items.indexOf(document.activeElement as HTMLElement)
    const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus({ preventScroll: false })

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        focusAt(index + 1)
        return
      case "ArrowUp":
        e.preventDefault()
        focusAt(index === -1 ? -1 : index - 1)
        return
      case "Home":
      case "PageUp":
        e.preventDefault()
        focusAt(0)
        return
      case "End":
      case "PageDown":
        e.preventDefault()
        focusAt(-1)
        return
      case "Escape":
        e.preventDefault()
        e.stopPropagation()
        closeAndFocusTrigger()
        return
      case "Tab":
        e.preventDefault()
        closeAndFocusTrigger()
        return
    }

    // Typeahead: digitando si salta alla voce che inizia con quelle lettere
    const isChar = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey
    if (!isChar || (e.key === " " && search.current.value === "")) return
    e.preventDefault()
    const s = search.current
    window.clearTimeout(s.timer)
    s.value += e.key.toLowerCase()
    s.timer = window.setTimeout(() => (s.value = ""), 600)
    const sameChar = s.value.split("").every((c) => c === s.value[0])
    const query = sameChar ? s.value[0] : s.value
    const start = sameChar ? index + 1 : Math.max(index, 0)
    const ordered = [...items.slice(start), ...items.slice(0, start)]
    const match = ordered.find((el) => (el.dataset.textValue ?? el.textContent ?? "").trim().toLowerCase().startsWith(query))
    match?.focus()
  }

  const { children, ...rest } = props
  return createPortal(
    <div
      ref={composeRefs(ref, contentRef)}
      id={ctx.contentId}
      role="menu"
      aria-orientation="vertical"
      aria-labelledby={ctx.triggerId}
      tabIndex={-1}
      data-slot="dropdown-menu-content"
      data-floating-layer=""
      data-state={state}
      data-side={floating.side}
      style={{ ...floating.style, ...style }}
      onKeyDown={handleKeyDown}
      onPointerLeave={(e) => {
        if (e.currentTarget.contains(document.activeElement)) e.currentTarget.focus({ preventScroll: true })
      }}
      className={cn(
        "z-50 max-h-(--available-height) min-w-[max(9rem,var(--anchor-width))] overflow-x-hidden overflow-y-auto rounded-xl bg-popover p-1.5 text-popover-foreground outline-none",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
        "transition-[opacity,scale,translate] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
        "data-[state=closed]:pointer-events-none data-[state=closed]:scale-[0.96] data-[state=closed]:opacity-0",
        "data-[state=closed]:data-[side=bottom]:-translate-y-1 data-[state=closed]:data-[side=top]:translate-y-1",
        "data-[state=closed]:data-[side=left]:translate-x-1 data-[state=closed]:data-[side=right]:-translate-x-1",
        className
      )}
      {...rest}
    >
      {menuKeyframes}
      {children}
    </div>,
    document.body
  )
}

const menuKeyframes = (
  <style href="prompto-dropdown-menu" precedence="prompto">{`@keyframes prompto-menu-pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}`}</style>
)

const itemClass = cn(
  "relative flex min-h-8 cursor-default items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground/90 outline-none select-none transition-colors duration-100",
  "focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[inset]:pl-8",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-colors [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground focus:[&_svg:not([class*='text-'])]:text-foreground"
)

type ItemBaseProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  /** Chiamata alla selezione (click, Invio o Spazio). `event.preventDefault()` lascia il menu aperto. */
  onSelect?: (event: Event) => void
  disabled?: boolean
  /** Testo usato dal typeahead se diverso dal contenuto visibile. */
  textValue?: string
}

function useItemHandlers(
  { onSelect, disabled, onClick, onKeyDown, onPointerMove }: Pick<ItemBaseProps, "onSelect" | "disabled" | "onClick" | "onKeyDown" | "onPointerMove">,
  closeOnSelect: boolean,
  action?: () => void
) {
  const { closeAndFocusTrigger } = useDropdownMenu()
  return {
    onClick: (e: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(e)
      if (disabled || e.defaultPrevented) return
      const event = new Event("dropdownmenu.select", { cancelable: true })
      action?.()
      onSelect?.(event)
      if (closeOnSelect && !event.defaultPrevented) closeAndFocusTrigger()
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented) return
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        if (!disabled) e.currentTarget.click()
      }
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e)
      if (disabled || e.pointerType !== "mouse") return
      if (document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true })
    },
  }
}

export interface DropdownMenuItemProps extends ItemBaseProps {
  /** Rientro a sinistra per allinearsi a voci con indicatore. */
  inset?: boolean
  /** "destructive" per azioni irreversibili (es. Elimina). */
  variant?: "default" | "destructive"
}

export function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  disabled,
  onSelect,
  textValue,
  onClick,
  onKeyDown,
  onPointerMove,
  ...props
}: DropdownMenuItemProps) {
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, true)
  return (
    <div
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="dropdown-menu-item"
      data-variant={variant}
      data-inset={inset ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-text-value={textValue}
      className={cn(
        itemClass,
        "data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive",
        "dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:[&_svg]:text-destructive!",
        className
      )}
      {...handlers}
      {...props}
    />
  )
}

export interface DropdownMenuCheckboxItemProps extends ItemBaseProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Chiude il menu dopo il toggle. Default: false. */
  closeOnSelect?: boolean
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  checked = false,
  onCheckedChange,
  closeOnSelect = false,
  disabled,
  onSelect,
  textValue,
  onClick,
  onKeyDown,
  onPointerMove,
  ...props
}: DropdownMenuCheckboxItemProps) {
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, closeOnSelect, () => onCheckedChange?.(!checked))
  return (
    <div
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="dropdown-menu-checkbox-item"
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      data-text-value={textValue}
      className={cn(itemClass, "pl-8", className)}
      {...handlers}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-2 flex size-4 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150",
          checked
            ? "bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_6px_-2px_var(--brand)]"
            : "bg-muted/60 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30"
        )}
      >
        {checked && <CheckIcon className="size-3! text-brand-foreground! motion-safe:animate-[prompto-menu-pop_200ms_cubic-bezier(0.3,1.5,0.6,1)]" strokeWidth={3} />}
      </span>
      {children}
    </div>
  )
}

const RadioGroupContext = React.createContext<{ value?: string; onValueChange?: (v: string) => void } | null>(null)

export interface DropdownMenuRadioGroupProps extends React.ComponentProps<"div"> {
  value?: string
  onValueChange?: (value: string) => void
}

export function DropdownMenuRadioGroup({ value, onValueChange, ...props }: DropdownMenuRadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="group" data-slot="dropdown-menu-radio-group" {...props} />
    </RadioGroupContext.Provider>
  )
}

export interface DropdownMenuRadioItemProps extends ItemBaseProps {
  value: string
  closeOnSelect?: boolean
}

export function DropdownMenuRadioItem({
  className,
  children,
  value,
  closeOnSelect = false,
  disabled,
  onSelect,
  textValue,
  onClick,
  onKeyDown,
  onPointerMove,
  ...props
}: DropdownMenuRadioItemProps) {
  const group = React.useContext(RadioGroupContext)
  const checked = group?.value === value
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, closeOnSelect, () => group?.onValueChange?.(value))
  return (
    <div
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="dropdown-menu-radio-item"
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      data-text-value={textValue}
      className={cn(itemClass, "pl-8", className)}
      {...handlers}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-2 flex size-4 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-150",
          checked
            ? "bg-brand/12 shadow-[inset_0_0_0_1.5px_var(--brand)]"
            : "bg-muted/60 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30"
        )}
      >
        {checked && <span className="size-1.5 rounded-full bg-brand shadow-[0_0_6px_var(--brand)] motion-safe:animate-[prompto-menu-pop_200ms_cubic-bezier(0.3,1.5,0.6,1)]" />}
      </span>
      {children}
    </div>
  )
}

export function DropdownMenuLabel({ className, inset, ...props }: React.ComponentProps<"div"> & { inset?: boolean }) {
  return (
    <div
      data-slot="dropdown-menu-label"
      data-inset={inset ? "" : undefined}
      className={cn("px-2 pt-2 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground/80 uppercase data-[inset]:pl-8", className)}
      {...props}
    />
  )
}

export function DropdownMenuGroup(props: React.ComponentProps<"div">) {
  return <div role="group" data-slot="dropdown-menu-group" {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="dropdown-menu-separator" className={cn("-mx-1.5 my-1.5 h-px bg-border/60", className)} {...props} />
}

/** Scorciatoia da tastiera mostrata a destra della voce, es. <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>. */
export function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-muted/70 px-1.5 font-sans text-[11px] font-semibold tracking-wider text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_var(--border)]",
        "in-data-[variant=destructive]:bg-destructive/10 in-data-[variant=destructive]:text-destructive/80 in-data-[variant=destructive]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_20%,transparent)] dark:bg-input/40",
        className
      )}
      {...props}
    />
  )
}
