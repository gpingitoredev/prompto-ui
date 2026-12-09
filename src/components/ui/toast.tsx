import * as React from "react"
import { createPortal } from "react-dom"
import { CircleCheckIcon, CircleXIcon, InfoIcon, Loader2Icon, TriangleAlertIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/* ───────────────────────── Store (fuori da React) ───────────────────────── */

export type ToastVariant = "default" | "success" | "error" | "warning" | "info" | "loading"

export type ToastAction = { label: string; onClick: () => void }

export interface ToastOptions {
  /** Id personalizzato: riusarlo aggiorna il toast esistente invece di crearne uno nuovo. */
  id?: string
  description?: React.ReactNode
  variant?: ToastVariant
  /** Bottone d'azione opzionale (es. "Annulla"). Cliccarlo chiude il toast. */
  action?: ToastAction
  /** Durata in ms prima della chiusura automatica. `Infinity` per restare aperto. Default: 4000 (dal Toaster). */
  duration?: number
  /** Mostra la "X" per chiudere. Default: true. */
  dismissible?: boolean
  onDismiss?: () => void
}

type ToastRecord = Omit<ToastOptions, "id"> & {
  id: string
  title: React.ReactNode
  variant: ToastVariant
  dismissed: boolean
  /** Incrementato a ogni aggiornamento per far ripartire il timer. */
  version: number
}

let toasts: ToastRecord[] = []
let counter = 0
const listeners = new Set<() => void>()

function emit() {
  toasts = [...toasts]
  for (const l of listeners) l()
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

const getSnapshot = () => toasts

function upsert(title: React.ReactNode, opts: ToastOptions = {}) {
  const id = opts.id ?? `toast-${++counter}`
  const existing = toasts.find((t) => t.id === id)
  if (existing) {
    toasts = toasts.map((t) =>
      t.id === id ? { ...t, ...opts, id, title, variant: opts.variant ?? t.variant, dismissed: false, version: t.version + 1 } : t
    )
  } else {
    toasts = [{ ...opts, id, title, variant: opts.variant ?? "default", dismissed: false, version: 0 }, ...toasts]
  }
  emit()
  return id
}

function dismiss(id?: string) {
  let changed = false
  toasts = toasts.map((t) => {
    if ((id === undefined || t.id === id) && !t.dismissed) {
      changed = true
      t.onDismiss?.()
      return { ...t, dismissed: true }
    }
    return t
  })
  if (!changed) return
  emit()
  // Rimozione definitiva dopo l'animazione di uscita
  window.setTimeout(() => {
    toasts = toasts.filter((t) => !(t.dismissed && (id === undefined || t.id === id)))
    emit()
  }, 220)
}

type PromiseMessages<T> = {
  loading: React.ReactNode
  success: React.ReactNode | ((data: T) => React.ReactNode)
  error: React.ReactNode | ((error: unknown) => React.ReactNode)
  description?: React.ReactNode
}

/**
 * Mostra una notifica. Ritorna l'id, utile per `toast.dismiss(id)` o per aggiornarla.
 * @example toast.success("Modifiche salvate", { description: "Il profilo è aggiornato." })
 */
export const toast = Object.assign((title: React.ReactNode, opts?: ToastOptions) => upsert(title, opts), {
  success: (title: React.ReactNode, opts?: Omit<ToastOptions, "variant">) => upsert(title, { ...opts, variant: "success" }),
  error: (title: React.ReactNode, opts?: Omit<ToastOptions, "variant">) => upsert(title, { ...opts, variant: "error" }),
  warning: (title: React.ReactNode, opts?: Omit<ToastOptions, "variant">) => upsert(title, { ...opts, variant: "warning" }),
  info: (title: React.ReactNode, opts?: Omit<ToastOptions, "variant">) => upsert(title, { ...opts, variant: "info" }),
  loading: (title: React.ReactNode, opts?: Omit<ToastOptions, "variant">) => upsert(title, { ...opts, variant: "loading" }),
  /** Toast di caricamento che diventa successo o errore all'esito della promise. */
  promise: <T,>(promise: Promise<T>, msgs: PromiseMessages<T>) => {
    const id = upsert(msgs.loading, { variant: "loading", description: msgs.description })
    promise.then(
      (data) => upsert(typeof msgs.success === "function" ? msgs.success(data) : msgs.success, { id, variant: "success", description: undefined }),
      (err) => upsert(typeof msgs.error === "function" ? msgs.error(err) : msgs.error, { id, variant: "error", description: undefined })
    )
    return promise
  },
  dismiss,
})

/* ───────────────────────── Toaster ───────────────────────── */

const CSS = `@keyframes prompto-toast-timer{from{transform:scaleX(1)}to{transform:scaleX(0)}}`

const GAP = 12
const PEEK = 10

export interface ToasterProps {
  /** Numero di toast visibili nella pila compatta. Default: 3. */
  visibleToasts?: number
  /** Durata predefinita in ms. Default: 4000. */
  duration?: number
  /** Mostra sempre la pila espansa. Default: false. */
  expand?: boolean
  className?: string
}

/** Monta una sola volta (es. nella radice dell'app). Le notifiche compaiono in basso a destra. */
export function Toaster({ visibleToasts = 3, duration = 4000, expand = false, className }: ToasterProps) {
  const list = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [heights, setHeights] = React.useState<Record<string, number>>({})
  const [hidden, setHidden] = React.useState(false)

  React.useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  const active = list.filter((t) => !t.dismissed)
  const expanded = expand || hovered || focused
  const paused = hovered || focused || hidden

  // Quando la pila si svuota, torna allo stato compatto
  React.useEffect(() => {
    if (list.length === 0) {
      setHovered(false)
      setFocused(false)
    }
  }, [list.length])

  const setHeight = React.useCallback((id: string, h: number) => {
    setHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }))
  }, [])

  if (typeof document === "undefined") return null

  const frontHeight = heights[active[0]?.id] ?? 0
  const shown = active.slice(0, visibleToasts)
  const stackHeight = expanded
    ? shown.reduce((sum, t) => sum + (heights[t.id] ?? 0), 0) + GAP * Math.max(0, shown.length - 1)
    : frontHeight + PEEK * Math.max(0, shown.length - 1)

  return createPortal(
    <section aria-label="Notifiche" aria-live="polite" data-slot="toaster">
      <style href="prompto-toast" precedence="prompto">{CSS}</style>
      <ol
        data-expanded={expanded ? "" : undefined}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false)
        }}
        style={{ height: list.length ? stackHeight : 0 }}
        className={cn(
          "fixed right-4 bottom-4 z-[100] w-[calc(100%-2rem)] transition-[height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] sm:right-6 sm:bottom-6 sm:w-[22rem]",
          // Area "ponte" fra i toast espansi per non perdere l'hover negli spazi
          "after:absolute after:inset-x-0 after:-top-4 after:h-4 after:content-['']",
          className
        )}
      >
        {list.map((t, i) => {
          // Posizione calcolata sui soli toast attivi che lo precedono: un toast in uscita resta dov'era
          const before = list.slice(0, i).filter((x) => !x.dismissed)
          const index = before.length
          const offset = before.reduce((sum, x) => sum + (heights[x.id] ?? 0) + GAP, 0)
          return (
            <ToastItem
              key={t.id}
              toast={t}
              index={index}
              expanded={expanded}
              offset={offset}
              frontHeight={frontHeight}
              visibleToasts={visibleToasts}
              paused={paused}
              defaultDuration={duration}
              onHeight={setHeight}
            />
          )
        })}
      </ol>
    </section>,
    document.body
  )
}

