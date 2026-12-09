import * as React from "react"
import { Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface KanbanCardData {
  id: string
  title: string
  description?: string
  tags?: string[]
  /** Iniziali o nome breve dell'assegnatario. */
  assignee?: string
  priority?: "alta" | "media" | "bassa"
  /** Testo libero in basso a destra (es. scadenza). */
  meta?: string
}

export interface KanbanColumnData {
  id: string
  title: string
  cards: KanbanCardData[]
  /** Limite di card (WIP): oltre il limite il contatore diventa di avviso. */
  limit?: number
}

export interface KanbanProps extends Omit<React.ComponentProps<"div">, "children"> {
  columns?: KanbanColumnData[]
  defaultColumns?: KanbanColumnData[]
  onColumnsChange?: (columns: KanbanColumnData[]) => void
  /** Personalizza il contenuto della card. */
  renderCard?: (card: KanbanCardData) => React.ReactNode
  /** Mostra il pulsante "Aggiungi card" in fondo a ogni colonna. */
  allowAdd?: boolean
  /** Crea la card a partire dal titolo (default: id casuale). */
  createCard?: (title: string, columnId: string) => KanbanCardData
}

type DropTarget = { columnId: string; index: number }
type Grabbed = { id: string; snapshot: KanbanColumnData[] }

function locate(columns: KanbanColumnData[], id: string) {
  for (let c = 0; c < columns.length; c++) {
    const i = columns[c].cards.findIndex((card) => card.id === id)
    if (i !== -1) return { c, i }
  }
  return null
}

function moveCard(columns: KanbanColumnData[], id: string, toColumnId: string, toIndex: number) {
  const from = locate(columns, id)
  if (!from) return columns
  const card = columns[from.c].cards[from.i]
  const without = columns.map((col, ci) => (ci === from.c ? { ...col, cards: col.cards.filter((x) => x.id !== id) } : col))
  return without.map((col) => {
    if (col.id !== toColumnId) return col
    const cards = [...col.cards]
    cards.splice(Math.max(0, Math.min(toIndex, cards.length)), 0, card)
    return { ...col, cards }
  })
}

const priorityStyle = {
  alta: { label: "Alta", dot: "bg-destructive" },
  media: { label: "Media", dot: "bg-warning" },
  bassa: { label: "Bassa", dot: "bg-muted-foreground/50" },
} as const

function DefaultCard({ card }: { card: KanbanCardData }) {
  return (
    <>
      {card.tags && card.tags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {card.tags.map((t) => (
            <span key={t} className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground dark:bg-input/40">
              {t}
            </span>
          ))}
        </div>
      )}
      <p className="text-sm leading-snug font-medium">{card.title}</p>
      {card.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{card.description}</p>}
      {(card.priority || card.assignee || card.meta) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          {card.priority && (
            <span className="inline-flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", priorityStyle[card.priority].dot)} aria-hidden />
              {priorityStyle[card.priority].label}
            </span>
          )}
          {card.meta && <span className="tabular-nums">{card.meta}</span>}
          {card.assignee && (
            <span
              title={card.assignee}
              className="ml-auto flex size-6 items-center justify-center rounded-full border bg-background text-[10px] font-semibold text-foreground uppercase dark:bg-input/40"
            >
              {card.assignee.slice(0, 2)}
            </span>
          )}
        </div>
      )}
    </>
  )
}

