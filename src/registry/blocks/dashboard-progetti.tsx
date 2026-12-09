import * as React from "react"
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CalendarDays,
  ChartNoAxesColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Flag,
  Inbox,
  ListChecks,
  Menu,
  MessageSquare,
  MessagesSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Settings,
  Share2,
  SquareKanban,
  X,
} from "lucide-react"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/* ───────────────── Formattazione (it-IT) ───────────────── */
const dayShort = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" })
const dayLong = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" })
const monthLong = new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" })

const TODAY = new Date(2026, 11, 9)
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const daysFrom = (d: Date) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - TODAY.getTime()) / 86400000)

/* ───────────────── Dati di esempio ───────────────── */
const PEOPLE = {
  sara: { name: "Sara Colombo", img: 25 },
  luca: { name: "Luca Moretti", img: 12 },
  marco: { name: "Marco Esposito", img: 53 },
  giulia: { name: "Giulia Bianchi", img: 47 },
  davide: { name: "Davide Gallo", img: 59 },
  elena: { name: "Elena Marino", img: 44 },
} as const
type PersonId = keyof typeof PEOPLE
const ME: PersonId = "sara"

const LABELS = {
  Design: "bg-chart-1/12 text-chart-1 dark:bg-chart-1/20",
  Sviluppo: "bg-chart-2/12 text-[color-mix(in_oklch,var(--chart-2)_55%,var(--foreground))] dark:bg-chart-2/20 dark:text-chart-2",
  Marketing: "bg-chart-4/15 text-[color-mix(in_oklch,var(--chart-4)_45%,var(--foreground))] dark:bg-chart-4/20 dark:text-chart-4",
  Contenuti: "bg-chart-3/12 text-chart-3 dark:bg-chart-3/20",
  Bug: "bg-destructive/10 text-destructive dark:bg-destructive/20",
} as const
type Label = keyof typeof LABELS

const COLUMNS = [
  { id: "todo", title: "Da fare", dot: "bg-muted-foreground/50" },
  { id: "doing", title: "In corso", dot: "bg-chart-2" },
  { id: "review", title: "Revisione", dot: "bg-warning" },
  { id: "done", title: "Fatto", dot: "bg-success" },
] as const
type ColumnId = (typeof COLUMNS)[number]["id"]

type Task = {
  id: string
  title: string
  column: ColumnId
  labels: Label[]
  assignees: PersonId[]
  due?: Date
  comments?: number
  files?: number
  subtasks?: [number, number]
  urgent?: boolean
}

const INITIAL_TASKS: Task[] = [
  { id: "AUR-142", title: "Definire la palette colori della collezione invernale", column: "todo", labels: ["Design"], assignees: ["sara"], due: new Date(2026, 11, 12), comments: 3, subtasks: [0, 4], urgent: true },
  { id: "AUR-145", title: "Scrivere i testi della pagina Chi siamo", column: "todo", labels: ["Contenuti"], assignees: ["marco"], due: new Date(2026, 11, 15), comments: 1 },
  { id: "AUR-147", title: "Configurare Analytics e banner consenso cookie", column: "todo", labels: ["Sviluppo"], assignees: ["luca", "davide"], due: new Date(2026, 11, 18) },
  { id: "AUR-131", title: "Nuovo header responsive con menu a scomparsa", column: "doing", labels: ["Sviluppo", "Design"], assignees: ["luca", "sara"], due: new Date(2026, 11, 10), comments: 8, files: 2, subtasks: [3, 5] },
  { id: "AUR-128", title: "Shooting prodotti per il catalogo inverno", column: "doing", labels: ["Marketing"], assignees: ["giulia"], due: new Date(2026, 11, 8), files: 24 },
  { id: "AUR-136", title: "Migrazione del catalogo sul nuovo CMS", column: "doing", labels: ["Sviluppo"], assignees: ["davide"], due: new Date(2026, 11, 22), comments: 2, subtasks: [12, 30] },
  { id: "AUR-124", title: "Newsletter di Natale con codice sconto", column: "review", labels: ["Marketing", "Contenuti"], assignees: ["elena", "marco"], due: new Date(2026, 11, 11), comments: 5, files: 1 },
  { id: "AUR-139", title: "Errore nel checkout su Safari iOS", column: "review", labels: ["Bug"], assignees: ["davide", "sara"], due: new Date(2026, 11, 9), comments: 11, urgent: true },
  { id: "AUR-110", title: "Moodboard e direzione artistica", column: "done", labels: ["Design"], assignees: ["sara"], comments: 6, files: 9, subtasks: [6, 6] },
  { id: "AUR-115", title: "Audit SEO tecnico del sito attuale", column: "done", labels: ["Sviluppo"], assignees: ["luca"], files: 1, subtasks: [8, 8] },
]

