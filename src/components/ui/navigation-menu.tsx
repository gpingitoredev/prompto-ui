import * as React from "react"
import { createPortal } from "react-dom"
import { ArrowRightIcon, ChevronDownIcon } from "lucide-react"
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

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

function getFocusable(container: ParentNode) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest("[inert]")
  )
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))

const keyframes = `
@keyframes prompto-nav-from-end { from { opacity: 0; transform: translateX(28px) } to { opacity: 1; transform: none } }
@keyframes prompto-nav-from-start { from { opacity: 0; transform: translateX(-28px) } to { opacity: 1; transform: none } }
@keyframes prompto-nav-fade { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
`

/* ───────────────────────── Contesto ───────────────────────── */

export interface NavigationMenuLabels {
  /** aria-label della <nav>. */
  nav: string
}

export const navigationMenuLabelsIt: NavigationMenuLabels = {
  nav: "Navigazione principale",
}

type Motion = "from-start" | "from-end" | "fade"

type NavigationMenuContextValue = {
  /** Valore dell'elemento aperto ("" = chiuso). */
  value: string
  /** Ultimo valore aperto: resta visibile durante l'animazione di chiusura. */
  shownValue: string
  motion: Motion
  setValue: (value: string) => void
  scheduleOpen: (value: string) => void
  scheduleClose: () => void
  cancelTimers: () => void
  openedAt: React.RefObject<number>
  pendingFocus: React.RefObject<"first" | null>
  rootRef: React.RefObject<HTMLElement | null>
  triggers: React.RefObject<Map<string, HTMLElement>>
  viewportNode: HTMLElement | null
  setViewportNode: (node: HTMLElement | null) => void
  size: { w: number; h: number }
  setSize: (size: { w: number; h: number }) => void
}

const NavigationMenuContext = React.createContext<NavigationMenuContextValue | null>(null)

function useNavigationMenu() {
  const ctx = React.useContext(NavigationMenuContext)
  if (!ctx) throw new Error("I componenti NavigationMenu vanno usati dentro <NavigationMenu>")
  return ctx
}

/** Trigger e link di primo livello, nell'ordine del DOM. */
function getTopLevel(root: HTMLElement | null) {
  if (!root) return []
  return Array.from(
    root.querySelectorAll<HTMLElement>('[data-slot="navigation-menu-trigger"],[data-slot="navigation-menu-link"]')
  ).filter((el) => !el.closest('[data-slot="navigation-menu-viewport"]') && !el.hasAttribute("disabled"))
}

/** Focus sull'elemento che segue `from` fuori dal viewport (per Tab dall'ultimo link di un pannello). */
function focusAfter(from: HTMLElement) {
  const all = getFocusable(document.body).filter((el) => !el.closest('[data-slot="navigation-menu-viewport"]'))
  const next = all[all.indexOf(from) + 1]
  ;(next ?? from).focus()
}

export interface NavigationMenuProps extends Omit<React.ComponentProps<"nav">, "defaultValue" | "onChange"> {
  /** Valore dell'elemento aperto, controllato ("" = chiuso). */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Ritardo di apertura al passaggio del mouse in ms (0 se un pannello è già aperto). Default: 120. */
  delayDuration?: number
  /** Ritardo di chiusura quando il mouse esce dal menu, in ms. Default: 260. */
  closeDelay?: number
  /** Renderizza automaticamente il viewport condiviso. Default: true. */
  viewport?: boolean
  labels?: Partial<NavigationMenuLabels>
}

