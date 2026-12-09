import * as React from "react"
import { createPortal } from "react-dom"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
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

/* ───────────────────────── Nucleo dei menu (livelli, sotto-menu, tastiera) ───────────────────────── */

const ITEM_SELECTOR = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]'

function getItems(menu: HTMLElement) {
  return Array.from(menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
    (el) => el.getAttribute("aria-disabled") !== "true" && el.closest('[role="menu"]') === menu
  )
}

type MenuRootContextValue = {
  rootId: string
  /** Chiude l'intero albero di menu; con `restoreFocus` riporta il focus dove era prima. */
  close: (restoreFocus?: boolean) => void
  /** Navigazione orizzontale tra menu fratelli (menubar). Restituisce true se gestita. */
  onHorizontal?: (dir: 1 | -1) => boolean
}

const MenuRootContext = React.createContext<MenuRootContextValue | null>(null)

function useMenuRoot() {
  const ctx = React.useContext(MenuRootContext)
  if (!ctx) throw new Error("I componenti ContextMenu vanno usati dentro <ContextMenu>")
  return ctx
}

type MenuLevelContextValue = {
  depth: number
  activeSub: string | null
  /** Apre (id) o chiude (null) il sotto-menu di questo livello dopo `delay` ms. */
  openSub: (id: string | null, delay?: number) => void
  cancelSubTimer: () => void
}

const MenuLevelContext = React.createContext<MenuLevelContextValue | null>(null)

function useMenuLevel() {
  const ctx = React.useContext(MenuLevelContext)
  if (!ctx) throw new Error("Le voci di ContextMenu vanno usate dentro un contenuto di menu")
  return ctx
}

type InitialFocus = "first" | "last" | "panel" | "none"

type MenuPanelProps = Omit<React.ComponentProps<"div">, "ref"> & {
  open: boolean
  state: "open" | "closed"
  panelRef: React.RefObject<HTMLDivElement | null>
  depth: number
  /** Chiude questo livello (sotto-menu) e riporta il focus al suo trigger. */
  onCloseLevel?: () => void
  getInitialFocus: () => InitialFocus
  externalRef?: React.Ref<HTMLDivElement>
}

const panelClass = cn(
  "z-50 max-h-(--available-height) min-w-44 overflow-x-hidden overflow-y-auto rounded-xl bg-popover p-1.5 text-popover-foreground outline-none",
  "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_36px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_36px_-12px_rgb(0_0_0/0.55)]",
  "transition-[opacity,scale,translate] duration-150 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
  "data-[state=closed]:pointer-events-none data-[state=closed]:scale-[0.96] data-[state=closed]:opacity-0"
)

