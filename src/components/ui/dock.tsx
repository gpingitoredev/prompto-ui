import * as React from "react"
import { cn } from "@/lib/utils"

const REDUCED = "(prefers-reduced-motion: reduce)"
function useReducedMotion() {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(REDUCED)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia(REDUCED).matches,
    () => false
  )
}

type DockCtx = { register: (el: HTMLElement | null) => void; size: number }
const DockContext = React.createContext<DockCtx | null>(null)

export interface DockProps extends React.ComponentProps<"div"> {
  /** Lato delle icone a riposo in px (default 40). */
  iconSize?: number
  /** Lato massimo dell'icona sotto il puntatore in px (default 64). */
  magnification?: number
  /** Raggio d'influenza del puntatore in px (default 140). */
  distance?: number
}

/**
 * Barra di icone in stile macOS: le icone vicine al puntatore si ingrandiscono con una curva morbida
 * (coseno) e una molla smorzata calcolata in requestAnimationFrame. Tastiera: Tab o frecce.
 */
export function Dock({
  iconSize = 40,
  magnification = 64,
  distance = 140,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: DockProps) {
  const items = React.useRef(new Set<HTMLElement>())
  const sizes = React.useRef(new WeakMap<HTMLElement, number>())
  const pointer = React.useRef<number | null>(null)
  const raf = React.useRef(0)
  const reduced = useReducedMotion()

  const register = React.useCallback(
    (el: HTMLElement | null) => {
      if (!el) return
      items.current.add(el)
      el.style.width = el.style.height = `${iconSize}px`
    },
    [iconSize]
  )

  const loop = React.useCallback(() => {
    let moving = false
    for (const el of items.current) {
      if (!el.isConnected) {
        items.current.delete(el)
        continue
      }
      const r = el.getBoundingClientRect()
      const d = pointer.current === null ? Infinity : Math.abs(pointer.current - (r.left + r.width / 2))
      const k = d < distance ? (1 + Math.cos((Math.PI * d) / distance)) / 2 : 0
      const target = iconSize + (magnification - iconSize) * k
      const cur = sizes.current.get(el) ?? iconSize
      const next = cur + (target - cur) * 0.22
      const settled = Math.abs(target - next) < 0.15
      const value = settled ? target : next
      sizes.current.set(el, value)
      el.style.width = el.style.height = `${value}px`
      if (!settled) moving = true
    }
    raf.current = moving ? requestAnimationFrame(loop) : 0
  }, [distance, iconSize, magnification])

  const kick = () => {
    if (reduced || raf.current) return
    raf.current = requestAnimationFrame(loop)
  }

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  return (
    <DockContext.Provider value={{ register, size: iconSize }}>
      <div
        role="toolbar"
        aria-orientation="horizontal"
        data-slot="dock"
        onPointerMove={(e) => {
          onPointerMove?.(e)
          if (e.pointerType !== "mouse") return
          pointer.current = e.clientX
          kick()
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          pointer.current = null
          kick()
        }}
        onFocus={(e) => {
          onFocus?.(e)
          // Con la tastiera l'icona a fuoco si ingrandisce come sotto il puntatore.
          if (!e.target.matches(":focus-visible")) return
          const r = e.target.getBoundingClientRect()
          pointer.current = r.left + r.width / 2
          kick()
        }}
        onBlur={(e) => {
          onBlur?.(e)
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            pointer.current = null
            kick()
          }
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return
          const list = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-slot="dock-item"]'))
          const i = list.indexOf(document.activeElement as HTMLElement)
          const next =
            e.key === "Home" ? list[0] : e.key === "End" ? list.at(-1) : list[(i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length]
          e.preventDefault()
          next?.focus()
        }}
        className={cn(
          "mx-auto flex w-max items-end gap-2 rounded-[24px] bg-card/75 p-2 backdrop-blur-xl supports-backdrop-filter:bg-card/60 shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.04),0_16px_44px_-14px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]",
          className
        )}
        style={{ height: iconSize + 16 }}
        {...props}
      >
        {children}
      </div>
    </DockContext.Provider>
  )
}

export interface DockItemProps extends Omit<React.ComponentProps<"a">, "ref"> {
  /** Etichetta mostrata nel tooltip e usata come nome accessibile. */
  label: string
  /** Segna l'app come aperta con un punto violet sotto l'icona. */
  active?: boolean
}

/** Elemento della dock: un link se ha `href`, altrimenti un pulsante. */
export function DockItem({ label, active, href, className, children, onClick, ...props }: DockItemProps) {
  const ctx = React.useContext(DockContext)
  if (!ctx) throw new Error("DockItem va usato dentro <Dock>")
  const Comp = href ? "a" : "button"
  return (
    <div className="group/dock relative flex flex-col items-center">
      <Comp
        ref={ctx.register as React.Ref<never>}
        data-slot="dock-item"
        aria-label={label}
        aria-current={active ? "page" : undefined}
        href={href}
        type={href ? undefined : "button"}
        onClick={onClick as React.MouseEventHandler<never>}
        className={cn(
          "grid aspect-square cursor-pointer place-items-center rounded-[30%] bg-card text-foreground outline-none",
          "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.6),transparent_60%)] shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.8),0_1px_2px_rgb(0_0_0/0.06),0_4px_10px_-4px_rgb(0_0_0/0.12)]",
          "dark:bg-input/40 dark:bg-[linear-gradient(to_bottom,rgb(255_255_255/0.06),transparent_60%)] dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.08)]",
          "transition-[background-color,color,transform,box-shadow] duration-150 ease-out hover:bg-accent hover:text-brand focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.94]",
          "aria-[current=page]:text-brand aria-[current=page]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.8),0_1px_2px_rgb(0_0_0/0.06),0_6px_14px_-6px_color-mix(in_oklch,var(--brand)_45%,transparent)]",
          "dark:aria-[current=page]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,var(--input)),inset_0_1px_0_rgb(255_255_255/0.1),0_6px_14px_-6px_color-mix(in_oklch,var(--brand)_60%,transparent)]",
          "[&_svg]:pointer-events-none [&_svg]:size-[45%] [&_svg]:shrink-0",
          className
        )}
        style={{ width: ctx.size, height: ctx.size }}
        {...(props as object)}
      >
        {children}
      </Comp>
      <span
        className={cn(
          "pointer-events-none absolute bottom-full mb-2.5 rounded-lg bg-popover px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-popover-foreground shadow-[0_0_0_1px_var(--border),0_4px_8px_-2px_rgb(0_0_0/0.08),0_12px_28px_-10px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
          "translate-y-1 opacity-0 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
          "group-hover/dock:translate-y-0 group-hover/dock:opacity-100 group-has-[:focus-visible]/dock:translate-y-0 group-has-[:focus-visible]/dock:opacity-100"
        )}
        aria-hidden="true"
      >
        {label}
      </span>
      {active && <span aria-hidden="true" className="absolute -bottom-1.5 size-1 rounded-full bg-brand shadow-[0_0_6px_var(--brand)]" />}
    </div>
  )
}

/** Separatore verticale tra gruppi di icone. */
export function DockSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" aria-orientation="vertical" data-slot="dock-separator" className={cn("mx-1 h-[60%] w-px self-center rounded-full bg-border", className)} {...props} />
}
