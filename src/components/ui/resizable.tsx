import * as React from "react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Testi ───────────────────────── */

export interface ResizableLabels {
  /** aria-label della maniglia. */
  handle: string
  /** Testo letto dagli screen reader per la dimensione del pannello precedente. */
  valueText: (percent: number, collapsed: boolean) => string
}

export const resizableLabelsIt: ResizableLabels = {
  handle: "Ridimensiona pannelli",
  valueText: (p, collapsed) => (collapsed ? "Pannello chiuso" : `${Math.round(p)}% dello spazio`),
}

/* ───────────────────────── Tipi e calcoli ───────────────────────── */

export type ResizableDirection = "horizontal" | "vertical"

type PanelData = {
  minSize: number
  maxSize: number
  defaultSize?: number
  collapsible: boolean
  collapsedSize: number
  onResize?: (size: number) => void
  onCollapse?: (collapsed: boolean) => void
  el: HTMLElement | null
}

const EPS = 0.0001
const round = (n: number) => Math.round(n * 1000) / 1000

/**
 * Sposta `delta` punti percentuali attraverso la maniglia `index` (tra il pannello index e index+1).
 * Il pannello che cresce è il più vicino alla maniglia; quelli che si restringono vengono consumati
 * a cascata, dal più vicino al più lontano, rispettando i minimi. Un pannello collassabile adiacente
 * si chiude a scatto se lo si trascina oltre metà del suo minimo.
 */
function applyDelta(base: number[], panels: PanelData[], index: number, delta: number): number[] {
  const sizes = [...base]
  if (Math.abs(delta) < EPS) return sizes
  const growIdx = delta > 0 ? index : index + 1
  const step = delta > 0 ? 1 : -1
  const firstShrink = delta > 0 ? index + 1 : index
  let want = Math.abs(delta)

  // Riapertura di un pannello chiuso: serve almeno metà del suo minimo, poi scatta al minimo.
  const grower = panels[growIdx]
  if (grower.collapsible && base[growIdx] <= grower.collapsedSize + EPS) {
    if (want < grower.minSize / 2) return sizes
    want = Math.max(want, grower.minSize - grower.collapsedSize)
  }

  const growRoom = panels[growIdx].maxSize - base[growIdx]
  // Spazio disponibile a cascata dal lato che si restringe
  let shrinkRoom = 0
  for (let i = firstShrink; i >= 0 && i < sizes.length; i += step) shrinkRoom += Math.max(0, base[i] - panels[i].minSize)

  // Chiusura a scatto del vicino collassabile
  const near = panels[firstShrink]
  const nearRoom = base[firstShrink] - near.minSize
  if (near.collapsible && base[firstShrink] > near.collapsedSize + EPS && want > nearRoom + near.minSize / 2) {
    const freed = base[firstShrink] - near.collapsedSize
    const give = Math.min(freed, growRoom)
    if (give >= freed - EPS) {
      sizes[firstShrink] = near.collapsedSize
      sizes[growIdx] = base[growIdx] + freed
      return sizes.map(round)
    }
  }

  let amount = Math.min(want, growRoom, shrinkRoom)
  if (amount <= EPS) return sizes
  sizes[growIdx] = base[growIdx] + amount
  for (let i = firstShrink; i >= 0 && i < sizes.length && amount > EPS; i += step) {
    const room = Math.max(0, base[i] - panels[i].minSize)
    const take = Math.min(room, amount)
    sizes[i] = base[i] - take
    amount -= take
  }
  return sizes.map(round)
}

function normalize(sizes: number[]) {
  const sum = sizes.reduce((a, b) => a + b, 0)
  if (sum <= 0) return sizes.map(() => 100 / sizes.length)
  return sizes.map((s) => round((s / sum) * 100))
}

/* ───────────────────────── Contesto ───────────────────────── */