function MenuPanel({
  open,
  state,
  panelRef,
  depth,
  onCloseLevel,
  getInitialFocus,
  externalRef,
  className,
  onKeyDown,
  onPointerLeave,
  children,
  ...props
}: MenuPanelProps) {
  const root = useMenuRoot()
  const [activeSub, setActiveSub] = React.useState<string | null>(null)
  const subTimer = React.useRef(0)
  const search = React.useRef({ value: "", timer: 0 })

  const openSub = React.useCallback((id: string | null, delay = 0) => {
    window.clearTimeout(subTimer.current)
    if (delay <= 0) setActiveSub(id)
    else subTimer.current = window.setTimeout(() => setActiveSub(id), delay)
  }, [])
  const cancelSubTimer = React.useCallback(() => window.clearTimeout(subTimer.current), [])
  const level = React.useMemo(() => ({ depth, activeSub, openSub, cancelSubTimer }), [depth, activeSub, openSub, cancelSubTimer])

  React.useEffect(() => {
    if (!open) openSub(null)
  }, [open, openSub])

  React.useEffect(
    () => () => {
      window.clearTimeout(subTimer.current)
      window.clearTimeout(search.current.timer)
    },
    []
  )

  // Focus iniziale all'apertura (sempre in risposta a un'interazione dell'utente)
  React.useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => {
      const menu = panelRef.current
      if (!menu) return
      const mode = getInitialFocus()
      if (mode === "none") return
      const items = getItems(menu)
      const target = mode === "first" ? items[0] : mode === "last" ? items.at(-1) : undefined
      ;(target ?? menu).focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(raf)
  }, [open])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    // Gli eventi dei sotto-menu (in portale) risalgono l'albero React: li gestisce il loro pannello
    if ((e.target as Element).closest?.('[role="menu"]') !== e.currentTarget) return
    const menu = e.currentTarget
    const items = getItems(menu)
    const index = items.indexOf(document.activeElement as HTMLElement)
    const focusAt = (i: number) => {
      openSub(null)
      items[(i + items.length) % items.length]?.focus()
    }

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
      case "ArrowRight":
        if (root.onHorizontal?.(1)) e.preventDefault()
        return
      case "ArrowLeft":
        e.preventDefault()
        if (depth > 0) onCloseLevel?.()
        else root.onHorizontal?.(-1)
        return
      case "Escape":
        e.preventDefault()
        e.stopPropagation()
        if (depth > 0) onCloseLevel?.()
        else root.close(true)
        return
      case "Tab":
        e.preventDefault()
        root.close(true)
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
    if (match) {
      openSub(null)
      match.focus()
    }
  }

  return (
    <MenuLevelContext.Provider value={level}>
      <div
        ref={composeRefs(externalRef, panelRef)}
        role="menu"
        aria-orientation="vertical"
        tabIndex={-1}
        data-floating-layer=""
        data-menu-root={root.rootId}
        data-state={state}
        data-depth={depth}
        onKeyDown={handleKeyDown}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          if (e.pointerType !== "mouse") return
          // Uscendo dal pannello il focus torna al pannello (nessuna voce evidenziata), tranne la voce con sotto-menu aperto
          const active = document.activeElement as HTMLElement | null
          if (active && e.currentTarget.contains(active) && active.dataset.state !== "open") e.currentTarget.focus({ preventScroll: true })
        }}
        className={cn(panelClass, className)}
        {...props}
      >
        {children}
      </div>
    </MenuLevelContext.Provider>
  )
}

/** Chiude il menu se si tocca/clicca fuori da qualunque suo pannello (e fuori dagli elementi `ignore`). */
function useOutsideClose(active: boolean, rootId: string, onOutside: () => void, shouldIgnore?: (e: PointerEvent) => boolean) {
  React.useEffect(() => {
    if (!active) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (target?.closest?.(`[data-menu-root="${rootId}"]`)) return
      if (shouldIgnore?.(e)) return
      onOutside()
    }
    const onBlur = () => onOutside()
    document.addEventListener("pointerdown", onPointerDown, true)
    window.addEventListener("blur", onBlur)
    window.addEventListener("resize", onBlur)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true)
      window.removeEventListener("blur", onBlur)
      window.removeEventListener("resize", onBlur)
    }
  }, [active, rootId, onOutside, shouldIgnore])
}

/* ───────────────────────── Voci ───────────────────────── */

const itemClass = cn(
  "group/item relative flex min-h-8 cursor-default items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm outline-none select-none",
  "transition-[background-color,color] duration-100",
  "focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-45 data-[inset]:pl-8",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground focus:[&_svg:not([class*='text-'])]:text-foreground"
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
  const root = useMenuRoot()
  const level = useMenuLevel()
  return {
    onClick: (e: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(e)
      if (disabled || e.defaultPrevented) return
      const event = new Event("context-menu.select", { cancelable: true })
      action?.()
      onSelect?.(event)
      if (closeOnSelect && !event.defaultPrevented) root.close(true)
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
      if (e.pointerType !== "mouse") return
      if (level.activeSub) level.openSub(null, 220)
      if (disabled) return
      if (document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true })
    },
  }
}

export interface ContextMenuItemProps extends ItemBaseProps {
  /** Rientro a sinistra per allinearsi a voci con indicatore. */
  inset?: boolean
  /** "destructive" per azioni irreversibili (es. Elimina). */
  variant?: "default" | "destructive"
}

export function ContextMenuItem({ className, inset, variant = "default", disabled, onSelect, textValue, onClick, onKeyDown, onPointerMove, ...props }: ContextMenuItemProps) {
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, true)
  return (
    <div
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="context-menu-item"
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

const indicatorClass = "pointer-events-none absolute left-2 flex size-4 items-center justify-center"

export interface ContextMenuCheckboxItemProps extends ItemBaseProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Chiude il menu dopo il toggle. Default: false. */
  closeOnSelect?: boolean
}