const ACTIVITY: { who: PersonId; action: React.ReactNode; when: string; kind: "move" | "comment" | "done" | "file" }[] = [
  { who: "luca", action: <>ha spostato <b className="font-medium text-foreground">Nuovo header responsive</b> in In corso</>, when: "12 min fa", kind: "move" },
  { who: "davide", action: <>ha commentato <b className="font-medium text-foreground">Errore nel checkout su Safari iOS</b></>, when: "34 min fa", kind: "comment" },
  { who: "giulia", action: <>ha caricato 24 foto in <b className="font-medium text-foreground">Shooting prodotti</b></>, when: "1 h fa", kind: "file" },
  { who: "luca", action: <>ha completato <b className="font-medium text-foreground">Audit SEO tecnico</b></>, when: "Ieri, 17:42", kind: "done" },
  { who: "elena", action: <>ha richiesto una revisione per <b className="font-medium text-foreground">Newsletter di Natale</b></>, when: "Ieri, 11:05", kind: "move" },
]

const EVENTS: { date: Date; title: string; kind: "scadenza" | "riunione" | "rilascio" }[] = [
  { date: new Date(2026, 11, 9), title: "Demo settimanale con il cliente", kind: "riunione" },
  { date: new Date(2026, 11, 17), title: "Rilascio beta del nuovo sito", kind: "rilascio" },
  { date: new Date(2026, 11, 19), title: "Retrospettiva di sprint", kind: "riunione" },
  { date: new Date(2026, 11, 23), title: "Messa online definitiva", kind: "rilascio" },
]

/* ───────────────── Utility ───────────────── */
function useDismiss<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    window.addEventListener("scroll", onClose, true)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onClose, true)
    }
  }, [open, onClose])
  return ref
}

function Person({ id, className }: { id: PersonId; className?: string }) {
  const p = PEOPLE[id]
  return <Avatar src={`https://i.pravatar.cc/64?img=${p.img}`} alt={p.name} title={p.name} fallback={p.name.split(" ").map((s) => s[0]).join("")} className={cn("size-6", className)} />
}