type GroupContextValue = {
  direction: ResizableDirection
  sizes: Record<string, number>
  register: (id: string, data: PanelData) => () => void
  update: (id: string, data: Partial<PanelData>) => void
  version: number
  getOrder: () => string[]
  getPanel: (id: string) => PanelData | undefined
  /** Applica un delta alla maniglia che segue `beforeId`. `base` = layout di partenza (drag). */
  resizeAt: (beforeId: string, delta: number, base?: Record<string, number>) => void
  setLayout: (next: Record<string, number>, commit?: boolean) => void
  reset: () => void
  commit: () => void
  groupRef: React.RefObject<HTMLDivElement | null>
  setDragging: (v: boolean) => void
}

const GroupContext = React.createContext<GroupContextValue | null>(null)

function useGroup(component: string) {
  const ctx = React.useContext(GroupContext)
  if (!ctx) throw new Error(`<${component}> va usato dentro <ResizablePanelGroup>`)
  return ctx
}

/* ───────────────────────── ResizablePanelGroup ───────────────────────── */

export interface ResizablePanelGroupProps extends Omit<React.ComponentProps<"div">, "dir"> {
  /** Direzione dei pannelli. Default "horizontal". */
  direction?: ResizableDirection
  /** Chiamato al termine di un ridimensionamento con le dimensioni in % (ordine visivo). */
  onLayout?: (sizes: number[]) => void
  /** Se impostato, il layout viene ricordato in localStorage con questa chiave. */
  autoSaveId?: string
}