export function ContextMenuCheckboxItem({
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
}: ContextMenuCheckboxItemProps) {
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, closeOnSelect, () => onCheckedChange?.(!checked))
  return (
    <div
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="context-menu-checkbox-item"
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      data-text-value={textValue}
      className={cn(itemClass, "pl-8", className)}
      {...handlers}
      {...props}
    >
      <span className={indicatorClass}>
        <CheckIcon
          aria-hidden="true"
          strokeWidth={2.5}
          className={cn(
            "size-3.5 text-brand! transition-[opacity,scale] duration-150 motion-reduce:transition-none",
            checked ? "scale-100 opacity-100" : "scale-50 opacity-0"
          )}
        />
      </span>
      {children}
    </div>
  )
}

const RadioGroupContext = React.createContext<{ value?: string; onValueChange?: (v: string) => void } | null>(null)

export interface ContextMenuRadioGroupProps extends React.ComponentProps<"div"> {
  value?: string
  onValueChange?: (value: string) => void
}

export function ContextMenuRadioGroup({ value, onValueChange, ...props }: ContextMenuRadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="group" data-slot="context-menu-radio-group" {...props} />
    </RadioGroupContext.Provider>
  )
}

export interface ContextMenuRadioItemProps extends ItemBaseProps {
  value: string
  closeOnSelect?: boolean
}

export function ContextMenuRadioItem({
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
}: ContextMenuRadioItemProps) {
  const group = React.useContext(RadioGroupContext)
  const checked = group?.value === value
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, closeOnSelect, () => group?.onValueChange?.(value))
  return (
    <div
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="context-menu-radio-item"
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      data-text-value={textValue}
      className={cn(itemClass, "pl-8", className)}
      {...handlers}
      {...props}
    >
      <span className={indicatorClass}>
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_18%,transparent)] transition-[opacity,scale] duration-150 motion-reduce:transition-none",
            checked ? "scale-100 opacity-100" : "scale-0 opacity-0"
          )}
        />
      </span>
      {children}
    </div>
  )
}

export function ContextMenuLabel({ className, inset, ...props }: React.ComponentProps<"div"> & { inset?: boolean }) {
  return (
    <div
      data-slot="context-menu-label"
      data-inset={inset ? "" : undefined}
      className={cn("px-2 pt-2 pb-1 text-[11px] font-semibold tracking-[0.04em] text-muted-foreground uppercase data-[inset]:pl-8", className)}
      {...props}
    />
  )
}

export function ContextMenuGroup(props: React.ComponentProps<"div">) {
  return <div role="group" data-slot="context-menu-group" {...props} />
}

export function ContextMenuSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="context-menu-separator" className={cn("-mx-1.5 my-1.5 h-px bg-border/70", className)} {...props} />
}