export function NavigationMenu({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  delayDuration = 120,
  closeDelay = 260,
  viewport = true,
  labels: labelsProp,
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  onKeyDown,
  onBlur,
  ref,
  ...props
}: NavigationMenuProps) {
  const labels = { ...navigationMenuLabelsIt, ...labelsProp }
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const [shownValue, setShownValue] = React.useState(value)
  const [motion, setMotion] = React.useState<Motion>("fade")
  const [viewportNode, setViewportNode] = React.useState<HTMLElement | null>(null)
  const [size, setSizeState] = React.useState({ w: 0, h: 0 })
  const rootRef = React.useRef<HTMLElement | null>(null)
  const triggers = React.useRef(new Map<string, HTMLElement>())
  const timer = React.useRef(0)
  const openedAt = React.useRef(0)
  const pendingFocus = React.useRef<"first" | null>(null)
  const valueRef = React.useRef(value)
  valueRef.current = value
  // Ref stabile: un callback nuovo a ogni render azzererebbe rootRef prima degli effetti del viewport
  const navRef = React.useMemo(() => composeRefs(ref, rootRef), [ref])

  const setValue = React.useCallback(
    (next: string) => {
      window.clearTimeout(timer.current)
      const prev = valueRef.current
      if (next === prev) return
      if (next) {
        // Direzione dell'animazione: il pannello entra dal lato del trigger di destinazione
        if (!prev) setMotion("fade")
        else {
          const order = getTopLevel(rootRef.current)
          const a = order.indexOf(triggers.current.get(prev) as HTMLElement)
          const b = order.indexOf(triggers.current.get(next) as HTMLElement)
          setMotion(b > a ? "from-end" : "from-start")
        }
        setShownValue(next)
        openedAt.current = Date.now()
      }
      if (valueProp === undefined) setInternal(next)
      onValueChange?.(next)
    },
    [valueProp, onValueChange]
  )
  const cancelTimers = React.useCallback(() => window.clearTimeout(timer.current), [])
  const scheduleOpen = React.useCallback(
    (next: string) => {
      window.clearTimeout(timer.current)
      if (valueRef.current) setValue(next)
      else timer.current = window.setTimeout(() => setValue(next), delayDuration)
    },
    [delayDuration, setValue]
  )
  const scheduleClose = React.useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setValue(""), closeDelay)
  }, [closeDelay, setValue])
  const setSize = React.useCallback((s: { w: number; h: number }) => {
    setSizeState((prev) => (prev.w === s.w && prev.h === s.h ? prev : s))
  }, [])

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  // Clic/tocco fuori dal menu chiude
  React.useEffect(() => {
    if (!value) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setValue("")
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [value, setValue])

  return (
    <NavigationMenuContext.Provider
      value={{
        value,
        shownValue: value || shownValue,
        motion,
        setValue,
        scheduleOpen,
        scheduleClose,
        cancelTimers,
        openedAt,
        pendingFocus,
        rootRef,
        triggers,
        viewportNode,
        setViewportNode,
        size,
        setSize,
      }}
    >
      <nav
        ref={navRef}
        aria-label={labels.nav}
        data-slot="navigation-menu"
        data-state={value ? "open" : "closed"}
        onPointerEnter={(e) => {
          onPointerEnter?.(e)
          if (e.pointerType === "mouse" && valueRef.current) cancelTimers()
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          if (e.pointerType === "mouse" && valueRef.current) scheduleClose()
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented || e.key !== "Escape" || !valueRef.current) return
          e.preventDefault()
          const trigger = triggers.current.get(valueRef.current)
          setValue("")
          trigger?.focus({ preventScroll: true })
        }}
        onBlur={(e) => {
          onBlur?.(e)
          const next = e.relatedTarget as Node | null
          if (valueRef.current && next && !e.currentTarget.contains(next)) setValue("")
        }}
        className={cn("relative z-30 flex max-w-max items-center", className)}
        {...props}
      >
        <style href="prompto-navigation-menu" precedence="prompto">
          {keyframes}
        </style>
        {children}
        {viewport && <NavigationMenuViewport />}
      </nav>
    </NavigationMenuContext.Provider>
  )
}

/* ───────────────────────── Lista e indicatore ───────────────────────── */

type Box = { left: number; top: number; width: number; height: number }