export function ResizablePanelGroup({
  direction = "horizontal",
  onLayout,
  autoSaveId,
  className,
  children,
  ...props
}: ResizablePanelGroupProps) {
  const panels = React.useRef(new Map<string, PanelData>())
  const [version, setVersion] = React.useState(0)
  const [sizes, setSizes] = React.useState<Record<string, number>>({})
  const [dragging, setDragging] = React.useState(false)
  const sizesRef = React.useRef(sizes)
  sizesRef.current = sizes
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  const onLayoutRef = React.useRef(onLayout)
  onLayoutRef.current = onLayout

  const getOrder = React.useCallback(() => {
    const entries = [...panels.current.entries()].filter(([, p]) => p.el)
    entries.sort(([, a], [, b]) => (a.el!.compareDocumentPosition(b.el!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    return entries.map(([id]) => id)
  }, [])

  const register = React.useCallback((id: string, data: PanelData) => {
    panels.current.set(id, data)
    setVersion((v) => v + 1)
    return () => {
      panels.current.delete(id)
      setVersion((v) => v + 1)
    }
  }, [])

  const update = React.useCallback((id: string, data: Partial<PanelData>) => {
    const p = panels.current.get(id)
    if (p) Object.assign(p, data)
  }, [])

  const defaultLayout = React.useCallback((order: string[]) => {
    const list = order.map((id) => panels.current.get(id)!)
    const fixed = list.reduce((a, p) => a + (p.defaultSize ?? 0), 0)
    const free = list.filter((p) => p.defaultSize === undefined).length
    const share = free ? Math.max(0, 100 - fixed) / free : 0
    return normalize(list.map((p) => p.defaultSize ?? share))
  }, [])

  // Calcola il layout quando i pannelli cambiano (montaggio, smontaggio, pannelli condizionali)
  React.useLayoutEffect(() => {
    const order = getOrder()
    if (order.length === 0) return
    const current = sizesRef.current
    if (order.every((id) => current[id] !== undefined)) {
      if (Object.keys(current).length === order.length) return
      // Un pannello è stato smontato: i restanti si riproporzionano
      const kept = normalize(order.map((id) => current[id]))
      setSizes(Object.fromEntries(order.map((id, i) => [id, kept[i]])))
      return
    }
    let next: number[] | null = null
    if (autoSaveId) {
      try {
        const saved = JSON.parse(localStorage.getItem(`prompto-resizable:${autoSaveId}`) ?? "null")
        if (Array.isArray(saved) && saved.length === order.length) next = normalize(saved.map(Number))
      } catch {
        /* layout salvato non valido: si usano i default */
      }
    }
    if (!next) {
      const known = order.filter((id) => current[id] !== undefined)
      if (known.length > 0 && known.length < order.length) {
        // Un pannello è apparso: prende il suo default, gli altri si riproporzionano
        const defaults = defaultLayout(order)
        const newcomers = order.reduce((a, id, i) => a + (current[id] === undefined ? defaults[i] : 0), 0)
        const knownSum = known.reduce((a, id) => a + current[id], 0)
        next = order.map((id, i) => (current[id] === undefined ? defaults[i] : (current[id] / knownSum) * (100 - newcomers)))
      } else next = defaultLayout(order)
    }
    setSizes(Object.fromEntries(order.map((id, i) => [id, next![i]])))
  }, [version, getOrder, defaultLayout, autoSaveId])

  // Notifica i pannelli (onResize / onCollapse)
  const prevSizes = React.useRef<Record<string, number>>({})
  React.useEffect(() => {
    for (const [id, size] of Object.entries(sizes)) {
      const p = panels.current.get(id)
      const prev = prevSizes.current[id]
      if (!p || prev === size) continue
      p.onResize?.(size)
      if (p.collapsible && prev !== undefined) {
        const was = prev <= p.collapsedSize + EPS
        const is = size <= p.collapsedSize + EPS
        if (was !== is) p.onCollapse?.(is)
      }
    }
    prevSizes.current = sizes
  }, [sizes])

  const commit = React.useCallback(() => {
    const order = getOrder()
    const arr = order.map((id) => sizesRef.current[id] ?? 0)
    onLayoutRef.current?.(arr)
    if (autoSaveId) {
      try {
        localStorage.setItem(`prompto-resizable:${autoSaveId}`, JSON.stringify(arr))
      } catch {
        /* storage non disponibile */
      }
    }
  }, [getOrder, autoSaveId])

  const resizeAt = React.useCallback(
    (beforeId: string, delta: number, base?: Record<string, number>) => {
      const order = getOrder()
      const index = order.indexOf(beforeId)
      if (index < 0 || index >= order.length - 1) return
      const from = base ?? sizesRef.current
      const baseArr = order.map((id) => from[id] ?? 0)
      const next = applyDelta(baseArr, order.map((id) => panels.current.get(id)!), index, delta)
      setSizes(Object.fromEntries(order.map((id, i) => [id, next[i]])))
    },
    [getOrder]
  )

  const setLayout = React.useCallback(
    (next: Record<string, number>, shouldCommit = false) => {
      setSizes(next)
      sizesRef.current = next
      if (shouldCommit) commit()
    },
    [commit]
  )

  const reset = React.useCallback(() => {
    const order = getOrder()
    const next = defaultLayout(order)
    const layout = Object.fromEntries(order.map((id, i) => [id, next[i]]))
    sizesRef.current = layout
    setSizes(layout)
    commit()
  }, [getOrder, defaultLayout, commit])

  const ctx: GroupContextValue = {
    direction,
    sizes,
    register,
    update,
    version,
    getOrder,
    getPanel: (id) => panels.current.get(id),
    resizeAt,
    setLayout,
    reset,
    commit,
    groupRef,
    setDragging,
  }

  return (
    <GroupContext.Provider value={ctx}>
      <div
        ref={groupRef}
        data-slot="resizable-panel-group"
        data-direction={direction}
        data-dragging={dragging ? "" : undefined}
        className={cn("flex size-full min-h-0 min-w-0 overflow-hidden", direction === "vertical" && "flex-col", className)}
        {...props}
      >
        {children}
      </div>
    </GroupContext.Provider>
  )
}

/* ───────────────────────── ResizablePanel ───────────────────────── */

export interface ResizablePanelProps extends React.ComponentProps<"div"> {
  /** Dimensione iniziale in % del gruppo. Se assente, divide lo spazio rimasto. */
  defaultSize?: number
  /** Minimo in %. Default 10. */
  minSize?: number
  /** Massimo in %. Default 100. */
  maxSize?: number
  /** Se true il pannello si chiude a scatto trascinandolo oltre metà del minimo. */
  collapsible?: boolean
  /** Dimensione da chiuso in %. Default 0. */
  collapsedSize?: number
  onResize?: (size: number) => void
  onCollapse?: (collapsed: boolean) => void
}

export function ResizablePanel({
  defaultSize,
  minSize = 10,
  maxSize = 100,
  collapsible = false,
  collapsedSize = 0,
  onResize,
  onCollapse,
  id: idProp,
  className,
  style,
  ref,
  ...props
}: ResizablePanelProps) {
  const ctx = useGroup("ResizablePanel")
  const autoId = React.useId()
  const id = idProp ?? autoId
  const elRef = React.useRef<HTMLDivElement | null>(null)
  const { register, update } = ctx

  React.useLayoutEffect(
    () => register(id, { minSize, maxSize, defaultSize, collapsible, collapsedSize, onResize, onCollapse, el: elRef.current }),
    // Le altre prop vengono aggiornate senza ri-registrare (vedi sotto)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, register]
  )
  React.useLayoutEffect(() => {
    update(id, { minSize, maxSize, defaultSize, collapsible, collapsedSize, onResize, onCollapse })
  })

  const size = ctx.sizes[id] ?? defaultSize ?? 100 / Math.max(1, ctx.getOrder().length || 1)
  const collapsed = collapsible && size <= collapsedSize + EPS

  return (
    <div
      ref={(node) => {
        elRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node
      }}
      id={id}
      data-slot="resizable-panel"
      data-panel-id={id}
      data-collapsed={collapsed ? "" : undefined}
      className={cn(
        "relative min-h-0 min-w-0 overflow-hidden",
        "transition-[flex-grow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "[[data-slot=resizable-panel-group][data-dragging]>&]:transition-none",
        "data-[collapsed]:pointer-events-none",
        className
      )}
      style={{ flexGrow: size, flexShrink: 1, flexBasis: 0, ...style }}
      aria-hidden={collapsed || undefined}
      inert={collapsed || undefined}
      {...props}
    />
  )
}

/* ───────────────────────── ResizableHandle ───────────────────────── */

export interface ResizableHandleProps extends React.ComponentProps<"div"> {
  /** Mostra la presa visibile al centro della maniglia. */
  withHandle?: boolean
  disabled?: boolean
  /** Passo da tastiera in %. Default 5 (Maiusc = ×2). */
  keyboardStep?: number
  labels?: Partial<ResizableLabels>
}

function siblingPanel(el: HTMLElement | null, dir: "previous" | "next") {
  let node = el ? (dir === "previous" ? el.previousElementSibling : el.nextElementSibling) : null
  while (node && !(node instanceof HTMLElement && node.dataset.slot === "resizable-panel"))
    node = dir === "previous" ? node.previousElementSibling : node.nextElementSibling
  return (node as HTMLElement | null)?.dataset.panelId ?? null
}

export function ResizableHandle({
  withHandle = false,
  disabled = false,
  keyboardStep = 5,
  labels,
  className,
  onPointerDown,
  onKeyDown,
  onDoubleClick,
  ...props
}: ResizableHandleProps) {
  const ctx = useGroup("ResizableHandle")
  const l = { ...resizableLabelsIt, ...labels }
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [prevId, setPrevId] = React.useState<string | null>(null)
  const [active, setActive] = React.useState(false)
  const horizontal = ctx.direction === "horizontal"

  React.useLayoutEffect(() => {
    setPrevId(siblingPanel(ref.current, "previous"))
  }, [ctx.version])

  const prev = prevId ? ctx.getPanel(prevId) : undefined
  const value = prevId ? (ctx.sizes[prevId] ?? 0) : 0
  const collapsed = !!prev?.collapsible && value <= (prev?.collapsedSize ?? 0) + EPS

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(e)
    if (e.defaultPrevented || disabled || e.button !== 0) return
    const before = siblingPanel(e.currentTarget, "previous")
    const group = ctx.groupRef.current
    if (!before || !group) return
    e.preventDefault()
    const target = e.currentTarget
    target.setPointerCapture(e.pointerId)
    const rect = group.getBoundingClientRect()
    const total = horizontal ? rect.width : rect.height
    const start = horizontal ? e.clientX : e.clientY
    const rtl = horizontal && getComputedStyle(group).direction === "rtl"
    const base = { ...ctx.sizes }
    setActive(true)
    ctx.setDragging(true)
    const prevCursor = document.body.style.cursor
    const prevSelect = document.body.style.userSelect
    document.body.style.cursor = horizontal ? "col-resize" : "row-resize"
    document.body.style.userSelect = "none"
    let frame = 0
    const move = (ev: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const px = (horizontal ? ev.clientX : ev.clientY) - start
        ctx.resizeAt(before, ((rtl ? -px : px) / Math.max(1, total)) * 100, base)
      })
    }
    const end = () => {
      cancelAnimationFrame(frame)
      target.removeEventListener("pointermove", move)
      target.removeEventListener("pointerup", end)
      target.removeEventListener("pointercancel", end)
      document.body.style.cursor = prevCursor
      document.body.style.userSelect = prevSelect
      setActive(false)
      ctx.setDragging(false)
      requestAnimationFrame(() => ctx.commit())
    }
    target.addEventListener("pointermove", move)
    target.addEventListener("pointerup", end)
    target.addEventListener("pointercancel", end)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || disabled || !prevId) return
    const step = keyboardStep * (e.shiftKey ? 2 : 1)
    const dec = horizontal ? "ArrowLeft" : "ArrowUp"
    const inc = horizontal ? "ArrowRight" : "ArrowDown"
    let delta: number | null = null
    if (e.key === dec) delta = -step
    else if (e.key === inc) delta = step
    else if (e.key === "Home") delta = -100
    else if (e.key === "End") delta = 100
    else if (e.key === "Enter" && prev?.collapsible) {
      // Invio apre/chiude il pannello precedente
      delta = collapsed ? Math.max(prev.defaultSize ?? prev.minSize, prev.minSize) - value : -(value - prev.collapsedSize)
    }
    if (delta === null) return
    e.preventDefault()
    ctx.resizeAt(prevId, delta)
    requestAnimationFrame(() => ctx.commit())
  }

  return (
    <div
      ref={ref}
      role="separator"
      tabIndex={disabled ? -1 : 0}
      aria-label={l.handle}
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-controls={prevId ?? undefined}
      aria-valuenow={Math.round(value)}
      aria-valuemin={Math.round(prev?.collapsible ? (prev?.collapsedSize ?? 0) : (prev?.minSize ?? 0))}
      aria-valuemax={Math.round(prev?.maxSize ?? 100)}
      aria-valuetext={l.valueText(value, collapsed)}
      aria-disabled={disabled || undefined}
      data-slot="resizable-handle"
      data-direction={ctx.direction}
      data-active={active ? "" : undefined}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
      onDoubleClick={(e) => {
        onDoubleClick?.(e)
        if (e.defaultPrevented || disabled) return
        ctx.reset()
      }}
      className={cn(
        "group/handle relative z-10 flex shrink-0 touch-none items-center justify-center outline-none select-none",
        "bg-border transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
        // Area di presa generosa, invisibile
        "after:absolute after:content-['']",
        horizontal ? "w-px cursor-col-resize after:inset-y-0 after:-inset-x-1.5" : "h-px cursor-row-resize after:inset-x-0 after:-inset-y-1.5",
        // Luce brand in hover, trascinamento e focus
        !disabled &&
          "hover:bg-brand/60 data-[active]:bg-brand data-[active]:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent),0_0_12px_color-mix(in_oklch,var(--brand)_45%,transparent)] focus-visible:bg-brand focus-visible:shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
        disabled && "cursor-default opacity-60",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div
          aria-hidden="true"
          className={cn(
            "relative z-10 flex items-center justify-center gap-[3px] rounded-full bg-card text-muted-foreground",
            "shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.6),0_1px_2px_rgb(0_0_0/0.06),0_4px_10px_-4px_rgb(0_0_0/0.15)] dark:bg-muted dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]",
            "transition-[transform,color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
            horizontal ? "h-7 w-3.5 flex-col" : "h-3.5 w-7 flex-row",
            "group-hover/handle:text-brand group-data-[active]/handle:scale-110 group-data-[active]/handle:text-brand motion-reduce:group-data-[active]/handle:scale-100",
            "group-focus-visible/handle:text-brand group-focus-visible/handle:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]"
          )}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-[3px] rounded-full bg-current" />
          ))}
        </div>
      )}
    </div>
  )
}