/** Scorciatoia da tastiera mostrata a destra della voce, es. <ContextMenuShortcut>⌘C</ContextMenuShortcut>. */
export function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="context-menu-shortcut"
      className={cn(
        "ml-auto pl-6 font-sans text-xs font-medium tracking-widest text-muted-foreground/80 group-focus/item:text-muted-foreground",
        "group-data-[variant=destructive]/item:text-destructive/70",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── Sotto-menu ───────────────────────── */

type SubContextValue = {
  id: string
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
  focusFirst: React.RefObject<boolean>
  parent: MenuLevelContextValue
}

const SubContext = React.createContext<SubContextValue | null>(null)

function useSub() {
  const ctx = React.useContext(SubContext)
  if (!ctx) throw new Error("ContextMenuSubTrigger e ContextMenuSubContent vanno usati dentro <ContextMenuSub>")
  return ctx
}

export function ContextMenuSub({ children }: { children?: React.ReactNode }) {
  const parent = useMenuLevel()
  const id = React.useId()
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const focusFirst = React.useRef(false)
  const open = parent.activeSub === id
  const setOpen = React.useCallback((next: boolean) => parent.openSub(next ? id : null), [parent, id])
  return <SubContext.Provider value={{ id, open, setOpen, triggerRef, focusFirst, parent }}>{children}</SubContext.Provider>
}

export interface ContextMenuSubTriggerProps extends React.ComponentProps<"div"> {
  inset?: boolean
  disabled?: boolean
  textValue?: string
}

export function ContextMenuSubTrigger({ className, inset, disabled, textValue, children, onKeyDown, onPointerMove, onClick, ref, ...props }: ContextMenuSubTriggerProps) {
  const sub = useSub()
  return (
    <div
      ref={composeRefs(ref, sub.triggerRef as React.Ref<HTMLDivElement>)}
      id={`${sub.id}-trigger`}
      role="menuitem"
      tabIndex={-1}
      aria-haspopup="menu"
      aria-expanded={sub.open}
      aria-controls={sub.open ? `${sub.id}-sub` : undefined}
      aria-disabled={disabled || undefined}
      data-slot="context-menu-sub-trigger"
      data-state={sub.open ? "open" : "closed"}
      data-inset={inset ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-text-value={textValue}
      className={cn(itemClass, "data-[state=open]:bg-accent data-[state=open]:text-accent-foreground", className)}
      onClick={(e) => {
        onClick?.(e)
        if (disabled || e.defaultPrevented) return
        sub.focusFirst.current = e.detail === 0
        sub.setOpen(true)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (disabled || e.defaultPrevented) return
        if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          sub.focusFirst.current = true
          sub.setOpen(true)
        }
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (e.pointerType !== "mouse" || disabled) return
        if (document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true })
        sub.focusFirst.current = false
        if (sub.parent.activeSub === sub.id) sub.parent.cancelSubTimer()
        else sub.parent.openSub(sub.id, sub.parent.activeSub ? 160 : 90)
      }}
      {...props}
    >
      {children}
      <ChevronRightIcon
        aria-hidden="true"
        className={cn("ml-auto size-4 transition-[color,translate] duration-150 motion-reduce:transition-none", sub.open ? "translate-x-0.5 text-brand!" : "text-muted-foreground")}
      />
    </div>
  )
}

export interface ContextMenuSubContentProps extends Omit<React.ComponentProps<"div">, "ref"> {
  ref?: React.Ref<HTMLDivElement>
  collisionPadding?: number
}

export function ContextMenuSubContent({ className, style, collisionPadding = 8, onPointerEnter, ref, ...props }: ContextMenuSubContentProps) {
  const sub = useSub()
  const { mounted, state } = usePresence(sub.open, 150)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const floating = useFloating(mounted, sub.triggerRef, panelRef, { side: "right", align: "start", sideOffset: 4, alignOffset: -7, collisionPadding })
  if (!mounted || typeof document === "undefined") return null
  return createPortal(
    <MenuPanel
      id={`${sub.id}-sub`}
      aria-labelledby={`${sub.id}-trigger`}
      open={sub.open}
      state={state}
      panelRef={panelRef}
      externalRef={ref}
      depth={sub.parent.depth + 1}
      getInitialFocus={() => (sub.focusFirst.current ? "first" : "none")}
      onCloseLevel={() => {
        sub.setOpen(false)
        sub.triggerRef.current?.focus({ preventScroll: true })
      }}
      data-slot="context-menu-sub-content"
      data-side={floating.side}
      style={{ ...floating.style, ...style }}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        sub.parent.cancelSubTimer()
      }}
      className={cn(
        "data-[state=closed]:data-[side=right]:-translate-x-1 data-[state=closed]:data-[side=left]:translate-x-1",
        className
      )}
      {...props}
    />,
    document.body
  )
}

/* ───────────────────────── Context menu ───────────────────────── */

export interface ContextMenuLabels {
  /** Istruzione per i lettori di schermo collegata all'area con aria-describedby. */
  hint: string
}

export const contextMenuLabelsIt: ContextMenuLabels = {
  hint: "Clic destro, pressione prolungata, Maiusc+F10 o tasto Menu per aprire il menu contestuale",
}

type ContextMenuContextValue = {
  open: boolean
  point: { x: number; y: number }
  openAt: (x: number, y: number, focus: InitialFocus) => void
  disabled: boolean
  triggerRef: React.RefObject<HTMLElement | null>
  initialFocus: React.RefObject<InitialFocus>
  contentId: string
  hintId: string
  labels: ContextMenuLabels
}