export function NavigationMenuList({ className, children, ...props }: React.ComponentProps<"ul">) {
  const ctx = useNavigationMenu()
  const wrapRef = React.useRef<HTMLDivElement | null>(null)
  const [hovered, setHovered] = React.useState<HTMLElement | null>(null)
  const [pill, setPill] = React.useState<Box | null>(null)
  const [dot, setDot] = React.useState<Box | null>(null)
  const openTrigger = ctx.value ? ctx.triggers.current.get(ctx.value) ?? null : null
  const target = hovered ?? openTrigger

  const measure = React.useCallback((el: HTMLElement | null): Box | null => {
    const wrap = wrapRef.current
    if (!el || !wrap) return null
    const w = wrap.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    return { left: r.left - w.left, top: r.top - w.top, width: r.width, height: r.height }
  }, [])

  React.useLayoutEffect(() => {
    const update = () => {
      const next = measure(target)
      // Senza bersaglio la pillola resta dov'era (in dissolvenza) e riparte da lì
      if (next) setPill(next)
      setDot(measure(openTrigger))
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [target, openTrigger, measure])

  const findTarget = (node: EventTarget | null) =>
    (node as Element | null)?.closest?.<HTMLElement>('[data-slot="navigation-menu-trigger"],[data-slot="navigation-menu-link"]') ?? null

  return (
    <div
      ref={wrapRef}
      data-slot="navigation-menu-list-wrapper"
      className="relative"
      onPointerOver={(e) => {
        if (e.pointerType !== "mouse") return
        const el = findTarget(e.target)
        if (el && el !== hovered) setHovered(el)
      }}
      onPointerLeave={() => setHovered(null)}
      onFocus={(e) => {
        const el = findTarget(e.target)
        if (el && el.matches(":focus-visible")) setHovered(el)
      }}
      onBlur={() => setHovered(null)}
    >
      <span
        aria-hidden="true"
        data-slot="navigation-menu-indicator"
        className={cn(
          "pointer-events-none absolute rounded-[10px] bg-accent transition-[left,top,width,height,opacity] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          target ? "opacity-100" : "opacity-0"
        )}
        style={pill ?? undefined}
      />
      <span
        aria-hidden="true"
        data-slot="navigation-menu-active-dot"
        className={cn(
          "pointer-events-none absolute h-[3px] w-4 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_8px_var(--brand)] transition-[left,opacity] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          dot ? "opacity-100" : "opacity-0"
        )}
        style={dot ? { left: dot.left + dot.width / 2, top: dot.top + dot.height - 3 } : undefined}
      />
      <ul data-slot="navigation-menu-list" className={cn("relative flex list-none items-center gap-0.5", className)} {...props}>
        {children}
      </ul>
    </div>
  )
}

/* ───────────────────────── Elementi ───────────────────────── */

type ItemContextValue = { value: string; triggerId: string; contentId: string }

const ItemContext = React.createContext<ItemContextValue | null>(null)

function useItem() {
  const ctx = React.useContext(ItemContext)
  if (!ctx) throw new Error("NavigationMenuTrigger e NavigationMenuContent vanno usati dentro <NavigationMenuItem>")
  return ctx
}

export interface NavigationMenuItemProps extends React.ComponentProps<"li"> {
  /** Identificativo dell'elemento (per l'apertura controllata). Default: generato. */
  value?: string
}

export function NavigationMenuItem({ value: valueProp, className, ...props }: NavigationMenuItemProps) {
  const id = React.useId()
  const value = valueProp ?? id
  return (
    <ItemContext.Provider value={{ value, triggerId: `${id}-trigger`, contentId: `${id}-content` }}>
      <li data-slot="navigation-menu-item" className={cn("list-none", className)} {...props} />
    </ItemContext.Provider>
  )
}

const topLevelClass = cn(
  "relative inline-flex h-9 cursor-pointer items-center gap-1 rounded-[10px] px-3.5 text-sm font-medium text-foreground/70 outline-none select-none",
  "transition-[color,transform] duration-150 ease-out hover:text-foreground motion-safe:active:scale-[0.97]",
  "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-45",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
)

function moveTopLevel(root: HTMLElement | null, from: HTMLElement, dir: 1 | -1) {
  const items = getTopLevel(root)
  const i = items.indexOf(from)
  const next = items[(i + dir + items.length) % items.length]
  next?.focus()
  return next
}

export function NavigationMenuTrigger({ className, children, onClick, onPointerEnter, onPointerLeave, onKeyDown, ref, ...props }: React.ComponentProps<"button">) {
  const ctx = useNavigationMenu()
  const item = useItem()
  const open = ctx.value === item.value
  const triggers = ctx.triggers
  const itemValue = item.value

  const register = React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (node) triggers.current.set(itemValue, node)
      else triggers.current.delete(itemValue)
    },
    [triggers, itemValue]
  )
  const buttonRef = React.useMemo(() => composeRefs(ref, register), [ref, register])

  return (
    <button
      ref={buttonRef}
      type="button"
      id={item.triggerId}
      aria-expanded={open}
      aria-controls={item.contentId}
      data-slot="navigation-menu-trigger"
      data-state={open ? "open" : "closed"}
      data-value={item.value}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        if (e.pointerType === "mouse" && !e.defaultPrevented) ctx.scheduleOpen(item.value)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        if (e.pointerType === "mouse" && !ctx.value) ctx.cancelTimers()
      }}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        // Un clic subito dopo l'apertura al passaggio del mouse non deve richiuderla
        if (open && e.detail > 0 && Date.now() - ctx.openedAt.current < 400) return
        ctx.setValue(open ? "" : item.value)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const content = document.getElementById(item.contentId)
        if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && open)) {
          const first = content ? getFocusable(content)[0] : undefined
          if (first && open) {
            e.preventDefault()
            first.focus()
          } else if (e.key === "ArrowDown") {
            e.preventDefault()
            ctx.pendingFocus.current = "first"
            ctx.setValue(item.value)
          }
          return
        }
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault()
          const next = moveTopLevel(ctx.rootRef.current, e.currentTarget, e.key === "ArrowRight" ? 1 : -1)
          if (ctx.value) {
            const v = next?.dataset.slot === "navigation-menu-trigger" ? next.dataset.value ?? "" : ""
            ctx.setValue(v)
          }
        }
      }}
      className={cn(topLevelClass, "data-[state=open]:text-foreground", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "size-3.5! text-muted-foreground transition-[rotate,color] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          open && "rotate-180 text-brand"
        )}
      />
    </button>
  )
}

