import * as React from "react"
import { createPortal } from "react-dom"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Utilità interne ───────────────────────── */

function composeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<T | null>).current = node
    }
  }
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
  if (!ctx) throw new Error("I componenti Menubar vanno usati dentro <Menubar>")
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
  if (!ctx) throw new Error("Le voci di Menubar vanno usate dentro un contenuto di menu")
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
      const event = new Event("menubar.select", { cancelable: true })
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

export interface MenubarItemProps extends ItemBaseProps {
  /** Rientro a sinistra per allinearsi a voci con indicatore. */
  inset?: boolean
  /** "destructive" per azioni irreversibili (es. Elimina). */
  variant?: "default" | "destructive"
}

export function MenubarItem({ className, inset, variant = "default", disabled, onSelect, textValue, onClick, onKeyDown, onPointerMove, ...props }: MenubarItemProps) {
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, true)
  return (
    <div
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="menubar-item"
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

export interface MenubarCheckboxItemProps extends ItemBaseProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Chiude il menu dopo il toggle. Default: false. */
  closeOnSelect?: boolean
}

export function MenubarCheckboxItem({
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
}: MenubarCheckboxItemProps) {
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, closeOnSelect, () => onCheckedChange?.(!checked))
  return (
    <div
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="menubar-checkbox-item"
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

export interface MenubarRadioGroupProps extends React.ComponentProps<"div"> {
  value?: string
  onValueChange?: (value: string) => void
}

export function MenubarRadioGroup({ value, onValueChange, ...props }: MenubarRadioGroupProps) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="group" data-slot="menubar-radio-group" {...props} />
    </RadioGroupContext.Provider>
  )
}

export interface MenubarRadioItemProps extends ItemBaseProps {
  value: string
  closeOnSelect?: boolean
}

export function MenubarRadioItem({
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
}: MenubarRadioItemProps) {
  const group = React.useContext(RadioGroupContext)
  const checked = group?.value === value
  const handlers = useItemHandlers({ onSelect, disabled, onClick, onKeyDown, onPointerMove }, closeOnSelect, () => group?.onValueChange?.(value))
  return (
    <div
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      data-slot="menubar-radio-item"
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

export function MenubarLabel({ className, inset, ...props }: React.ComponentProps<"div"> & { inset?: boolean }) {
  return (
    <div
      data-slot="menubar-label"
      data-inset={inset ? "" : undefined}
      className={cn("px-2 pt-2 pb-1 text-[11px] font-semibold tracking-[0.04em] text-muted-foreground uppercase data-[inset]:pl-8", className)}
      {...props}
    />
  )
}

export function MenubarGroup(props: React.ComponentProps<"div">) {
  return <div role="group" data-slot="menubar-group" {...props} />
}

export function MenubarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="menubar-separator" className={cn("-mx-1.5 my-1.5 h-px bg-border/70", className)} {...props} />
}

/** Scorciatoia da tastiera mostrata a destra della voce, es. <MenubarShortcut>⌘C</MenubarShortcut>. */
export function MenubarShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="menubar-shortcut"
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
  if (!ctx) throw new Error("MenubarSubTrigger e MenubarSubContent vanno usati dentro <MenubarSub>")
  return ctx
}

export function MenubarSub({ children }: { children?: React.ReactNode }) {
  const parent = useMenuLevel()
  const id = React.useId()
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const focusFirst = React.useRef(false)
  const open = parent.activeSub === id
  const setOpen = React.useCallback((next: boolean) => parent.openSub(next ? id : null), [parent, id])
  return <SubContext.Provider value={{ id, open, setOpen, triggerRef, focusFirst, parent }}>{children}</SubContext.Provider>
}

export interface MenubarSubTriggerProps extends React.ComponentProps<"div"> {
  inset?: boolean
  disabled?: boolean
  textValue?: string
}

