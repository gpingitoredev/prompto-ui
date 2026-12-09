import * as React from "react"
import { MoreHorizontal, Pencil, Pin, PinOff, Search, Share2, SquarePen, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

/* ───────────────── Tipi e testi ───────────────── */

export interface Conversation {
  id: string
  title: string
  /** Ultimo aggiornamento: decide il gruppo per data */
  updatedAt: Date | string | number
  pinned?: boolean
}

export type ConversationGroup = "pinned" | "today" | "yesterday" | "week" | "month" | "older"

export interface ConversationListLabels {
  groups: Record<ConversationGroup, string>
  search: string
  clearSearch: string
  newChat: string
  /** "Nessun risultato per «x»" */
  noResults: (query: string) => string
  empty: string
  actions: (title: string) => string
  rename: string
  pin: string
  unpin: string
  share: string
  delete: string
  renameField: string
  deleteTitle: string
  deleteDescription: (title: string) => string
  cancel: string
  confirmDelete: string
  /** Nome della navigazione */
  nav: string
  /** Annuncio del numero di risultati */
  resultsCount: (n: number) => string
}

export const conversationListLabelsIt: ConversationListLabels = {
  groups: { pinned: "Fissate", today: "Oggi", yesterday: "Ieri", week: "Ultimi 7 giorni", month: "Ultimi 30 giorni", older: "Meno recenti" },
  search: "Cerca nelle conversazioni",
  clearSearch: "Cancella ricerca",
  newChat: "Nuova conversazione",
  noResults: (q) => `Nessuna conversazione trovata per «${q}»`,
  empty: "Nessuna conversazione ancora. Inizia a scrivere!",
  actions: (t) => `Azioni per “${t}”`,
  rename: "Rinomina",
  pin: "Fissa in alto",
  unpin: "Rimuovi dalle fissate",
  share: "Condividi",
  delete: "Elimina",
  renameField: "Nuovo titolo",
  deleteTitle: "Eliminare la conversazione?",
  deleteDescription: (t) => `“${t}” verrà eliminata definitivamente insieme a tutti i messaggi. L'operazione non si può annullare.`,
  cancel: "Annulla",
  confirmDelete: "Elimina",
  nav: "Conversazioni",
  resultsCount: (n) => `${n} ${n === 1 ? "conversazione trovata" : "conversazioni trovate"}`,
}

/* ───────────────── Utilità ───────────────── */

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

const DAY = 86_400_000

/** Gruppo per data rispetto a `now` (a mezzanotte locale). */
export function groupOf(date: Date, now: Date): Exclude<ConversationGroup, "pinned"> {
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const t = date.getTime()
  if (t >= startToday) return "today"
  if (t >= startToday - DAY) return "yesterday"
  if (t >= startToday - 7 * DAY) return "week"
  if (t >= startToday - 30 * DAY) return "month"
  return "older"
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const i = normalize(text).indexOf(normalize(query))
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-brand/20 text-inherit">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  )
}

/* ───────────────── Voce ───────────────── */

function ConversationItem({
  conversation,
  active,
  query,
  labels,
  editing,
  onSelect,
  onStartRename,
  onRename,
  onCancelRename,
  onTogglePin,
  onShare,
  onRequestDelete,
}: {
  conversation: Conversation
  active: boolean
  query: string
  labels: ConversationListLabels
  editing: boolean
  onSelect?: (id: string) => void
  onStartRename: () => void
  onRename: (title: string) => void
  onCancelRename: () => void
  onTogglePin?: (id: string, pinned: boolean) => void
  onShare?: (id: string) => void
  onRequestDelete?: () => void
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [draft, setDraft] = React.useState(conversation.title)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const done = React.useRef(false)

  React.useEffect(() => {
    if (!editing) return
    setDraft(conversation.title)
    done.current = false
    // Dopo la chiusura del menu, che riporta il focus al trigger
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => inputRef.current?.select()))
    return () => cancelAnimationFrame(raf)
  }, [editing, conversation.title])

  const commit = () => {
    if (done.current) return
    done.current = true
    const t = draft.trim()
    if (t && t !== conversation.title) onRename(t)
    else onCancelRename()
  }

  if (editing) {
    return (
      <li className="px-0.5 py-px">
        <input
          ref={inputRef}
          value={draft}
          aria-label={labels.renameField}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              commit()
            } else if (e.key === "Escape") {
              e.preventDefault()
              done.current = true
              onCancelRename()
            }
          }}
          className="h-9 w-full rounded-[10px] bg-background px-2.5 text-sm outline-none shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
        />
      </li>
    )
  }

  return (
    <li className="group/conv relative" data-active={active ? "" : undefined}>
      <button
        type="button"
        data-conversation-item=""
        aria-current={active ? "page" : undefined}
        onClick={() => onSelect?.(conversation.id)}
        onDoubleClick={onStartRename}
        className={cn(
          "flex h-9 w-full cursor-pointer items-center gap-2 rounded-[10px] pr-9 pl-2.5 text-left text-sm outline-none transition-[background-color,color,box-shadow] duration-150",
          "text-foreground/80 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
          active &&
            "bg-brand/10 font-semibold text-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_18%,transparent)] hover:bg-brand/[0.13] dark:bg-brand/15"
        )}
      >
        {active && <span aria-hidden="true" className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-brand motion-safe:animate-[prompto-conv-bar_200ms_ease-out]" />}
        {conversation.pinned && <Pin aria-hidden="true" className={cn("size-3.5 shrink-0 -rotate-45", active ? "text-brand" : "text-muted-foreground")} />}
        <span className="min-w-0 flex-1 truncate">
          <Highlight text={conversation.title} query={query} />
        </span>
      </button>
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          aria-label={labels.actions(conversation.title)}
          className={cn(
            "absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[opacity,background-color,color] duration-150",
            "hover:bg-background/80 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-brand/25 data-[state=open]:bg-background/80 data-[state=open]:text-foreground data-[state=open]:opacity-100",
            active ? "opacity-100" : "opacity-0 group-hover/conv:opacity-100 [@media(hover:none)]:opacity-100"
          )}
        >
          <MoreHorizontal aria-hidden="true" className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem onSelect={onStartRename}>
            <Pencil />
            {labels.rename}
          </DropdownMenuItem>
          {onTogglePin && (
            <DropdownMenuItem onSelect={() => onTogglePin(conversation.id, !conversation.pinned)}>
              {conversation.pinned ? <PinOff /> : <Pin />}
              {conversation.pinned ? labels.unpin : labels.pin}
            </DropdownMenuItem>
          )}
          {onShare && (
            <DropdownMenuItem onSelect={() => onShare(conversation.id)}>
              <Share2 />
              {labels.share}
            </DropdownMenuItem>
          )}
          {onRequestDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onRequestDelete}>
                <Trash2 />
                {labels.delete}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}

/* ───────────────── Elenco ───────────────── */

export interface ConversationListProps extends Omit<React.ComponentProps<"nav">, "onSelect"> {
  conversations: Conversation[]
  activeId?: string
  onSelect?: (id: string) => void
  onRename?: (id: string, title: string) => void
  onTogglePin?: (id: string, pinned: boolean) => void
  onShare?: (id: string) => void
  onDelete?: (id: string) => void
  /** Mostra il pulsante “Nuova conversazione” */
  onNewChat?: () => void
  /** Mostra la ricerca (default true) */
  searchable?: boolean
  /** Data di riferimento per i gruppi (default: adesso) */
  now?: Date
  labels?: Partial<ConversationListLabels>
}

const ORDER: ConversationGroup[] = ["pinned", "today", "yesterday", "week", "month", "older"]

export function ConversationList({
  conversations,
  activeId,
  onSelect,
  onRename,
  onTogglePin,
  onShare,
  onDelete,
  onNewChat,
  searchable = true,
  now,
  labels,
  className,
  ...props
}: ConversationListProps) {
  const l = { ...conversationListLabelsIt, ...labels }
  const [query, setQuery] = React.useState("")
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [deleting, setDeleting] = React.useState<Conversation | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()

  const groups = React.useMemo(() => {
    const ref = now ?? new Date()
    const q = normalize(query.trim())
    const map = new Map<ConversationGroup, Conversation[]>()
    const sorted = [...conversations]
      .filter((c) => !q || normalize(c.title).includes(q))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    for (const c of sorted) {
      const g: ConversationGroup = c.pinned ? "pinned" : groupOf(new Date(c.updatedAt), ref)
      if (!map.has(g)) map.set(g, [])
      map.get(g)!.push(c)
    }
    return ORDER.filter((g) => map.has(g)).map((g) => ({ group: g, items: map.get(g)! }))
  }, [conversations, query, now])
  const count = groups.reduce((a, g) => a + g.items.length, 0)

  // Frecce su/giù fra le voci
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return
    const target = e.target as HTMLElement
    if (!target.matches("[data-conversation-item]")) return
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>("[data-conversation-item]") ?? [])
    const i = items.indexOf(target)
    const next = e.key === "Home" ? items[0] : e.key === "End" ? items.at(-1) : items[i + (e.key === "ArrowDown" ? 1 : -1)]
    if (next) {
      e.preventDefault()
      next.focus()
    }
  }

  return (
    <nav data-slot="conversation-list" aria-label={l.nav} className={cn("flex min-h-0 w-full flex-col gap-2", className)} {...props}>
      {(onNewChat || searchable) && (
        <div className="flex flex-col gap-1.5">
          {onNewChat && (
            <button
              type="button"
              onClick={onNewChat}
              className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-[10px] px-2.5 text-sm font-semibold text-foreground outline-none transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.98]"
            >
              <SquarePen aria-hidden="true" className="size-4 text-muted-foreground" />
              {l.newChat}
            </button>
          )}
          {searchable && (
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && query) {
                    e.preventDefault()
                    setQuery("")
                  } else if (e.key === "ArrowDown") {
                    const first = listRef.current?.querySelector<HTMLElement>("[data-conversation-item]")
                    if (first) {
                      e.preventDefault()
                      first.focus()
                    }
                  }
                }}
                placeholder={l.search}
                aria-label={l.search}
                aria-controls={`${id}-list`}
                className={cn(
                  "h-9 w-full rounded-[10px] border border-transparent bg-muted/50 pr-8 pl-8.5 text-sm outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden",
                  "shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/70",
                  "focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
                )}
              />
              {query && (
                <button
                  type="button"
                  aria-label={l.clearSearch}
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-1.5 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div ref={listRef} id={`${id}-list`} onKeyDown={onKeyDown} className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-1 [scrollbar-width:thin]">
        {groups.length === 0 ? (
          <p className="px-2.5 py-6 text-center text-[13px] text-muted-foreground">{query ? l.noResults(query.trim()) : l.empty}</p>
        ) : (
          groups.map(({ group, items }) => (
            <section key={group} aria-labelledby={`${id}-${group}`} className="mt-3 first:mt-1">
              <h3 id={`${id}-${group}`} className="flex items-center gap-1.5 px-2.5 pb-1 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                {group === "pinned" && <Pin aria-hidden="true" className="size-3 -rotate-45" />}
                {l.groups[group]}
              </h3>
              <ul className="flex flex-col gap-px">
                {items.map((c) => (
                  <ConversationItem
                    key={c.id}
                    conversation={c}
                    active={c.id === activeId}
                    query={query.trim()}
                    labels={l}
                    editing={editingId === c.id}
                    onSelect={onSelect}
                    onStartRename={() => onRename && setEditingId(c.id)}
                    onRename={(title) => {
                      setEditingId(null)
                      onRename?.(c.id, title)
                    }}
                    onCancelRename={() => setEditingId(null)}
                    onTogglePin={onTogglePin}
                    onShare={onShare}
                    onRequestDelete={onDelete ? () => setDeleting(c) : undefined}
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
      {query && (
        <span className="sr-only" role="status" aria-live="polite">
          {count ? l.resultsCount(count) : l.noResults(query.trim())}
        </span>
      )}

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{deleting ? l.deleteDescription(deleting.title) : ""}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => deleting && onDelete?.(deleting.id)}>
              {l.confirmDelete}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <style href="prompto-conversation-list" precedence="prompto">{`@keyframes prompto-conv-bar{from{transform:scaleY(0)}to{transform:none}}`}</style>
    </nav>
  )
}