const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(null)

function useContextMenu() {
  const ctx = React.useContext(ContextMenuContext)
  if (!ctx) throw new Error("I componenti ContextMenu vanno usati dentro <ContextMenu>")
  return ctx
}

export interface ContextMenuProps {
  onOpenChange?: (open: boolean) => void
  /** Disattiva il menu personalizzato: torna quello nativo del browser. */
  disabled?: boolean
  labels?: Partial<ContextMenuLabels>
  children?: React.ReactNode
}

export function ContextMenu({ onOpenChange, disabled = false, labels: labelsProp, children }: ContextMenuProps) {
  const labels = { ...contextMenuLabelsIt, ...labelsProp }
  const [open, setOpenState] = React.useState(false)
  const [point, setPoint] = React.useState({ x: 0, y: 0 })
  const openRef = React.useRef(false)
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const restoreRef = React.useRef<HTMLElement | null>(null)
  const initialFocus = React.useRef<InitialFocus>("panel")
  const id = React.useId()
  const onOpenChangeRef = React.useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange

  const setOpen = React.useCallback((next: boolean) => {
    if (openRef.current === next) return
    openRef.current = next
    setOpenState(next)
    onOpenChangeRef.current?.(next)
  }, [])

  const openAt = React.useCallback(
    (x: number, y: number, focus: InitialFocus) => {
      if (disabled) return
      const active = document.activeElement as HTMLElement | null
      if (!active?.closest(`[data-menu-root="${id}"]`)) restoreRef.current = active
      initialFocus.current = focus
      setPoint({ x, y })
      setOpen(true)
    },
    [disabled, id, setOpen]
  )

  const close = React.useCallback(
    (restoreFocus = false) => {
      setOpen(false)
      const el = restoreRef.current
      // Il focus torna solo se partiva dall'area del menu (mai salti altrove nella pagina)
      if (restoreFocus && el?.isConnected && triggerRef.current?.contains(el)) el.focus({ preventScroll: true })
    },
    [setOpen]
  )
  const closeOutside = React.useCallback(() => close(false), [close])
  // Un nuovo clic destro dentro l'area riposiziona il menu invece di chiuderlo
  const ignoreRightClickInArea = React.useCallback(
    (e: PointerEvent) => e.button === 2 && !!triggerRef.current?.contains(e.target as Node),
    []
  )
  useOutsideClose(open, id, closeOutside, ignoreRightClickInArea)

  // Come i menu nativi: lo scroll della pagina chiude il menu
  React.useEffect(() => {
    if (!open) return
    const onScroll = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(`[data-menu-root="${id}"]`)) return
      closeOutside()
    }
    window.addEventListener("scroll", onScroll, true)
    return () => window.removeEventListener("scroll", onScroll, true)
  }, [open, id, closeOutside])

  return (
    <MenuRootContext.Provider value={{ rootId: id, close }}>
      <ContextMenuContext.Provider
        value={{ open, point, openAt, disabled, triggerRef, initialFocus, contentId: `${id}-menu`, hintId: `${id}-hint`, labels }}
      >
        {children}
      </ContextMenuContext.Provider>
    </MenuRootContext.Provider>
  )
}

export interface ContextMenuTriggerProps extends React.ComponentProps<"div"> {
  /** Passa comportamento e attributi al figlio invece di renderizzare un <div>. */
  asChild?: boolean
}

/**
 * Area che apre il menu: clic destro (alla posizione del cursore), pressione prolungata su touch,
 * Maiusc+F10 o tasto Menu sull'elemento con il focus.
 */