const icons: Record<Exclude<ToastVariant, "default">, React.ReactNode> = {
  success: <CircleCheckIcon className="text-success" />,
  error: <CircleXIcon className="text-destructive" />,
  warning: <TriangleAlertIcon className="text-warning" />,
  info: <InfoIcon className="text-brand" />,
  loading: <Loader2Icon className="animate-spin text-brand" />,
}

type ToastItemProps = {
  toast: ToastRecord
  index: number
  expanded: boolean
  offset: number
  frontHeight: number
  visibleToasts: number
  paused: boolean
  defaultDuration: number
  onHeight: (id: string, h: number) => void
}

function ToastItem({ toast: t, index, expanded, offset, frontHeight, visibleToasts, paused, defaultDuration, onHeight }: ToastItemProps) {
  const innerRef = React.useRef<HTMLDivElement>(null)
  const [entered, setEntered] = React.useState(false)
  const duration = t.variant === "loading" ? Infinity : (t.duration ?? defaultDuration)
  const remaining = React.useRef(duration)

  React.useEffect(() => {
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntered(true))
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [])

  // Misura l'altezza naturale del contenuto
  React.useLayoutEffect(() => {
    const node = innerRef.current
    if (!node) return
    const measure = () => onHeight(t.id, node.offsetHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(node)
    return () => ro.disconnect()
  }, [t.id, onHeight])

  // Riparte da capo quando il toast viene aggiornato (es. promise risolta)
  React.useEffect(() => {
    remaining.current = duration
  }, [t.version, duration])

  // Chiusura automatica, in pausa su hover/focus o con la scheda nascosta
  React.useEffect(() => {
    if (paused || t.dismissed || !Number.isFinite(remaining.current)) return
    const start = Date.now()
    const timer = window.setTimeout(() => dismiss(t.id), remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current -= Date.now() - start
    }
  }, [paused, t.dismissed, t.id, t.version, duration])

  const isFront = index === 0
  const hiddenInStack = index >= visibleToasts

  let style: React.CSSProperties
  if (!entered) {
    style = { translate: "0 100%", scale: "1", opacity: 0 }
  } else if (expanded) {
    style = { translate: `0 -${offset}px`, scale: "1", opacity: hiddenInStack ? 0 : 1 }
  } else {
    style = {
      translate: `0 -${index * PEEK}px`,
      scale: String(1 - index * 0.05),
      opacity: hiddenInStack ? 0 : 1,
      height: isFront || !frontHeight ? undefined : frontHeight,
    }
  }
  if (t.dismissed) {
    // Uscita: dissolvenza con leggero rimpicciolimento sul posto
    style = { ...style, opacity: 0, scale: String(Number(style.scale ?? 1) - 0.04) }
  }

  const contentVisible = expanded || isFront || t.dismissed

  return (
    <li
      role={t.variant === "error" ? "alert" : "status"}
      aria-atomic="true"
      data-slot="toast"
      data-variant={t.variant}
      data-front={isFront ? "" : undefined}
      data-dismissed={t.dismissed ? "" : undefined}
      style={{ ...style, zIndex: 100 - Math.max(index, 0) }}
      className={cn(
        "group/toast absolute right-0 bottom-0 w-full origin-bottom overflow-hidden rounded-2xl bg-popover text-popover-foreground",
        "shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.9),0_2px_4px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_12px_32px_-12px_rgb(0_0_0/0.5)]",
        "transition-[translate,scale,opacity,height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        (hiddenInStack || t.dismissed) && "pointer-events-none"
      )}
    >
      <div
        ref={innerRef}
        className={cn(
          "flex items-start gap-3 p-3.5 pr-10 transition-opacity duration-200",
          !t.dismissible && t.dismissible !== undefined && "pr-4",
          contentVisible ? "opacity-100" : "opacity-0"
        )}
      >
        {t.variant !== "default" && (
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-[10px] ring-1 ring-inset [&_svg]:size-4",
              t.variant === "success" && "bg-success/10 ring-success/20",
              t.variant === "error" && "bg-destructive/10 ring-destructive/20",
              t.variant === "warning" && "bg-warning/15 ring-warning/30",
              (t.variant === "info" || t.variant === "loading") && "bg-brand/10 ring-brand/20"
            )}
            aria-hidden="true"
          >
            {icons[t.variant]}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-[3px]">
          <div className="text-sm leading-5 font-semibold tracking-[-0.01em]">{t.title}</div>
          {t.description && <div className="text-sm leading-5 text-muted-foreground">{t.description}</div>}
        </div>
        {t.action && (
          <button
            type="button"
            onClick={() => {
              t.action?.onClick()
              dismiss(t.id)
            }}
            className={buttonVariants({ size: "sm", className: "-my-0.5 h-7 shrink-0 self-center px-2.5 text-xs" })}
          >
            {t.action.label}
          </button>
        )}
      </div>
      {/* Filo di tempo rimanente: si ferma insieme al timer (hover, focus, scheda nascosta) */}
      {Number.isFinite(duration) && !t.dismissed && (
        <span
          key={t.version}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left opacity-60 motion-reduce:hidden",
            t.variant === "success" ? "bg-success" : t.variant === "error" ? "bg-destructive" : t.variant === "warning" ? "bg-warning" : "bg-brand",
            !contentVisible && "invisible"
          )}
          style={{ animation: `prompto-toast-timer ${duration}ms linear forwards`, animationPlayState: paused ? "paused" : "running" }}
        />
      )}
      {t.dismissible !== false && (
        <button
          type="button"
          aria-label="Chiudi notifica"
          onClick={() => dismiss(t.id)}
          className={cn(
            "absolute top-3 right-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground outline-none motion-safe:active:scale-[0.97]",
            "opacity-0 transition-[opacity,background-color,color,transform] duration-150 group-hover/toast:opacity-100 hover:bg-accent hover:text-foreground",
            "focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-brand/25 [@media(hover:none)]:opacity-100",
            !contentVisible && "invisible"
          )}
        >
          <XIcon className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </li>
  )
}