export interface NavigationMenuLinkProps extends React.ComponentProps<"a"> {
  /** Pagina corrente: aria-current="page" e luce violet. */
  active?: boolean
  asChild?: boolean
}

/** Link di primo livello (senza pannello), allineato ai trigger e illuminato dall'indicatore. */
export function NavigationMenuLink({ active, asChild, className, onKeyDown, onPointerEnter, ...props }: NavigationMenuLinkProps) {
  const ctx = useNavigationMenu()
  const linkProps = {
    "data-slot": "navigation-menu-link",
    "data-active": active ? "" : undefined,
    "aria-current": active ? ("page" as const) : undefined,
    onPointerEnter: (e: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerEnter?.(e)
      if (e.pointerType === "mouse" && ctx.value) ctx.scheduleClose()
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLAnchorElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return
      e.preventDefault()
      moveTopLevel(ctx.rootRef.current, e.currentTarget, e.key === "ArrowRight" ? 1 : -1)
    },
    className: cn(topLevelClass, "data-[active]:text-brand", className),
    ...props,
  }
  if (asChild) return <Slot {...linkProps} />
  return <a {...linkProps} />
}

/* ───────────────────────── Contenuto e viewport ───────────────────────── */

export function NavigationMenuContent({ className, children, onKeyDown, ...props }: React.ComponentProps<"div">) {
  const ctx = useNavigationMenu()
  const item = useItem()
  const shown = ctx.shownValue === item.value
  const nodeRef = React.useRef<HTMLDivElement | null>(null)
  const { setSize, pendingFocus } = ctx

  React.useLayoutEffect(() => {
    const node = nodeRef.current
    if (!shown || !node) return
    const measure = () => setSize({ w: node.offsetWidth, h: node.offsetHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(node)
    return () => ro.disconnect()
  }, [shown, setSize, ctx.viewportNode])

  // Apertura con Freccia giù: focus sul primo link del pannello (risposta a un'interazione)
  React.useEffect(() => {
    if (!shown || pendingFocus.current !== "first" || !nodeRef.current) return
    pendingFocus.current = null
    getFocusable(nodeRef.current)[0]?.focus({ preventScroll: true })
  }, [shown, pendingFocus, ctx.viewportNode])

  if (!shown || !ctx.viewportNode) return null

  return createPortal(
    <div
      ref={nodeRef}
      id={item.contentId}
      role="region"
      aria-labelledby={item.triggerId}
      data-slot="navigation-menu-content"
      data-motion={ctx.motion}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const trigger = ctx.triggers.current.get(item.value)
        const items = getFocusable(e.currentTarget)
        const i = items.indexOf(document.activeElement as HTMLElement)
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault()
          items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus()
          return
        }
        if (e.key !== "Tab" || !trigger) return
        if (e.shiftKey && i === 0) {
          e.preventDefault()
          trigger.focus()
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault()
          ctx.setValue("")
          focusAfter(trigger)
        }
      }}
      className={cn(
        "absolute top-0 left-0 w-max max-w-[calc(100vw-1rem)] p-2",
        "motion-safe:data-[motion=from-end]:animate-[prompto-nav-from-end_260ms_cubic-bezier(0.32,0.72,0,1)]",
        "motion-safe:data-[motion=from-start]:animate-[prompto-nav-from-start_260ms_cubic-bezier(0.32,0.72,0,1)]",
        "motion-safe:data-[motion=fade]:animate-[prompto-nav-fade_200ms_ease-out]",
        className
      )}
      {...props}
    >
      {children}
    </div>,
    ctx.viewportNode
  )
}