/* ───────────────── Sidebar ───────────────── */
const PROJECTS = [
  { name: "Rilancio sito Aurora", color: "bg-chart-1", count: 10, active: true },
  { name: "App fedeltà clienti", color: "bg-chart-2", count: 24 },
  { name: "Campagna Natale 2026", color: "bg-chart-4", count: 7 },
  { name: "Portale fornitori", color: "bg-chart-3", count: 15 },
]

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const go = (e: React.MouseEvent) => {
    e.preventDefault()
    onNavigate?.()
  }
  const item =
    "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm text-sidebar-foreground/75 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50 aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground [&>svg]:size-4"
  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">S</span>
        <span className="grid leading-tight">
          <span className="text-sm font-semibold">Studio Aurora</span>
          <span className="text-xs text-muted-foreground">6 membri</span>
        </span>
      </div>
      <nav aria-label="Navigazione principale" className="flex-1 overflow-y-auto">
        <ul className="grid gap-0.5">
          {[
            { l: "Posta in arrivo", i: Inbox, n: 4 },
            { l: "Le mie attività", i: ListChecks },
            { l: "Bacheca", i: SquareKanban, active: true },
            { l: "Calendario", i: CalendarDays },
            { l: "Messaggi", i: MessagesSquare, n: 2 },
            { l: "Report", i: ChartNoAxesColumn },
          ].map(({ l, i: I, n, active }) => (
            <li key={l}>
              <a href="#" onClick={go} aria-current={active ? "page" : undefined} className={item}>
                <I />
                <span className="flex-1 truncate">{l}</span>
                {n && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1 text-[10px] font-medium text-sidebar-primary-foreground tabular-nums">{n}</span>}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center justify-between px-2 pb-1.5">
          <p className="text-xs font-medium text-muted-foreground">Progetti</p>
          <button className="cursor-pointer rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50" aria-label="Nuovo progetto">
            <Plus className="size-3.5" />
          </button>
        </div>
        <ul className="grid gap-0.5">
          {PROJECTS.map((p) => (
            <li key={p.name}>
              <a href="#" onClick={go} aria-current={p.active ? "page" : undefined} className={item}>
                <span className={cn("ml-1 size-2 shrink-0 rounded-full", p.color)} />
                <span className="flex-1 truncate">{p.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{p.count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#" onClick={go} className={item}>
        <Settings /> Impostazioni
      </a>
      <div className="flex items-center gap-2.5 rounded-lg border bg-background p-2 shadow-xs dark:bg-sidebar-accent/40">
        <Person id={ME} className="size-8" />
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-sm font-medium">{PEOPLE[ME].name}</span>
          <span className="truncate text-xs text-muted-foreground">Product designer</span>
        </span>
        <span className="size-2 rounded-full bg-success ring-2 ring-background" aria-label="Online" />
      </div>
    </div>
  )
}

/* ───────────────── Kanban ───────────────── */
function DueChip({ due, done }: { due: Date; done: boolean }) {
  const d = daysFrom(due)
  const label = d === 0 ? "Oggi" : d === 1 ? "Domani" : d === -1 ? "Ieri" : dayShort.format(due)
  const tone = done ? "text-muted-foreground" : d < 0 ? "text-destructive bg-destructive/10" : d <= 1 ? "text-warning bg-warning/10" : "text-muted-foreground"
  return (
    <span className={cn("inline-flex items-center gap-1 rounded px-1 py-0.5 text-xs tabular-nums", tone)} title={d < 0 && !done ? "In ritardo" : "Scadenza"}>
      <CalendarDays className="size-3" />
      {label}
    </span>
  )
}

function MoveMenu({ task, onMove }: { task: Task; onMove: (id: string, col: ColumnId) => void }) {
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)
  const close = React.useCallback(() => setPos(null), [])
  const ref = useDismiss<HTMLDivElement>(pos !== null, close)
  return (
    <div ref={ref}>
      <Button
        variant="ghost"
        size="icon-sm"
        className="-mt-1 -mr-1.5 size-7 text-muted-foreground sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 sm:aria-expanded:opacity-100"
        aria-label={`Sposta ${task.title}`}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        onClick={(e) => {
          if (pos) return close()
          const r = e.currentTarget.getBoundingClientRect()
          setPos({ top: r.bottom + 4, left: Math.max(8, r.right - 192) })
        }}
      >
        <MoreHorizontal />
      </Button>
      {pos && (
        <div role="menu" style={{ top: pos.top, left: pos.left }} className="fixed z-50 w-48 animate-in rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg">
          <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Sposta in…</p>
          {COLUMNS.map((c) => (
            <button
              key={c.id}
              role="menuitem"
              disabled={c.id === task.column}
              onClick={() => {
                onMove(task.id, c.id)
                close()
              }}
              className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
            >
              <span className={cn("size-2 rounded-full", c.dot)} />
              <span className="flex-1 text-left">{c.title}</span>
              {c.id === task.column && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TaskCard({ task, onMove, dragging, onDragStart, onDragEnd }: { task: Task; onMove: (id: string, col: ColumnId) => void; dragging: boolean; onDragStart: () => void; onDragEnd: () => void }) {
  const done = task.column === "done"
  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id)
        e.dataTransfer.effectAllowed = "move"
        onDragStart()
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "group grid cursor-grab gap-3 rounded-lg border bg-card p-3 text-card-foreground shadow-xs transition-[box-shadow,opacity,transform] hover:shadow-md active:cursor-grabbing dark:bg-card/80",
        dragging && "scale-[0.98] opacity-40"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {task.labels.map((l) => (
            <span key={l} className={cn("rounded px-1.5 py-0.5 text-[11px] font-medium", LABELS[l])}>
              {l}
            </span>
          ))}
          {task.urgent && !done && (
            <span className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-[11px] font-medium text-destructive" title="Priorità alta">
              <Flag className="size-3 fill-current" />
              <span className="sr-only">Priorità alta</span>
            </span>
          )}
        </div>
        <MoveMenu task={task} onMove={onMove} />
      </div>
      <div className="grid gap-1">
        <h3 className={cn("text-sm leading-snug font-medium", done && "text-muted-foreground line-through decoration-muted-foreground/40")}>{task.title}</h3>
        <span className="font-mono text-[11px] text-muted-foreground">{task.id}</span>
      </div>
      {task.subtasks && !done && (
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ListChecks className="size-3" /> Sotto-attività
            </span>
            <span className="tabular-nums">
              {task.subtasks[0]}/{task.subtasks[1]}
            </span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-chart-2" style={{ width: `${(task.subtasks[0] / task.subtasks[1]) * 100}%` }} />
          </div>
        </div>
      )}
      <div className="flex items-center gap-2.5">
        {task.due && <DueChip due={task.due} done={done} />}
        {done && (
          <span className="inline-flex items-center gap-1 text-xs text-success">
            <CircleCheckBig className="size-3" /> Completata
          </span>
        )}
        {!!task.comments && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums" title={`${task.comments} commenti`}>
            <MessageSquare className="size-3" />
            {task.comments}
          </span>
        )}
        {!!task.files && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums" title={`${task.files} allegati`}>
            <Paperclip className="size-3" />
            {task.files}
          </span>
        )}
        <AvatarGroup className="ml-auto -space-x-1.5">
          {task.assignees.map((a) => (
            <Person key={a} id={a} className="size-6" />
          ))}
        </AvatarGroup>
      </div>
    </article>
  )
}

function Column({
  col,
  tasks,
  filtered,
  draggingId,
  setDraggingId,
  onMove,
  onAdd,
  adding,
  setAdding,
}: {
  col: (typeof COLUMNS)[number]
  tasks: Task[]
  filtered: boolean
  draggingId: string | null
  setDraggingId: (id: string | null) => void
  onMove: (id: string, col: ColumnId) => void
  onAdd: (col: ColumnId, title: string) => void
  adding: boolean
  setAdding: (v: boolean) => void
}) {
  const [over, setOver] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const submit = () => {
    if (draft.trim()) onAdd(col.id, draft.trim())
    setDraft("")
    setAdding(false)
  }
  return (
    <section
      aria-label={`${col.title}, ${tasks.length} attività`}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = "move"
        if (!over) setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const id = e.dataTransfer.getData("text/plain")
        if (id) onMove(id, col.id)
        setDraggingId(null)
      }}
      className={cn(
        "flex w-[78vw] max-w-80 shrink-0 snap-start flex-col gap-3 rounded-xl border border-transparent bg-muted/50 p-2.5 transition-colors sm:w-72 xl:w-auto xl:max-w-none xl:min-w-0 dark:bg-muted/30",
        over && "border-dashed border-ring bg-accent/60"
      )}
    >
      <header className="flex items-center gap-2 px-1 pt-0.5">
        <span className={cn("size-2 rounded-full", col.dot)} />
        <h2 className="text-sm font-medium">{col.title}</h2>
        <span className="rounded-full bg-background px-1.5 text-xs text-muted-foreground tabular-nums shadow-xs dark:bg-input/30">{tasks.length}</span>
        <Button variant="ghost" size="icon-sm" className="ml-auto size-7 text-muted-foreground" aria-label={`Aggiungi attività in ${col.title}`} onClick={() => setAdding(true)}>
          <Plus />
        </Button>
      </header>
      <div className="grid gap-2.5">
        {adding && (
          <div className="animate-in rounded-lg border bg-card p-2 shadow-xs">
            <Input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit()
                if (e.key === "Escape") {
                  setDraft("")
                  setAdding(false)
                }
              }}
              placeholder="Titolo dell'attività…"
              aria-label="Titolo della nuova attività"
              className="h-8 border-0 px-1.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <div className="mt-2 flex justify-end gap-1.5">
              <Button size="sm" variant="ghost" className="h-7" onClick={() => setAdding(false)}>
                Annulla
              </Button>
              <Button size="sm" className="h-7" onClick={submit} disabled={!draft.trim()}>
                Aggiungi
              </Button>
            </div>
          </div>
        )}
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} onMove={onMove} dragging={draggingId === t.id} onDragStart={() => setDraggingId(t.id)} onDragEnd={() => setDraggingId(null)} />
        ))}
        {tasks.length === 0 && !adding && (
          <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-4 py-8 text-center">
            <p className="text-sm font-medium text-muted-foreground">{filtered ? "Nessuna attività per questo filtro" : "Nessuna attività"}</p>
            <p className="text-xs text-muted-foreground">Trascina qui una scheda o creane una nuova.</p>
          </div>
        )}
      </div>
    </section>
  )
}

/* ───────────────── Calendario e attività ───────────────── */
function CalendarCard({ tasks }: { tasks: Task[] }) {
  const [month, setMonth] = React.useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1))
  const [selected, setSelected] = React.useState(TODAY)
  const offset = (month.getDay() + 6) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = Array.from({ length: Math.ceil((offset + daysInMonth) / 7) * 7 }, (_, i) => {
    const n = i - offset + 1
    return n >= 1 && n <= daysInMonth ? new Date(month.getFullYear(), month.getMonth(), n) : null
  })
  const items = [
    ...tasks.filter((t) => t.due && t.column !== "done").map((t) => ({ date: t.due!, title: t.title, kind: "scadenza" as const, who: t.assignees })),
    ...EVENTS.map((e) => ({ ...e, who: [] as PersonId[] })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime())
  const hasItem = (d: Date) => items.some((it) => sameDay(it.date, d))
  const upcoming = items.filter((it) => it.date.getTime() >= selected.getTime()).slice(0, 4)
  const KIND = { scadenza: "bg-warning", riunione: "bg-chart-2", rilascio: "bg-chart-1" } as const

  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Prossime scadenze</CardTitle>
        <CardDescription className="first-letter:uppercase">{dayLong.format(selected)}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 md:grid-cols-[260px_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[260px_minmax(0,1fr)]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium capitalize">{monthLong.format(month)}</span>
            <div className="flex gap-0.5">
              <Button variant="ghost" size="icon-sm" className="size-7" aria-label="Mese precedente" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                <ChevronLeft />
              </Button>
              <Button variant="ghost" size="icon-sm" className="size-7" aria-label="Mese successivo" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                <ChevronRight />
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-y-0.5 text-center text-xs">
            {["L", "M", "M", "G", "V", "S", "D"].map((d, i) => (
              <span key={i} className="pb-1.5 font-medium text-muted-foreground" aria-hidden="true">
                {d}
              </span>
            ))}
            {cells.map((d, i) =>
              d ? (
                <button
                  key={i}
                  onClick={() => setSelected(d)}
                  aria-pressed={sameDay(d, selected)}
                  aria-label={dayLong.format(d)}
                  className={cn(
                    "relative mx-auto flex size-8 cursor-pointer items-center justify-center rounded-md tabular-nums outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    sameDay(d, TODAY) && "font-semibold text-foreground ring-1 ring-border",
                    sameDay(d, selected) && "bg-primary text-primary-foreground ring-0 hover:bg-primary/90",
                    !sameDay(d, selected) && !sameDay(d, TODAY) && (d.getDay() === 0 || d.getDay() === 6) && "text-muted-foreground"
                  )}
                >
                  {d.getDate()}
                  {hasItem(d) && <span className={cn("absolute bottom-1 size-1 rounded-full", sameDay(d, selected) ? "bg-primary-foreground" : "bg-chart-1")} />}
                </button>
              ) : (
                <span key={i} />
              )
            )}
          </div>
        </div>
        <div className="grid content-start gap-2">
          {upcoming.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center">
              <CalendarClock className="size-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Nessuna scadenza in programma da questa data.</p>
            </div>
          ) : (
            upcoming.map((it, i) => {
              const d = daysFrom(it.date)
              return (
                <div key={i} className="flex items-center gap-3 rounded-lg border p-2.5">
                  <div className="flex w-10 shrink-0 flex-col items-center rounded-md bg-muted py-1 leading-tight">
                    <span className="text-[10px] text-muted-foreground uppercase">{dayShort.format(it.date).split(" ")[1]}</span>
                    <span className="text-sm font-semibold tabular-nums">{it.date.getDate()}</span>
                  </div>
                  <div className="grid min-w-0 flex-1 gap-0.5">
                    <span className="truncate text-sm font-medium">{it.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn("size-1.5 rounded-full", KIND[it.kind])} />
                      <span className="capitalize">{it.kind}</span>
                      {d < 0 && <span className="text-destructive">· in ritardo</span>}
                      {d === 0 && <span className="text-warning">· oggi</span>}
                    </span>
                  </div>
                  {it.who.length > 0 && (
                    <AvatarGroup className="-space-x-1.5">
                      {it.who.map((w) => (
                        <Person key={w} id={w} className="size-6" />
                      ))}
                    </AvatarGroup>
                  )}
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function ActivityCard() {
  const ICON = { move: ArrowRight, comment: MessageSquare, done: Check, file: Paperclip } as const
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Attività del team</CardTitle>
        <CardDescription>Aggiornamenti in tempo reale</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" className="-mr-2 text-muted-foreground">
            Vedi tutto
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ol className="relative grid gap-5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-px before:bg-border">
          {ACTIVITY.map((a, i) => {
            const I = ICON[a.kind]
            return (
              <li key={i} className="relative flex gap-3">
                <div className="relative">
                  <Person id={a.who} className="size-8 ring-4 ring-card" />
                  <span
                    className={cn(
                      "absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full ring-2 ring-card",
                      a.kind === "done" ? "bg-success text-white" : "bg-muted text-muted-foreground"
                    )}
                  >
                    <I className="size-2.5" />
                  </span>
                </div>
                <div className="grid min-w-0 gap-0.5 pt-0.5">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{PEOPLE[a.who].name}</span> {a.action}
                  </p>
                  <span className="text-xs text-muted-foreground">{a.when}</span>
                </div>
              </li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}

/* ───────────────── Pagina ───────────────── */
export default function DashboardProgetti() {
  const [tasks, setTasks] = React.useState(INITIAL_TASKS)
  const [filter, setFilter] = React.useState("tutte")
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [addingIn, setAddingIn] = React.useState<ColumnId | null>(null)
  const nextId = React.useRef(150)

  React.useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [menuOpen])

  const move = (id: string, column: ColumnId) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, column } : t)))
  const add = (column: ColumnId, title: string) =>
    setTasks((ts) => [{ id: `AUR-${nextId.current++}`, title, column, labels: [], assignees: [ME], due: undefined }, ...ts])

  const visible = tasks.filter((t) =>
    filter === "mie" ? t.assignees.includes(ME) : filter === "scadenza" ? !!t.due && t.column !== "done" && daysFrom(t.due) <= 2 : true
  )
  const doneCount = tasks.filter((t) => t.column === "done").length
  const progress = Math.round((doneCount / tasks.length) * 100)

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 border-r bg-sidebar text-sidebar-foreground lg:block">
        <SidebarBody />
      </aside>
      <div className={cn("fixed inset-0 z-50 lg:hidden", !menuOpen && "pointer-events-none")} aria-hidden={!menuOpen}>
        <div onClick={() => setMenuOpen(false)} className={cn("absolute inset-0 bg-black/50 transition-opacity", menuOpen ? "opacity-100" : "opacity-0")} />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu di navigazione"
          className={cn("absolute inset-y-0 left-0 w-64 max-w-[85vw] border-r bg-sidebar text-sidebar-foreground shadow-xl transition-transform duration-200", menuOpen ? "translate-x-0" : "-translate-x-full")}
        >
          <Button variant="ghost" size="icon-sm" className="absolute top-3.5 right-3" aria-label="Chiudi menu" onClick={() => setMenuOpen(false)}>
            <X />
          </Button>
          {menuOpen && <SidebarBody onNavigate={() => setMenuOpen(false)} />}
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
          <Button variant="ghost" size="icon-sm" className="-ml-1 lg:hidden" aria-label="Apri menu" onClick={() => setMenuOpen(true)}>
            <Menu />
          </Button>
          <nav aria-label="Percorso" className="min-w-0">
            <ol className="flex items-center gap-1.5 text-sm">
              <li className="hidden text-muted-foreground sm:block">Progetti</li>
              <li className="hidden text-muted-foreground sm:block" aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li aria-current="page" className="truncate font-medium">Rilancio sito Aurora</li>
            </ol>
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="icon-sm" aria-label="Cerca attività">
              <Search />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Notifiche, 4 non lette" className="relative">
              <Bell />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />
            </Button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-6 py-4 md:py-6 lg:py-8">
          <div className="flex flex-col gap-4 px-4 md:px-6 lg:px-8 xl:flex-row xl:items-end xl:justify-between">
            <div className="grid gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="size-2.5 rounded-full bg-chart-1" />
                <h1 className="text-2xl font-semibold tracking-tight">Rilancio sito Aurora</h1>
                <Badge variant="outline" className="gap-1.5 font-normal">
                  <span className="size-1.5 rounded-full bg-success" /> In linea con i tempi
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" /> Consegna 23 dic 2026
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Avanzamento progetto" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                    <span className="block h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${progress}%` }} />
                  </span>
                  <span className="tabular-nums">{progress}% completato</span>
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AvatarGroup className="mr-1">
                {(Object.keys(PEOPLE) as PersonId[]).slice(0, 4).map((p) => (
                  <Person key={p} id={p} className="size-8" />
                ))}
                <span data-slot="avatar" className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium ring-2 ring-background">
                  +2
                </span>
              </AvatarGroup>
              <Button variant="outline" size="sm">
                <Share2 /> Condividi
              </Button>
              <Button size="sm" onClick={() => setAddingIn("todo")}>
                <Plus /> Nuova attività
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 md:px-6 lg:px-8">
            <Tabs defaultValue="tutte" value={filter} onValueChange={setFilter}>
              <TabsList aria-label="Filtra attività">
                <TabsTrigger value="tutte" className="px-3">Tutte</TabsTrigger>
                <TabsTrigger value="mie" className="px-3">Le mie</TabsTrigger>
                <TabsTrigger value="scadenza" className="px-3">In scadenza</TabsTrigger>
              </TabsList>
            </Tabs>
            <p className="hidden text-xs text-muted-foreground md:block">Trascina le schede tra le colonne o usa il menu «Sposta in…»</p>
          </div>

          <div className="relative flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:scroll-px-6 md:px-6 lg:scroll-px-8 lg:px-8 xl:grid xl:snap-none xl:grid-cols-4 xl:overflow-visible">
            {COLUMNS.map((c) => (
              <Column
                key={c.id}
                col={c}
                tasks={visible.filter((t) => t.column === c.id)}
                filtered={filter !== "tutte"}
                draggingId={draggingId}
                setDraggingId={setDraggingId}
                onMove={move}
                onAdd={add}
                adding={addingIn === c.id}
                setAdding={(v) => setAddingIn(v ? c.id : null)}
              />
            ))}
          </div>

          <div className="grid gap-6 px-4 md:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:px-8">
            <CalendarCard tasks={tasks} />
            <ActivityCard />
          </div>
        </main>
      </div>
    </div>
  )
}