export function Kanban({
  columns: controlled,
  defaultColumns = [],
  onColumnsChange,
  renderCard,
  allowAdd = true,
  createCard = (title) => ({ id: Math.random().toString(36).slice(2, 10), title }),
  className,
  ...props
}: KanbanProps) {
  const [internal, setInternal] = React.useState(defaultColumns)
  const columns = controlled ?? internal
  const [dragId, setDragId] = React.useState<string | null>(null)
  const [target, setTarget] = React.useState<DropTarget | null>(null)
  const [grabbed, setGrabbed] = React.useState<Grabbed | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [adding, setAdding] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState("")
  const boardRef = React.useRef<HTMLDivElement>(null)
  const focusId = React.useRef<string | null>(null)
  const instructionsId = React.useId()

  const update = (next: KanbanColumnData[]) => {
    if (controlled === undefined) setInternal(next)
    onColumnsChange?.(next)
  }

  React.useLayoutEffect(() => {
    if (!focusId.current) return
    const el = boardRef.current?.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(focusId.current)}"]`)
    el?.focus({ preventScroll: false })
    focusId.current = null
  })

  const describe = (cols: KanbanColumnData[], id: string) => {
    const pos = locate(cols, id)
    if (!pos) return ""
    const col = cols[pos.c]
    return `posizione ${pos.i + 1} di ${col.cards.length} nella colonna ${col.title}`
  }

  /* ── Trascinamento con il mouse (HTML5) ── */

  const computeIndex = (listEl: HTMLElement, clientY: number) => {
    const cards = Array.from(listEl.querySelectorAll<HTMLElement>("[data-card-id]")).filter((el) => el.dataset.cardId !== dragId)
    let index = 0
    for (const el of cards) {
      const r = el.getBoundingClientRect()
      if (clientY > r.top + r.height / 2) index++
    }
    return index
  }

  const handleDrop = () => {
    if (dragId && target) {
      const next = moveCard(columns, dragId, target.columnId, target.index)
      update(next)
      const card = columns.flatMap((c) => c.cards).find((c) => c.id === dragId)
      setAnnouncement(`${card?.title ?? "Card"} spostata: ${describe(next, dragId)}.`)
    }
    setDragId(null)
    setTarget(null)
  }

  /* ── Spostamento da tastiera ── */

  const onCardKeyDown = (e: React.KeyboardEvent, card: KanbanCardData) => {
    if (e.target !== e.currentTarget) return
    const pos = locate(columns, card.id)
    if (!pos) return

    if (!grabbed) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault()
        setGrabbed({ id: card.id, snapshot: columns })
        setAnnouncement(
          `Hai preso ${card.title}, ${describe(columns, card.id)}. Usa le frecce per spostarla, Spazio per rilasciarla, Esc per annullare.`
        )
      }
      return
    }
    if (grabbed.id !== card.id) return

    let next: KanbanColumnData[] | null = null
    if (e.key === "ArrowUp" && pos.i > 0) next = moveCard(columns, card.id, columns[pos.c].id, pos.i - 1)
    else if (e.key === "ArrowDown" && pos.i < columns[pos.c].cards.length - 1) next = moveCard(columns, card.id, columns[pos.c].id, pos.i + 1)
    else if (e.key === "ArrowLeft" && pos.c > 0) next = moveCard(columns, card.id, columns[pos.c - 1].id, pos.i)
    else if (e.key === "ArrowRight" && pos.c < columns.length - 1) next = moveCard(columns, card.id, columns[pos.c + 1].id, pos.i)
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault()
      setGrabbed(null)
      setAnnouncement(`${card.title} rilasciata, ${describe(columns, card.id)}.`)
      return
    } else if (e.key === "Escape") {
      e.preventDefault()
      update(grabbed.snapshot)
      focusId.current = card.id
      setGrabbed(null)
      setAnnouncement(`Spostamento annullato. ${card.title} è tornata in ${describe(grabbed.snapshot, card.id)}.`)
      return
    }

    if (e.key.startsWith("Arrow")) e.preventDefault()
    if (next) {
      focusId.current = card.id
      update(next)
      setAnnouncement(`${card.title}: ${describe(next, card.id)}.`)
    }
  }

  /* ── Aggiunta card ── */

  const commitAdd = (columnId: string) => {
    const title = draft.trim()
    if (title) {
      const card = createCard(title, columnId)
      update(columns.map((c) => (c.id === columnId ? { ...c, cards: [...c.cards, card] } : c)))
      setAnnouncement(`Card "${title}" aggiunta.`)
    }
    setDraft("")
    setAdding(null)
  }

  return (
    <div
      ref={boardRef}
      data-slot="kanban"
      role="region"
      aria-label="Bacheca"
      className={cn("flex w-full items-start gap-4 overflow-x-auto pb-2", className)}
      {...props}
    >
      <p id={instructionsId} className="sr-only">
        Premi Spazio per prendere la card, le frecce per spostarla tra posizioni e colonne, Spazio per rilasciarla, Esc per annullare.
      </p>
      <div aria-live="assertive" aria-atomic className="sr-only">
        {announcement}
      </div>

      {columns.map((col) => {
        const isTarget = target?.columnId === col.id
        const over = col.limit != null && col.cards.length > col.limit
        let visibleIndex = 0
        const indicator = <li aria-hidden className="h-0.5 rounded-full bg-brand shadow-[0_0_0_3px] shadow-brand/15 motion-safe:animate-fade" />

        return (
          <section
            key={col.id}
            data-slot="kanban-column"
            aria-labelledby={`${instructionsId}-${col.id}`}
            data-over={isTarget || undefined}
            className={cn(
              "flex w-72 shrink-0 flex-col rounded-xl border border-transparent bg-muted/50 p-2 transition-colors duration-150 dark:bg-muted/30",
              "data-over:border-brand/30 data-over:bg-brand/[0.04] dark:data-over:bg-brand/[0.08]"
            )}
            onDragOver={(e) => {
              if (!dragId) return
              e.preventDefault()
              e.dataTransfer.dropEffect = "move"
              const list = e.currentTarget.querySelector<HTMLElement>("[data-kanban-list]")
              if (!list) return
              const index = computeIndex(list, e.clientY)
              if (target?.columnId !== col.id || target.index !== index) setTarget({ columnId: col.id, index })
            }}
            onDrop={(e) => {
              e.preventDefault()
              handleDrop()
            }}
          >
            <header className="flex items-center gap-2 px-2 pt-1 pb-3">
              <h3 id={`${instructionsId}-${col.id}`} className="text-sm font-medium">
                {col.title}
              </h3>
              <span
                className={cn(
                  "rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums shadow-xs dark:bg-input/40",
                  over && "bg-warning/15 text-warning shadow-none dark:bg-warning/15"
                )}
                aria-label={`${col.cards.length} card${col.limit != null ? ` su un limite di ${col.limit}` : ""}`}
              >
                {col.cards.length}
                {col.limit != null && `/${col.limit}`}
              </span>
            </header>

            <ul data-kanban-list className="flex min-h-12 flex-col gap-2" aria-labelledby={`${instructionsId}-${col.id}`}>
              {col.cards.map((card) => {
                const isDragging = dragId === card.id
                const isGrabbed = grabbed?.id === card.id
                const showIndicator = isTarget && !isDragging && visibleIndex === target!.index
                if (!isDragging) visibleIndex++
                return (
                  <React.Fragment key={card.id}>
                    {showIndicator && indicator}
                    <li
                      data-card-id={card.id}
                      tabIndex={0}
                      draggable
                      aria-roledescription="card trascinabile"
                      aria-describedby={instructionsId}
                      data-grabbed={isGrabbed || undefined}
                      onKeyDown={(e) => onCardKeyDown(e, card)}
                      onBlur={() => {
                        if (isGrabbed && !focusId.current) {
                          // Se il focus esce durante lo spostamento, la card resta dove si trova.
                          window.setTimeout(() => {
                            if (document.activeElement?.getAttribute("data-card-id") !== card.id) setGrabbed(null)
                          })
                        }
                      }}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move"
                        e.dataTransfer.setData("text/plain", card.id)
                        setGrabbed(null)
                        // Ritarda lo stato così l'immagine di trascinamento resta opaca.
                        requestAnimationFrame(() => setDragId(card.id))
                      }}
                      onDragEnd={() => {
                        setDragId(null)
                        setTarget(null)
                      }}
                      className={cn(
                        "group/card relative cursor-grab rounded-lg border bg-card p-3 text-card-foreground shadow-xs outline-none select-none active:cursor-grabbing",
                        "transition-[box-shadow,transform,opacity,border-color] duration-150 ease-out hover:border-foreground/15 hover:shadow-sm",
                        "focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        isDragging && "opacity-40",
                        isGrabbed &&
                          "border-brand shadow-lg ring-[3px] ring-brand/25 motion-safe:-rotate-1 motion-safe:scale-[1.02] focus-visible:ring-brand/25"
                      )}
                    >
                      {renderCard ? renderCard(card) : <DefaultCard card={card} />}
                    </li>
                  </React.Fragment>
                )
              })}
              {isTarget && target!.index >= visibleIndex && indicator}
              {col.cards.length === 0 && !isTarget && adding !== col.id && (
                <li className="flex h-16 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
                  Trascina qui una card
                </li>
              )}
            </ul>

            {allowAdd &&
              (adding === col.id ? (
                <form
                  className="mt-2 grid gap-2 motion-safe:animate-in"
                  onSubmit={(e) => {
                    e.preventDefault()
                    commitAdd(col.id)
                  }}
                >
                  <textarea
                    autoFocus
                    rows={2}
                    value={draft}
                    aria-label="Titolo della nuova card"
                    placeholder="Cosa c'è da fare?"
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        commitAdd(col.id)
                      } else if (e.key === "Escape") {
                        setAdding(null)
                        setDraft("")
                      }
                    }}
                    className="w-full resize-none rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-xs outline-none transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      Aggiungi
                    </button>
                    <button
                      type="button"
                      aria-label="Annulla"
                      onClick={() => setAdding(null)}
                      className="flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-background hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:hover:bg-input/40"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAdding(col.id)
                    setDraft("")
                  }}
                  className="mt-2 flex h-9 items-center gap-2 rounded-lg px-2 text-sm text-muted-foreground outline-none transition-colors hover:bg-background hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:hover:bg-input/30"
                >
                  <Plus className="size-4" /> Aggiungi card
                </button>
              ))}
          </section>
        )
      })}
    </div>
  )
}