export function MenubarSubTrigger({ className, inset, disabled, textValue, children, onKeyDown, onPointerMove, onClick, ref, ...props }: MenubarSubTriggerProps) {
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
      data-slot="menubar-sub-trigger"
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

export interface MenubarSubContentProps extends Omit<React.ComponentProps<"div">, "ref"> {
  ref?: React.Ref<HTMLDivElement>
  collisionPadding?: number
}

export function MenubarSubContent({ className, style, collisionPadding = 8, onPointerEnter, ref, ...props }: MenubarSubContentProps) {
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
      data-slot="menubar-sub-content"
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

/* ───────────────────────── Menubar ───────────────────────── */

type MenubarContextValue = {
  rootId: string
  openValue: string | null
  setOpenValue: (value: string | null) => void
  initialFocus: React.RefObject<InitialFocus>
  barRef: React.RefObject<HTMLDivElement | null>
  /** Valore del trigger che riceve tabIndex=0 (tabindex mobile). */
  tabStop: string | null
  setTabStop: (value: string) => void
}

const MenubarContext = React.createContext<MenubarContextValue | null>(null)

function useMenubar() {
  const ctx = React.useContext(MenubarContext)
  if (!ctx) throw new Error("I componenti Menubar vanno usati dentro <Menubar>")
  return ctx
}

function getTriggers(bar: HTMLElement | null) {
  if (!bar) return []
  return Array.from(bar.querySelectorAll<HTMLElement>('[data-slot="menubar-trigger"]')).filter((el) => !el.hasAttribute("disabled"))
}

export interface MenubarProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Menu aperto (valore di MenubarMenu), controllato. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
}

export function Menubar({ value: valueProp, defaultValue = null, onValueChange, className, onKeyDown, ref, ...props }: MenubarProps) {
  const [internal, setInternal] = React.useState<string | null>(defaultValue)
  const openValue = valueProp !== undefined ? valueProp : internal
  const [tabStop, setTabStop] = React.useState<string | null>(null)
  const barRef = React.useRef<HTMLDivElement | null>(null)
  const initialFocus = React.useRef<InitialFocus>("panel")
  const rootId = React.useId()

  const setOpenValue = React.useCallback(
    (next: string | null) => {
      if (valueProp === undefined) setInternal(next)
      onValueChange?.(next)
    },
    [valueProp, onValueChange]
  )
  const closeOutside = React.useCallback(() => setOpenValue(null), [setOpenValue])
  const isInsideBar = React.useCallback((e: PointerEvent) => !!barRef.current?.contains(e.target as Node), [])
  useOutsideClose(openValue !== null, rootId, closeOutside, isInsideBar)

  // Tabindex mobile: all'avvio il primo trigger è l'unico raggiungibile con Tab
  React.useLayoutEffect(() => {
    if (tabStop !== null) return
    const first = getTriggers(barRef.current)[0]?.dataset.value
    if (first) setTabStop(first)
  }, [tabStop])

  return (
    <MenubarContext.Provider value={{ rootId, openValue, setOpenValue, initialFocus, barRef, tabStop, setTabStop }}>
      <div
        ref={composeRefs(ref, barRef)}
        role="menubar"
        aria-orientation="horizontal"
        data-slot="menubar"
        onKeyDown={onKeyDown}
        className={cn(
          "inline-flex h-11 max-w-full items-center gap-0.5 overflow-x-auto rounded-xl bg-card p-1 [scrollbar-width:none]",
          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_20px_-14px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
          className
        )}
        {...props}
      />
    </MenubarContext.Provider>
  )
}

type MenubarMenuContextValue = {
  value: string
  open: boolean
  triggerRef: React.RefObject<HTMLButtonElement | null>
  triggerId: string
  contentId: string
}

const MenubarMenuContext = React.createContext<MenubarMenuContextValue | null>(null)

function useMenubarMenu() {
  const ctx = React.useContext(MenubarMenuContext)
  if (!ctx) throw new Error("MenubarTrigger e MenubarContent vanno usati dentro <MenubarMenu>")
  return ctx
}

export interface MenubarMenuProps {
  /** Identificativo del menu (per l'apertura controllata). Default: generato. */
  value?: string
  children?: React.ReactNode
}

export function MenubarMenu({ value: valueProp, children }: MenubarMenuProps) {
  const bar = useMenubar()
  const id = React.useId()
  const value = valueProp ?? id
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const open = bar.openValue === value

  const close = React.useCallback(
    (restoreFocus = false) => {
      bar.setOpenValue(null)
      if (restoreFocus) triggerRef.current?.focus({ preventScroll: true })
    },
    [bar]
  )

  // Freccia destra/sinistra dentro un menu aperto: passa al menu adiacente mantenendolo aperto
  const onHorizontal = React.useCallback(
    (dir: 1 | -1) => {
      const triggers = getTriggers(bar.barRef.current)
      const i = triggers.findIndex((t) => t === triggerRef.current)
      if (i === -1 || triggers.length < 2) return false
      const next = triggers[(i + dir + triggers.length) % triggers.length]
      const nextValue = next.dataset.value
      if (!nextValue) return false
      bar.initialFocus.current = "first"
      bar.setTabStop(nextValue)
      next.focus({ preventScroll: true })
      bar.setOpenValue(nextValue)
      return true
    },
    [bar]
  )

  return (
    <MenuRootContext.Provider value={{ rootId: bar.rootId, close, onHorizontal }}>
      <MenubarMenuContext.Provider value={{ value, open, triggerRef, triggerId: `${id}-trigger`, contentId: `${id}-menu` }}>
        {children}
      </MenubarMenuContext.Provider>
    </MenuRootContext.Provider>
  )
}

export function MenubarTrigger({ className, disabled, onClick, onPointerEnter, onKeyDown, onFocus, ref, ...props }: React.ComponentProps<"button">) {
  const bar = useMenubar()
  const menu = useMenubarMenu()
  const isTabStop = bar.tabStop === null || bar.tabStop === menu.value

  const openWith = (focus: InitialFocus) => {
    bar.initialFocus.current = focus
    bar.setTabStop(menu.value)
    bar.setOpenValue(menu.value)
  }

  return (
    <button
      ref={composeRefs(ref, menu.triggerRef)}
      type="button"
      id={menu.triggerId}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={menu.open}
      aria-controls={menu.open ? menu.contentId : undefined}
      tabIndex={isTabStop ? 0 : -1}
      disabled={disabled}
      data-slot="menubar-trigger"
      data-value={menu.value}
      data-state={menu.open ? "open" : "closed"}
      onFocus={(e) => {
        onFocus?.(e)
        bar.setTabStop(menu.value)
      }}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (menu.open) bar.setOpenValue(null)
        else openWith(e.detail === 0 ? "first" : "panel")
      }}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        // Con un menu già aperto, il passaggio del mouse sposta l'apertura (come nelle app desktop)
        if (e.pointerType !== "mouse" || disabled || bar.openValue === null || menu.open) return
        e.currentTarget.focus({ preventScroll: true })
        openWith("panel")
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const triggers = getTriggers(bar.barRef.current)
        const i = triggers.indexOf(e.currentTarget)
        const move = (to: number) => {
          const next = triggers[(to + triggers.length) % triggers.length]
          if (!next) return
          next.focus()
          if (bar.openValue !== null && next.dataset.value) {
            bar.initialFocus.current = "first"
            bar.setOpenValue(next.dataset.value)
          }
        }
        switch (e.key) {
          case "ArrowRight":
            e.preventDefault()
            move(i + 1)
            return
          case "ArrowLeft":
            e.preventDefault()
            move(i - 1)
            return
          case "Home":
            e.preventDefault()
            move(0)
            return
          case "End":
            e.preventDefault()
            move(-1)
            return
          case "ArrowDown":
          case "Enter":
          case " ":
            e.preventDefault()
            openWith("first")
            return
          case "ArrowUp":
            e.preventDefault()
            openWith("last")
            return
          case "Escape":
            if (menu.open) {
              e.preventDefault()
              bar.setOpenValue(null)
            }
        }
      }}
      className={cn(
        "relative inline-flex h-full shrink-0 cursor-default items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-foreground/80 outline-none select-none",
        "transition-[background-color,color,transform] duration-150 ease-out motion-safe:active:scale-[0.97]",
        "hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-45",
        "data-[state=open]:bg-brand/10 data-[state=open]:text-brand dark:data-[state=open]:bg-brand/15",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

export interface MenubarContentProps extends Omit<React.ComponentProps<"div">, "ref"> {
  ref?: React.Ref<HTMLDivElement>
  /** Default: "start". */
  align?: FloatingAlign
  /** Default: 8. */
  sideOffset?: number
  alignOffset?: number
  collisionPadding?: number
}

export function MenubarContent({
  className,
  style,
  align = "start",
  sideOffset = 8,
  alignOffset = -4,
  collisionPadding = 8,
  ref,
  ...props
}: MenubarContentProps) {
  const bar = useMenubar()
  const menu = useMenubarMenu()
  const { mounted, state } = usePresence(menu.open, 150)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const floating = useFloating(mounted, menu.triggerRef, panelRef, { side: "bottom", align, sideOffset, alignOffset, collisionPadding })
  if (!mounted || typeof document === "undefined") return null
  return createPortal(
    <MenuPanel
      id={menu.contentId}
      aria-labelledby={menu.triggerId}
      open={menu.open}
      state={state}
      panelRef={panelRef}
      externalRef={ref}
      depth={0}
      getInitialFocus={() => bar.initialFocus.current}
      data-slot="menubar-content"
      data-side={floating.side}
      style={{ ...floating.style, ...style }}
      className={cn(
        "min-w-56 data-[state=closed]:data-[side=bottom]:-translate-y-1 data-[state=closed]:data-[side=top]:translate-y-1",
        className
      )}
      {...props}
    />,
    document.body
  )
}