/**
 * Superficie condivisa sotto la lista: si ridimensiona con un morph fluido tra un pannello e l'altro,
 * si centra sul trigger aperto restando dentro la finestra e mostra una freccia verso il trigger.
 * Renderizzata automaticamente da <NavigationMenu> (prop `viewport`).
 */
export function NavigationMenuViewport({ className, style, ...props }: React.ComponentProps<"div">) {
  const ctx = useNavigationMenu()
  const open = ctx.value !== ""
  const { mounted, state } = usePresence(open, 200)
  const [pos, setPos] = React.useState<{ left: number; arrow: number } | null>(null)
  const { w, h } = ctx.size
  const shownValue = ctx.shownValue

  React.useLayoutEffect(() => {
    if (!mounted) return
    const update = () => {
      const root = ctx.rootRef.current
      const trigger = ctx.triggers.current.get(shownValue)
      if (!root || !trigger) return
      const rr = root.getBoundingClientRect()
      const tr = trigger.getBoundingClientRect()
      const vw = document.documentElement.clientWidth
      const center = tr.left + tr.width / 2
      // Non oltre il bordo sinistro del menu (se c'è spazio), mai fuori dallo schermo
      const minLeft = Math.max(8, Math.min(rr.left, vw - w - 8))
      const pageLeft = clamp(center - w / 2, minLeft, Math.max(minLeft, vw - w - 8))
      setPos({ left: Math.round(pageLeft - rr.left), arrow: Math.round(clamp(center - pageLeft, 20, w - 20)) })
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [mounted, shownValue, w, ctx.rootRef, ctx.triggers])

  if (!mounted) return null

  return (
    <div
      data-slot="navigation-menu-viewport"
      data-state={state}
      inert={!open}
      style={{ left: pos?.left ?? 0, width: w || undefined, height: h || undefined, ...style }}
      className={cn(
        "absolute top-full z-50 mt-2.5 origin-top rounded-2xl bg-popover text-popover-foreground",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_24px_48px_-16px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_24px_48px_-16px_rgb(0_0_0/0.6)]",
        "transition-[left,width,height,opacity,scale,translate] duration-260 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "data-[state=closed]:pointer-events-none data-[state=closed]:-translate-y-1 data-[state=closed]:scale-[0.97] data-[state=closed]:opacity-0",
        // In apertura/chiusura solo dissolvenza: il morph di dimensioni vale tra un pannello e l'altro
        "data-[state=closed]:transition-[opacity,scale,translate]",
        // Ponte invisibile sopra lo spazio tra lista e pannello
        "before:absolute before:inset-x-0 before:-top-3 before:h-3",
        !pos && "invisible",
        className
      )}
      {...props}
    >
      {pos && (
        <span
          aria-hidden="true"
          className="absolute -top-[5px] size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-popover shadow-[-1px_-1px_0_0_var(--border)] transition-[left] duration-260 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          style={{ left: pos.arrow }}
        />
      )}
      <div ref={ctx.setViewportNode} className="relative size-full overflow-hidden rounded-[inherit]" />
    </div>
  )
}

/* ───────────────────────── Blocchi dei pannelli ───────────────────────── */

/** Etichetta di sezione in un pannello (es. "Prodotto", "Risorse"). */
export function NavigationMenuHeading({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="navigation-menu-heading"
      className={cn("px-3 pt-2 pb-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase", className)}
      {...props}
    />
  )
}

export interface NavigationMenuRichLinkProps extends Omit<React.ComponentProps<"a">, "title"> {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Pillola accanto al titolo (es. "Nuovo"). */
  badge?: React.ReactNode
  active?: boolean
}

/** Link ricco: icona in tessera, titolo, descrizione su due righe e freccia che scorre al passaggio. */
export function NavigationMenuRichLink({ icon, title, description, badge, active, className, ...props }: NavigationMenuRichLinkProps) {
  return (
    <a
      data-slot="navigation-menu-rich-link"
      data-active={active ? "" : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/link flex items-start gap-3 rounded-xl p-3 outline-none transition-[background-color] duration-150",
        "hover:bg-accent/70 focus-visible:bg-accent/70 focus-visible:ring-4 focus-visible:ring-brand/25 data-[active]:bg-brand/[0.06]",
        className
      )}
      {...props}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-background text-muted-foreground transition-[background-color,color,box-shadow] duration-150",
            "shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-muted dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
            "group-hover/link:bg-brand/10 group-hover/link:text-brand group-hover/link:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]",
            "group-data-[active]/link:bg-brand/10 group-data-[active]/link:text-brand [&_svg]:size-[18px]"
          )}
        >
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2 text-sm font-semibold tracking-[-0.01em] text-foreground">
          {title}
          {badge && (
            <span className="inline-flex h-5 items-center rounded-full bg-brand/10 px-2 text-[10.5px] font-semibold text-brand ring-1 ring-brand/20 ring-inset">
              {badge}
            </span>
          )}
          <ArrowRightIcon
            aria-hidden="true"
            className="ml-auto size-3.5 -translate-x-1 text-brand opacity-0 transition-[opacity,translate] duration-150 group-hover/link:translate-x-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:opacity-100 motion-reduce:transition-none"
          />
        </span>
        {description && <span className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">{description}</span>}
      </span>
    </a>
  )
}

