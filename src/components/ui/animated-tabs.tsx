import * as React from "react"
import { cn } from "@/lib/utils"

const CSS = `@keyframes prompto-tab-panel{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}`

type Variant = "pill" | "underline"
type Ctx = { value: string; setValue: (v: string) => void; id: string; variant: Variant }
const AnimatedTabsContext = React.createContext<Ctx | null>(null)
function useAnimatedTabs() {
  const c = React.useContext(AnimatedTabsContext)
  if (!c) throw new Error("I componenti AnimatedTabs vanno usati dentro <AnimatedTabs>")
  return c
}

export interface AnimatedTabsProps extends React.ComponentProps<"div"> {
  defaultValue: string
  value?: string
  onValueChange?: (v: string) => void
  /** pill: sfondo che scivola sotto il tab attivo · underline: sottolineatura violet. */
  variant?: Variant
}

export function AnimatedTabs({ defaultValue, value, onValueChange, variant = "pill", className, ...props }: AnimatedTabsProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const id = React.useId()
  const current = value ?? internal
  const setValue = React.useCallback(
    (v: string) => {
      if (value === undefined) setInternal(v)
      onValueChange?.(v)
    },
    [value, onValueChange]
  )
  return (
    <AnimatedTabsContext.Provider value={{ value: current, setValue, id, variant }}>
      <style href="prompto-animated-tabs" precedence="prompto">{CSS}</style>
      <div data-slot="animated-tabs" data-variant={variant} className={cn("flex flex-col gap-3", className)} {...props} />
    </AnimatedTabsContext.Provider>
  )
}

export function AnimatedTabsList({ className, children, onKeyDown, ...props }: React.ComponentProps<"div">) {
  const t = useAnimatedTabs()
  const listRef = React.useRef<HTMLDivElement>(null)
  const indicatorRef = React.useRef<HTMLSpanElement>(null)
  const ready = React.useRef(false)

  const measure = React.useCallback(() => {
    const list = listRef.current
    const ind = indicatorRef.current
    if (!list || !ind) return
    const active = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (!active) {
      ind.style.opacity = "0"
      return
    }
    const underline = t.variant === "underline"
    const inset = underline ? 12 : 0
    ind.style.width = `${active.offsetWidth - inset * 2}px`
    ind.style.height = underline ? "" : `${active.offsetHeight}px`
    ind.style.transform = `translate3d(${active.offsetLeft + inset}px, ${underline ? 0 : active.offsetTop}px, 0)`
    ind.style.opacity = "1"
    if (!ready.current) {
      // Prima misura: niente transizione, l'indicatore compare già al suo posto.
      ready.current = true
      requestAnimationFrame(() => ind.setAttribute("data-ready", ""))
    }
  }, [t.variant])

  React.useLayoutEffect(measure, [measure, t.value])

  React.useEffect(() => {
    const list = listRef.current
    if (!list) return
    const ro = new ResizeObserver(() => measure())
    ro.observe(list)
    list.querySelectorAll('[role="tab"]').forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }, [measure])

  const underline = t.variant === "underline"
  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation="horizontal"
      data-slot="animated-tabs-list"
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return
        const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
        const i = tabs.indexOf(document.activeElement as HTMLButtonElement)
        const next =
          e.key === "Home" ? tabs[0] : e.key === "End" ? tabs.at(-1) : tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]
        e.preventDefault()
        next?.focus()
        next?.click()
      }}
      className={cn(
        "relative isolate inline-flex w-fit items-center text-muted-foreground",
        underline ? "h-11 max-w-full gap-1 overflow-x-auto overscroll-x-contain shadow-[inset_0_-1px_0_var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "h-10 gap-0.5 rounded-xl bg-muted/80 p-1 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] dark:bg-input/25",
        className
      )}
      {...props}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        data-slot="animated-tabs-indicator"
        className={cn(
          "pointer-events-none absolute left-0 -z-10 opacity-0",
          "data-ready:transition-[transform,width,height,opacity] data-ready:duration-300 data-ready:ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none!",
          underline
            ? "bottom-0 h-0.5 rounded-full bg-brand shadow-[0_0_12px_0] shadow-brand/60"
            : "top-0 rounded-[9px] bg-card bg-[linear-gradient(to_bottom,rgb(255_255_255/0.9),transparent_70%)] shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.9),0_1px_2px_rgb(0_0_0/0.06),0_4px_12px_-6px_rgb(0_0_0/0.14)] dark:bg-input/50 dark:bg-[linear-gradient(to_bottom,rgb(255_255_255/0.06),transparent_70%)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_8px_-2px_rgb(0_0_0/0.5)]"
        )}
      />
      {children}
    </div>
  )
}

export function AnimatedTabsTrigger({ value, className, ...props }: React.ComponentProps<"button"> & { value: string }) {
  const t = useAnimatedTabs()
  const active = t.value === value
  return (
    <button
      type="button"
      role="tab"
      data-slot="animated-tabs-trigger"
      data-state={active ? "active" : "inactive"}
      id={`${t.id}-tab-${value}`}
      aria-selected={active}
      aria-controls={`${t.id}-panel-${value}`}
      tabIndex={active ? 0 : -1}
      onClick={() => t.setValue(value)}
      className={cn(
        "relative inline-flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-3 text-sm font-semibold whitespace-nowrap outline-none",
        "transition-[color,transform] duration-200 ease-out hover:text-foreground/90 data-[state=active]:text-foreground motion-safe:active:scale-[0.97]",
        "[&_svg]:transition-colors [&_svg]:duration-200 data-[state=active]:[&_svg]:text-brand",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        t.variant === "underline" && "h-9 rounded-lg hover:bg-accent/60 data-[state=active]:hover:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export function AnimatedTabsContent({ value, className, ...props }: React.ComponentProps<"div"> & { value: string }) {
  const t = useAnimatedTabs()
  if (t.value !== value) return null
  return (
    <div
      role="tabpanel"
      data-slot="animated-tabs-content"
      id={`${t.id}-panel-${value}`}
      aria-labelledby={`${t.id}-tab-${value}`}
      tabIndex={0}
      className={cn(
        "flex-1 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-brand/25",
        "motion-safe:animate-[prompto-tab-panel_260ms_cubic-bezier(0.32,0.72,0,1)]",
        className
      )}
      {...props}
    />
  )
}
