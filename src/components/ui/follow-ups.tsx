import * as React from "react"
import { ArrowRight, CornerDownRight, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export interface FollowUpItem {
  id: string
  label: string
  /** Icona opzionale al posto della freccia iniziale */
  icon?: React.ReactNode
}

export interface FollowUpsLabels {
  /** Titolo sopra l'elenco */
  title: string
  /** aria-label di ogni voce */
  ask: (question: string) => string
}

export const followUpsLabelsIt: FollowUpsLabels = {
  title: "Approfondisci",
  ask: (q) => `Chiedi: ${q}`,
}

const CSS = `
@keyframes prompto-followup-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){[data-slot=follow-ups] li{animation:none!important}}
`

export interface FollowUpsProps extends Omit<React.ComponentProps<"nav">, "onSelect"> {
  items: (string | FollowUpItem)[]
  onSelect?: (item: FollowUpItem) => void
  /** Ritardo fra una voce e la successiva in ms. Default 70 */
  stagger?: number
  /** Nasconde il titolo */
  hideTitle?: boolean
  /** "list": elenco verticale (default). "chips": pillole affiancate */
  variant?: "list" | "chips"
  labels?: Partial<FollowUpsLabels>
}

export function FollowUps({ items, onSelect, stagger = 70, hideTitle, variant = "list", labels: labelsProp, className, ...props }: FollowUpsProps) {
  const labels = { ...followUpsLabelsIt, ...labelsProp }
  const titleId = React.useId()
  const listRef = React.useRef<HTMLUListElement>(null)
  const list = items.map((it, i) => (typeof it === "string" ? { id: `fu-${i}`, label: it } : it))

  // Frecce su/giù fra le voci
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return
    const btns = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    e.preventDefault()
    const forward = e.key === "ArrowDown" || e.key === "ArrowRight"
    const next = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : (i + (forward ? 1 : -1) + btns.length) % btns.length
    btns[next]?.focus()
  }

  if (!list.length) return null

  return (
    <nav data-slot="follow-ups" aria-labelledby={hideTitle ? undefined : titleId} aria-label={hideTitle ? labels.title : undefined} className={cn("w-full", className)} {...props}>
      <style href="prompto-follow-ups" precedence="prompto">
        {CSS}
      </style>
      {!hideTitle && (
        <h3 id={titleId} className={cn("flex items-center gap-1.5 font-display text-[13px] font-semibold tracking-[-0.01em] text-foreground", variant === "chips" ? "mb-2.5" : "mb-1.5")}>
          <Sparkles aria-hidden className="size-3.5 text-brand" />
          {labels.title}
        </h3>
      )}
      {variant === "chips" ? (
        <ul ref={listRef} onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
          {list.map((item, i) => (
            <li key={item.id} style={{ animation: `prompto-followup-in 380ms cubic-bezier(.2,.8,.2,1) ${i * stagger}ms both` }}>
              <button
                type="button"
                aria-label={labels.ask(item.label)}
                onClick={() => onSelect?.(item)}
                className={cn(
                  "group/fu inline-flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-full bg-card py-1.5 pr-3.5 pl-3 text-left text-[13px] leading-snug font-medium text-foreground/85 outline-none",
                  "shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/25 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]",
                  "transition-[background-color,color,box-shadow,transform] duration-150 ease-out hover:bg-brand/[0.06] hover:text-foreground hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_1px_2px_rgb(0_0_0/0.05)]",
                  "dark:hover:bg-brand/15 dark:hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,var(--input))]",
                  "focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
                )}
              >
                <span aria-hidden className="flex shrink-0 text-brand/80 transition-colors group-hover/fu:text-brand [&_svg]:size-3.5">
                  {item.icon ?? <CornerDownRight />}
                </span>
                <span className="min-w-0">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul ref={listRef} onKeyDown={onKeyDown} className="flex flex-col">
          {list.map((item, i) => (
            <li
              key={item.id}
              className="border-t border-border/70 first:border-t-0"
              style={{ animation: `prompto-followup-in 380ms cubic-bezier(.2,.8,.2,1) ${i * stagger}ms both` }}
            >
              <button
                type="button"
                aria-label={labels.ask(item.label)}
                onClick={() => onSelect?.(item)}
                className={cn(
                  "group/fu -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-2.5 rounded-[10px] px-2 py-2 text-left text-sm text-foreground/85 outline-none",
                  "transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground",
                  "focus-visible:bg-accent focus-visible:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20",
                  "motion-safe:active:scale-[0.99]"
                )}
              >
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 group-hover/fu:bg-brand/10 group-hover/fu:text-brand group-focus-visible/fu:bg-brand/10 group-focus-visible/fu:text-brand [&_svg]:size-3.5"
                >
                  {item.icon ?? <CornerDownRight />}
                </span>
                <span className="min-w-0 flex-1 leading-snug">{item.label}</span>
                <span
                  aria-hidden
                  className="flex size-6 shrink-0 -translate-x-1 items-center justify-center rounded-full bg-brand text-brand-foreground opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_2px_8px_-2px_var(--brand)] transition-[opacity,transform] duration-200 ease-out group-hover/fu:translate-x-0 group-hover/fu:opacity-100 group-focus-visible/fu:translate-x-0 group-focus-visible/fu:opacity-100 motion-reduce:transition-none"
                >
                  <ArrowRight className="size-3.5" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </nav>
  )
}