export interface NavigationMenuFeaturedProps extends Omit<React.ComponentProps<"a">, "title"> {
  /** Sopratitolo (es. "Novità"). */
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Testo della call to action in basso. */
  cta?: React.ReactNode
  /** Visual opzionale (illustrazione, immagine) sopra il testo. */
  visual?: React.ReactNode
}

/** Card in evidenza con bagliore violet, per lanci, casi studio o eventi. */
export function NavigationMenuFeatured({ eyebrow, title, description, cta, visual, className, ...props }: NavigationMenuFeaturedProps) {
  return (
    <a
      data-slot="navigation-menu-featured"
      className={cn(
        "group/featured relative flex h-full flex-col justify-end gap-1.5 overflow-hidden rounded-xl p-4 outline-none",
        "bg-[radial-gradient(120%_90%_at_100%_0%,color-mix(in_oklch,var(--brand)_32%,transparent),transparent_60%),linear-gradient(to_bottom,var(--muted),color-mix(in_oklch,var(--muted)_40%,var(--background)))]",
        "shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.5)] dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]",
        "transition-[box-shadow,transform] duration-200 ease-out focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.99]",
        "hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.5),0_12px_28px_-14px_var(--brand)]",
        className
      )}
      {...props}
    >
      {visual && <div className="mb-auto pb-4">{visual}</div>}
      {eyebrow && <span className="text-[11px] font-semibold tracking-[0.06em] text-brand uppercase">{eyebrow}</span>}
      <span className="font-display text-base leading-tight font-semibold tracking-[-0.02em] text-foreground">{title}</span>
      {description && <span className="text-[13px] leading-snug text-muted-foreground">{description}</span>}
      {cta && (
        <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand">
          {cta}
          <ArrowRightIcon aria-hidden="true" className="size-3.5 transition-transform duration-150 group-hover/featured:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      )}
    </a>
  )
}
