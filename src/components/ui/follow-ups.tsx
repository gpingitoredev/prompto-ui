import * as React from "react"
import { ArrowRight, CornerDownRight } from "lucide-react"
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
  labels?: Partial<FollowUpsLabels>
}

export function FollowUps({ items, onSelect, stagger = 70, hideTitle, labels: labelsProp, className, ...props }: FollowUpsProps) {
  const labels = { ...followUpsLabelsIt, ...labelsProp }
  const titleId = React.useId()
  const listRef = React.useRef<HTMLUListElement>(null)
  const list = items.map((it, i) => (typeof it === "string" ? { id: `fu-${i}`, label: it } : it))

  // Frecce su/giù fra le voci
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return
    const btns = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    e.preventDefault()
    const next = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length
    btns[next]?.focus()
  }

  if (!list.length) return null

  return (
    <nav data-slot="follow-ups" aria-labelledby={hideTitle ? undefined : titleId} aria-label={hideTitle ? labels.title : undefined} className={cn("w-full", className)} {...props}>
      <style href="prompto-follow-ups" precedence="prompto">
        {CSS}
      </style>
      {!hideTitle && (
        <h3 id={titleId} className="mb-1.5 font-display text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {labels.title}
        </h3>
      )}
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
                "group/fu -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-[10px] px-2 py-2.5 text-left text-sm text-foreground/85 outline-none",
                "transition-[background-color,color] duration-150 hover:bg-accent hover:text-foreground",
                "focus-visible:bg-accent focus-visible:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20",
                "motion-safe:active:scale-[0.99]"
              )}
            >
              <span aria-hidden className="flex size-5 shrink-0 items-center justify-center text-muted-foreground transition-colors group-hover/fu:text-brand group-focus-visible/fu:text-brand [&_svg]:size-4">
                {item.icon ?? <CornerDownRight />}
              </span>
              <span className="min-w-0 flex-1 leading-snug">{item.label}</span>
              <ArrowRight
                aria-hidden
                className="size-4 shrink-0 -translate-x-1 text-brand opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover/fu:translate-x-0 group-hover/fu:opacity-100 group-focus-visible/fu:translate-x-0 group-focus-visible/fu:opacity-100 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