export function ContextMenuTrigger({
  asChild,
  className,
  tabIndex = 0,
  onContextMenu,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ref,
  ...props
}: ContextMenuTriggerProps) {
  const ctx = useContextMenu()
  const press = React.useRef({ timer: 0, x: 0, y: 0 })
  const cancelPress = () => window.clearTimeout(press.current.timer)
  React.useEffect(() => () => window.clearTimeout(press.current.timer), [])

  const openFromElement = (el: Element | null) => {
    const target = el instanceof HTMLElement ? el : (ctx.triggerRef.current as HTMLElement | null)
    if (!target) return
    const r = target.getBoundingClientRect()
    ctx.openAt(r.left + Math.min(r.width / 2, 24), r.top + Math.min(r.height / 2, 24), "first")
  }

  const triggerProps = {
    "data-slot": "context-menu-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "data-disabled": ctx.disabled ? "" : undefined,
    "aria-describedby": ctx.disabled ? undefined : ctx.hintId,
    tabIndex,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLDivElement>),
    onContextMenu: (e: React.MouseEvent<HTMLDivElement>) => {
      onContextMenu?.(e)
      if (e.defaultPrevented || ctx.disabled) return
      e.preventDefault()
      cancelPress()
      // Da tastiera (Maiusc+F10 / tasto Menu) il browser invia coordinate nulle
      if (e.clientX === 0 && e.clientY === 0) openFromElement(e.target as Element)
      else ctx.openAt(e.clientX, e.clientY, "panel")
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented || ctx.disabled) return
      if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") {
        e.preventDefault()
        openFromElement(document.activeElement)
      }
    },
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(e)
      if (e.pointerType !== "touch" || ctx.disabled) return
      const { clientX: x, clientY: y } = e
      press.current.x = x
      press.current.y = y
      cancelPress()
      press.current.timer = window.setTimeout(() => {
        navigator.vibrate?.(8)
        ctx.openAt(x, y, "panel")
      }, 480)
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e)
      if (e.pointerType !== "touch") return
      if (Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) cancelPress()
    },
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(e)
      cancelPress()
    },
    onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerCancel?.(e)
      cancelPress()
    },
    ...props,
  }

  return (
    <>
      {asChild ? (
        <Slot {...triggerProps} className={className} />
      ) : (
        <div
          {...triggerProps}
          className={cn(
            "rounded-2xl outline-none [-webkit-touch-callout:none] focus-visible:ring-4 focus-visible:ring-brand/25",
            className
          )}
        />
      )}
      {!ctx.disabled && (
        <span id={ctx.hintId} hidden>
          {ctx.labels.hint}
        </span>
      )}
    </>
  )
}

export interface ContextMenuContentProps extends Omit<React.ComponentProps<"div">, "ref"> {
  ref?: React.Ref<HTMLDivElement>
  /** Margine minimo dai bordi del viewport in px. Default: 8. */
  collisionPadding?: number
}

/** Pannello del menu, posizionato al cursore: si ribalta a sinistra/in alto se non c'è spazio. */
export function ContextMenuContent({ className, style, collisionPadding = 8, ref, ...props }: ContextMenuContentProps) {
  const ctx = useContextMenu()
  const { mounted, state } = usePresence(ctx.open, 150)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = React.useState<{ x: number; y: number; origin: string } | null>(null)
  const { x: px, y: py } = ctx.point

  React.useLayoutEffect(() => {
    if (!mounted) return
    const el = panelRef.current
    if (!el) return
    const pad = collisionPadding
    const w = el.offsetWidth
    const h = el.offsetHeight
    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    let x = px
    let y = py
    let ox = "left"
    let oy = "top"
    if (x + w > vw - pad) {
      x = Math.max(pad, x - w)
      ox = "right"
    }
    if (y + h > vh - pad) {
      y = y - h >= pad ? y - h : Math.max(pad, vh - pad - h)
      oy = "bottom"
    }
    setPos({ x: Math.round(x), y: Math.round(y), origin: `${ox} ${oy}` })
  }, [mounted, px, py, collisionPadding])

  if (!mounted || typeof document === "undefined") return null

  return createPortal(
    <MenuPanel
      id={ctx.contentId}
      open={ctx.open}
      state={state}
      panelRef={panelRef}
      externalRef={ref}
      depth={0}
      getInitialFocus={() => ctx.initialFocus.current}
      data-slot="context-menu-content"
      style={
        {
          position: "fixed",
          left: pos?.x ?? 0,
          top: pos?.y ?? 0,
          visibility: pos ? undefined : "hidden",
          transformOrigin: pos?.origin,
          "--available-height": `${window.innerHeight - 2 * collisionPadding}px`,
          ...style,
        } as React.CSSProperties
      }
      className={cn("min-w-52", className)}
      {...props}
    />,
    document.body
  )
}
