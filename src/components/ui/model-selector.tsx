import * as React from "react"
import { createPortal } from "react-dom"
import { Check, ChevronsUpDown, Coins, Sparkles, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

export type ModelBadge = "fast" | "capable" | "cheap"

export interface Model {
  id: string
  name: string
  description?: string
  badge?: ModelBadge
  /** Velocità da 1 a 5 */
  speed?: number
  /** Costo da 1 (economico) a 5 */
  cost?: number
  icon?: React.ReactNode
  disabled?: boolean
}

export interface ModelSelectorLabels {
  /** Testo del trigger quando nessun modello è selezionato */
  placeholder: string
  /** aria-label del trigger/lista e titolo del pannello */
  model: string
  /** Etichette dei badge */
  badges: Record<ModelBadge, string>
  speed: string
  cost: string
  /** aria-label dei misuratori: "Velocità: 3 su 5" */
  meter: (label: string, value: number, max: number) => string
}

export const modelSelectorLabelsIt: ModelSelectorLabels = {
  placeholder: "Scegli un modello",
  model: "Modello",
  badges: { fast: "Veloce", capable: "Più capace", cheap: "Economico" },
  speed: "Velocità",
  cost: "Costo",
  meter: (label, value, max) => `${label}: ${value} su ${max}`,
}

const badgeMeta: Record<ModelBadge, { icon: typeof Zap; className: string }> = {
  fast: { icon: Zap, className: "bg-muted text-foreground/80" },
  capable: { icon: Sparkles, className: "bg-brand/12 text-brand" },
  cheap: { icon: Coins, className: "bg-success/12 text-success" },
}

export function ModelBadgeTag({ badge, className, labels }: { badge: ModelBadge; className?: string; labels?: Partial<Pick<ModelSelectorLabels, "badges">> }) {
  const b = badgeMeta[badge]
  const text = { ...modelSelectorLabelsIt.badges, ...labels?.badges }[badge]
  const Icon = b.icon
  return (
    <span className={cn("inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-1.5 text-[11px] font-medium", b.className, className)}>
      <Icon className="size-3" />
      {text}
    </span>
  )
}

function Meter({ label, value, max = 5, format }: { label: string; value: number; max?: number; format: ModelSelectorLabels["meter"] }) {
  return (
    <span className="flex items-center gap-1.5" role="img" aria-label={format(label, value, max)}>
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} style={{ height: 4 + i * 1.5 }} className={cn("w-[3px] rounded-full", i < value ? "bg-foreground/75" : "bg-foreground/12")} />
        ))}
      </span>
    </span>
  )
}

export interface ModelSelectorProps {
  models: Model[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  placeholder?: string
  disabled?: boolean
  /** Variante del pulsante: "outline" (default) o "ghost" per barre compatte */
  variant?: "outline" | "ghost"
  className?: string
  /** Larghezza del pannello in px (default 340) */
  contentWidth?: number
  /** Sovrascrive le etichette del trigger e della lista (ha la precedenza su `labels.model`) */
  "aria-label"?: string
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<ModelSelectorLabels>
}

export function ModelSelector({
  models,
  value: valueProp,
  defaultValue,
  onValueChange,
  placeholder: placeholderProp,
  labels,
  disabled,
  variant = "outline",
  className,
  contentWidth = 340,
  "aria-label": ariaLabelProp,
}: ModelSelectorProps) {
  const l: ModelSelectorLabels = { ...modelSelectorLabelsIt, ...labels, badges: { ...modelSelectorLabelsIt.badges, ...labels?.badges } }
  const placeholder = placeholderProp ?? l.placeholder
  const ariaLabel = ariaLabelProp ?? l.model
  const [inner, setInner] = React.useState(defaultValue ?? models[0]?.id)
  const value = valueProp ?? inner
  const current = models.find((m) => m.id === value)
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const [pos, setPos] = React.useState<{ top: number; left: number; origin: "top" | "bottom" } | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()

  const enabled = models.map((m, i) => (m.disabled ? -1 : i)).filter((i) => i >= 0)

  const close = (focus = true) => {
    setOpen(false)
    if (focus) triggerRef.current?.focus()
  }
  const choose = (i: number) => {
    const m = models[i]
    if (!m || m.disabled) return
    setInner(m.id)
    onValueChange?.(m.id)
    close()
  }
  const move = (dir: 1 | -1) => {
    const at = enabled.indexOf(active)
    setActive(enabled[(at + dir + enabled.length) % enabled.length] ?? 0)
  }

  React.useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = triggerRef.current?.getBoundingClientRect()
      if (!r) return
      const h = listRef.current?.offsetHeight ?? 300
      const below = window.innerHeight - r.bottom
      const up = below < h + 12 && r.top > below
      const w = Math.min(contentWidth, window.innerWidth - 16)
      setPos({ top: up ? r.top - h - 6 : r.bottom + 6, left: Math.min(Math.max(8, r.left), window.innerWidth - w - 8), origin: up ? "bottom" : "top" })
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, contentWidth])

  React.useEffect(() => {
    if (!open) return
    const sel = models.findIndex((m) => m.id === value)
    setActive(sel >= 0 ? sel : (enabled[0] ?? 0))
    listRef.current?.focus({ preventScroll: true })
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!listRef.current?.contains(t) && !triggerRef.current?.contains(t)) close(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-slot="model-selector"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${ariaLabel}: ${current?.name ?? placeholder}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            setOpen(true)
          }
        }}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium transition-all outline-none",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          variant === "outline" && "border bg-background shadow-xs hover:bg-accent dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
          variant === "ghost" && "hover:bg-accent",
          open && "bg-accent",
          className
        )}
      >
        {current?.icon && <span className="flex [&_svg]:size-4">{current.icon}</span>}
        <span className={cn("truncate", !current && "text-muted-foreground")}>{current?.name ?? placeholder}</span>
        <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" />
      </button>
      {open &&
        createPortal(
          <div
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={ariaLabel}
            aria-activedescendant={`${id}-opt-${active}`}
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: Math.min(contentWidth, typeof window !== "undefined" ? window.innerWidth - 16 : contentWidth) }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                move(1)
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                move(-1)
              } else if (e.key === "Home") {
                e.preventDefault()
                setActive(enabled[0] ?? 0)
              } else if (e.key === "End") {
                e.preventDefault()
                setActive(enabled[enabled.length - 1] ?? 0)
              } else if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                choose(active)
              } else if (e.key === "Escape") {
                e.preventDefault()
                close()
              } else if (e.key === "Tab") {
                close(false)
              }
            }}
            className={cn(
              "fixed z-50 max-h-[min(420px,70vh)] overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground outline-none",
              "shadow-[0_16px_40px_-12px_rgb(0_0_0/0.22),0_2px_6px_rgb(0_0_0/0.05)]",
              pos ? "motion-safe:animate-in" : "invisible",
              pos?.origin === "bottom" ? "origin-bottom" : "origin-top"
            )}
          >
            <p className="px-2.5 pt-1.5 pb-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">{ariaLabel}</p>
            {models.map((m, i) => {
              const selected = m.id === value
              return (
                <div
                  key={m.id}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={m.disabled || undefined}
                  onPointerMove={() => !m.disabled && setActive(i)}
                  onClick={() => choose(i)}
                  className={cn(
                    "relative flex cursor-pointer gap-3 rounded-lg px-2.5 py-2.5 transition-colors",
                    i === active && "bg-accent",
                    m.disabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  {m.icon && (
                    <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background [&_svg]:size-4 dark:bg-input/30", selected && "border-brand/30 text-brand")}>
                      {m.icon}
                    </span>
                  )}
                  <span className="grid min-w-0 flex-1 gap-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{m.name}</span>
                      {m.badge && <ModelBadgeTag badge={m.badge} labels={l} />}
                    </span>
                    {m.description && <span className="text-xs leading-5 text-muted-foreground">{m.description}</span>}
                    {(m.speed !== undefined || m.cost !== undefined) && (
                      <span className="mt-0.5 flex items-center gap-4">
                        {m.speed !== undefined && <Meter label={l.speed} value={m.speed} format={l.meter} />}
                        {m.cost !== undefined && <Meter label={l.cost} value={m.cost} format={l.meter} />}
                      </span>
                    )}
                  </span>
                  <Check className={cn("mt-1 size-4 shrink-0 text-brand", !selected && "invisible")} />
                </div>
              )
            })}
          </div>,
          document.body
        )}
    </>
  )
}
