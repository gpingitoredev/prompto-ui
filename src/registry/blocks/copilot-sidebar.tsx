import * as React from "react"
import {
  AlertTriangle,
  ArrowDownWideNarrow,
  Bell,
  Check,
  Copy,
  Eye,
  Filter,
  Highlighter,
  LayoutDashboard,
  Mail,
  MapPin,
  Package,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  SquarePen,
  Truck,
  Undo2,
  Users,
  X,
  Zap,
  Feather,
  FileText,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatMessage, ChatMessageContent, Markdown } from "@/components/ui/chat-message"
import { Kbd } from "@/components/ui/kbd"
import { ModelSelector, type Model } from "@/components/ui/model-selector"
import { PromptInput, PromptInputSubmit, PromptInputTextarea, PromptInputToolbar, PromptInputTools, type PromptInputStatus } from "@/components/ui/prompt-input"
import { StreamingCursor, useStreamingText } from "@/components/ui/streaming-text"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"
import { ToolCall } from "@/components/ui/tool-call"

/* ───────────────── Dati ───────────────── */

type Status = "In attesa" | "In lavorazione" | "Spedito" | "In ritardo" | "Consegnato"
type Order = { id: string; client: string; city: string; date: string; total: number; items: number; status: Status }

const ORDERS: Order[] = [
  { id: "1038", client: "Panificio Conti", city: "Torino", date: "28 nov", total: 342.5, items: 4, status: "Consegnato" },
  { id: "1039", client: "Studio Marchetti", city: "Milano", date: "29 nov", total: 2150, items: 12, status: "Spedito" },
  { id: "1040", client: "Hotel Belvedere", city: "Napoli", date: "30 nov", total: 4870, items: 38, status: "In ritardo" },
  { id: "1041", client: "Cantina Ferri", city: "Verona", date: "1 dic", total: 615.9, items: 6, status: "Spedito" },
  { id: "1042", client: "Ferramenta Bianchi", city: "Milano", date: "2 dic", total: 1284, items: 9, status: "In attesa" },
  { id: "1043", client: "Ottica Galli", city: "Roma", date: "2 dic", total: 189, items: 2, status: "In ritardo" },
  { id: "1044", client: "Farmacia Moretti", city: "Milano", date: "3 dic", total: 920.4, items: 7, status: "In lavorazione" },
  { id: "1045", client: "Ristorante Da Pino", city: "Roma", date: "4 dic", total: 1760, items: 15, status: "In attesa" },
  { id: "1046", client: "Libreria Esposito", city: "Napoli", date: "5 dic", total: 278.3, items: 3, status: "In lavorazione" },
  { id: "1047", client: "Palestra Ricci", city: "Torino", date: "5 dic", total: 3320, items: 21, status: "In ritardo" },
  { id: "1048", client: "Bar Centrale", city: "Milano", date: "6 dic", total: 456, items: 5, status: "In attesa" },
  { id: "1049", client: "Agriturismo Valli", city: "Verona", date: "7 dic", total: 2045, items: 11, status: "Spedito" },
]
const CITIES = ["Milano", "Roma", "Torino", "Napoli", "Verona"]
const TABS: ("Tutti" | Status)[] = ["Tutti", "In attesa", "In lavorazione", "Spedito", "In ritardo"]

const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })

const statusBadge: Record<Status, React.ComponentProps<typeof Badge>["variant"]> = {
  "In attesa": "warning",
  "In lavorazione": "default",
  Spedito: "success",
  "In ritardo": "destructive",
  Consegnato: "secondary",
}

const models: Model[] = [
  { id: "pro", name: "Prompto Pro", description: "Ragionamento accurato sui dati della pagina.", badge: "capable", speed: 2, cost: 5, icon: <PromptoMark /> },
  { id: "flash", name: "Prompto Flash", description: "Risposte immediate per le azioni rapide.", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
  { id: "mini", name: "Prompto Mini", description: "Leggero, per domande semplici.", badge: "cheap", speed: 4, cost: 1, icon: <Feather /> },
]

/* ───────────────── Stato della pagina (annullabile) ───────────────── */

type PageState = {
  tab: (typeof TABS)[number]
  city: string | null
  highlight: string[]
  sort: "total-desc" | null
  statuses: Record<string, Status>
}
const initialPage: PageState = { tab: "Tutti", city: null, highlight: [], sort: null, statuses: {} }

type Action =
  | { id: string; kind: "highlight"; ids: string[]; label: string }
  | { id: string; kind: "tab"; value: Status; label: string }
  | { id: string; kind: "city"; value: string; label: string }
  | { id: string; kind: "sort"; label: string }
  | { id: string; kind: "ship"; orderId: string; label: string }
  | { id: string; kind: "reset"; label: string }
  | { id: string; kind: "copy"; text: string; label: string }

const actionIcon: Record<Action["kind"], LucideIcon> = {
  highlight: Highlighter,
  tab: Filter,
  city: MapPin,
  sort: ArrowDownWideNarrow,
  ship: Truck,
  reset: RotateCcw,
  copy: Copy,
}

function applyTo(s: PageState, a: Action): PageState {
  switch (a.kind) {
    case "highlight":
      return { ...s, highlight: a.ids }
    case "tab":
      return { ...s, tab: a.value, city: null }
    case "city":
      return { ...s, city: a.value, tab: "Tutti" }
    case "sort":
      return { ...s, sort: "total-desc" }
    case "ship":
      return { ...s, statuses: { ...s.statuses, [a.orderId]: "Spedito" }, highlight: [a.orderId] }
    case "reset":
      return initialPage
    default:
      return s
  }
}

function describe(a: Action) {
  switch (a.kind) {
    case "highlight":
      return a.ids.length === 1 ? "Riga evidenziata" : `${a.ids.length} righe evidenziate`
    case "tab":
      return `Filtro “${a.value}” applicato`
    case "city":
      return `Filtro città: ${a.value}`
    case "sort":
      return "Tabella ordinata per totale"
    case "ship":
      return `Ordine #${a.orderId} segnato come spedito`
    case "reset":
      return "Vista ripristinata"
    case "copy":
      return "Testo copiato negli appunti"
  }
}

/* ───────────────── Copilota: risposte simulate ───────────────── */

type Script = { tool: { name: string; title: string; input: unknown; output: unknown }; text: string; actions: Action[]; follow: string[] }

let seq = 0
const uid = (p = "a") => `${p}${++seq}`

function plan(prompt: string, ctx: { selected: Order; orders: Order[] }): { script: Script; focus?: string } {
  const p = prompt.toLowerCase()
  const num = p.match(/10[34]\d/)?.[0]
  const target = (num && ctx.orders.find((o) => o.id === num)) || ctx.selected
  const city = CITIES.find((c) => p.includes(c.toLowerCase()))

  if (/ritard/.test(p)) {
    const late = ctx.orders.filter((o) => o.status === "In ritardo")
    const sum = late.reduce((t, o) => t + o.total, 0)
    return {
      script: {
        tool: { name: "cerca_ordini", title: "Cerca ordini", input: { stato: "In ritardo" }, output: { trovati: late.length, ordini: late.map((o) => `#${o.id}`) } },
        text: `Ci sono **${late.length} ordini in ritardo** per un valore di **${eur.format(sum)}**:\n\n${late.map((o) => `- **#${o.id}** · ${o.client} (${o.city}) — ${eur.format(o.total)}`).join("\n")}\n\nIl più critico è **#${late.sort((a, b) => b.total - a.total)[0]?.id}**: vale da solo oltre metà del totale.`,
        actions: [
          { id: uid(), kind: "highlight", ids: late.map((o) => o.id), label: `Evidenzia ${late.length} righe` },
          { id: uid(), kind: "tab", value: "In ritardo", label: "Mostra solo questi" },
        ],
        follow: ["Scrivi un sollecito al corriere", "Ordina per totale"],
      },
    }
  }
  if (city) {
    const list = ctx.orders.filter((o) => o.city === city)
    return {
      script: {
        tool: { name: "filtra_tabella", title: "Filtra la tabella", input: { campo: "città", valore: city }, output: { righe: list.length } },
        text: `A **${city}** ci sono **${list.length} ordini** per ${eur.format(list.reduce((t, o) => t + o.total, 0))}. ${list.filter((o) => o.status === "In attesa").length} sono ancora in attesa di lavorazione.`,
        actions: [
          { id: uid(), kind: "city", value: city, label: `Filtra: ${city}` },
          { id: uid(), kind: "highlight", ids: list.map((o) => o.id), label: "Evidenzia senza filtrare" },
        ],
        follow: ["Quali ordini sono in ritardo?", "Ripristina la vista"],
      },
    }
  }
  if (/spedit|spedisci|segna/.test(p)) {
    return {
      focus: target.id,
      script: {
        tool: { name: "aggiorna_stato", title: "Prepara modifica", input: { ordine: `#${target.id}`, nuovo_stato: "Spedito" }, output: { anteprima: true, richiede_conferma: true } },
        text: `Posso segnare l'ordine **#${target.id}** di ${target.client} come **Spedito**. Il cliente riceverà l'email automatica con il tracciamento. Confermi?`,
        actions: [{ id: uid(), kind: "ship", orderId: target.id, label: "Segna come spedito" }],
        follow: ["Riassumi questo ordine"],
      },
    }
  }
  if (/sollecit|email|scrivi|mail/.test(p)) {
    const text = `Gentile ${target.client},\n\nla contattiamo in merito all'ordine n. ${target.id} del ${target.date} (${eur.format(target.total)}). Ci scusiamo per l'attesa: la spedizione partirà entro 24 ore e riceverà il codice di tracciamento via email.\n\nCordiali saluti,\nMarco Rinaldi — Officine Rinaldi`
    return {
      focus: target.id,
      script: {
        tool: { name: "leggi_ordine", title: "Legge l'ordine", input: { ordine: `#${target.id}` }, output: { cliente: target.client, stato: target.status, email: "ordini@" + target.client.toLowerCase().split(" ")[0] + ".it" } },
        text: `Ecco una bozza per **${target.client}**:\n\n> ${text.split("\n").filter(Boolean).join("\n> ")}`,
        actions: [{ id: uid(), kind: "copy", text, label: "Copia email" }],
        follow: ["Segna come spedito"],
      },
    }
  }
  if (/ordina|più alt|maggior|importo|grand/.test(p)) {
    const top = [...ctx.orders].sort((a, b) => b.total - a.total).slice(0, 3)
    return {
      script: {
        tool: { name: "ordina_tabella", title: "Ordina la tabella", input: { colonna: "totale", direzione: "decrescente" }, output: { prime: top.map((o) => `#${o.id}`) } },
        text: `I tre ordini più alti sono ${top.map((o) => `**#${o.id}** (${eur.format(o.total)})`).join(", ")}. Insieme valgono il ${Math.round((top.reduce((t, o) => t + o.total, 0) / ctx.orders.reduce((t, o) => t + o.total, 0)) * 100)}% del totale della pagina.`,
        actions: [
          { id: uid(), kind: "sort", label: "Ordina per totale" },
          { id: uid(), kind: "highlight", ids: top.map((o) => o.id), label: "Evidenzia i primi 3" },
        ],
        follow: ["Quali ordini sono in ritardo?"],
      },
    }
  }
  if (/ripristin|reset|rimuovi|annulla|vista/.test(p)) {
    return {
      script: {
        tool: { name: "ripristina_vista", title: "Ripristina la vista", input: {}, output: { ok: true } },
        text: "Riporto la tabella allo stato iniziale: **nessun filtro, nessun ordinamento** e nessuna riga evidenziata.",
        actions: [{ id: uid(), kind: "reset", label: "Ripristina la vista" }],
        follow: ["Quali ordini sono in ritardo?", "Mostra gli ordini di Milano"],
      },
    }
  }
  // Riepilogo dell'ordine in contesto (default)
  const o = target
  return {
    focus: o.id,
    script: {
      tool: { name: "leggi_ordine", title: "Legge l'ordine", input: { ordine: `#${o.id}` }, output: { cliente: o.client, articoli: o.items, totale: o.total, stato: o.status } },
      text: `**Ordine #${o.id}** · ${o.client}, ${o.city}\n\n- **${o.items} articoli** per un totale di **${eur.format(o.total)}** (IVA inclusa)\n- Ricevuto il ${o.date}, stato attuale: **${o.status}**\n- Pagamento con bonifico a 30 giorni, cliente dal 2021\n\n${o.status === "In attesa" || o.status === "In ritardo" ? "È fermo da più di 48 ore: ti consiglio di spedirlo oggi." : "Non richiede interventi."}`,
      actions:
        o.status === "Spedito" || o.status === "Consegnato"
          ? [{ id: uid(), kind: "highlight", ids: [o.id], label: "Mostra nella tabella" }]
          : [
              { id: uid(), kind: "ship", orderId: o.id, label: "Segna come spedito" },
              { id: uid(), kind: "highlight", ids: [o.id], label: "Mostra nella tabella" },
            ],
      follow: ["Scrivi un sollecito al cliente", "Quali ordini sono in ritardo?"],
    },
  }
}

/* ───────────────── Hook ───────────────── */

function useMediaQuery(query: string) {
  const [match, setMatch] = React.useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
  React.useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [query])
  return match
}

/* ───────────────── Messaggi del copilota ───────────────── */

type Phase = "tool" | "streaming" | "done" | "stopped"
type UserMsg = { id: string; role: "user"; text: string; context: string }
type BotMsg = { id: string; role: "assistant"; script: Script; phase: Phase }
type Msg = UserMsg | BotMsg

function BotMessage({
  msg,
  applied,
  onApply,
  onUndo,
  onStreamDone,
}: {
  msg: BotMsg
  applied: Record<string, PageState>
  onApply: (a: Action) => void
  onUndo: (a: Action) => void
  onStreamDone: (id: string) => void
}) {
  const showText = msg.phase !== "tool"
  const stream = useStreamingText(showText ? msg.script.text : "", {
    speed: 140,
    paused: msg.phase === "stopped",
    onComplete: () => showText && onStreamDone(msg.id),
  })
  return (
    <ChatMessage from="assistant" avatar={<PromptoMark />} className="motion-safe:animate-[prompto-cp-in_220ms_ease-out]">
      <ToolCall
        name={msg.script.tool.name}
        title={msg.script.tool.title}
        status={msg.phase === "tool" ? "running" : msg.phase === "stopped" && !stream.text ? "error" : "completed"}
        input={msg.script.tool.input}
        output={msg.phase === "tool" ? undefined : msg.script.tool.output}
        className="text-sm"
      />
      {showText && (
        <Markdown
          content={stream.text}
          className="text-sm leading-6 [&_blockquote]:text-[13px]"
          trailing={msg.phase === "streaming" && !stream.done ? <StreamingCursor /> : null}
        />
      )}
      {msg.phase === "done" && msg.script.actions.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1.5 motion-safe:animate-[prompto-cp-in_240ms_ease-out]">
          {msg.script.actions.map((a, i) => {
            const Icon = actionIcon[a.kind]
            const done = a.id in applied
            if (done && a.kind !== "copy")
              return (
                <span key={a.id} className="inline-flex h-8 items-center gap-1 rounded-[9px] bg-success/10 pr-1 pl-2.5 text-[13px] font-medium text-success ring-1 ring-success/20 ring-inset">
                  <Check className="size-3.5" /> Applicato
                  <button
                    type="button"
                    onClick={() => onUndo(a)}
                    className="ml-1 inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-foreground/70 outline-none hover:bg-background/70 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20"
                  >
                    <Undo2 className="size-3" /> Annulla
                  </button>
                </span>
              )
            return (
              <Button key={a.id} size="sm" variant={i === 0 ? "brand" : "outline"} onClick={() => onApply(a)}>
                {done ? <Check /> : <Icon />}
                {done ? "Copiato" : a.label}
              </Button>
            )
          })}
        </div>
      )}
    </ChatMessage>
  )
}

/* ───────────────── Pagina ───────────────── */

const NAV: [LucideIcon, string][] = [
  [LayoutDashboard, "Panoramica"],
  [Package, "Ordini"],
  [Users, "Clienti"],
  [FileText, "Fatture"],
  [Settings, "Impostazioni"],
]

export default function CopilotSidebar() {
  const desktop = useMediaQuery("(min-width: 1024px)")
  const [open, setOpen] = React.useState(() => typeof window === "undefined" || window.matchMedia("(min-width: 1024px)").matches)
  const [width, setWidth] = React.useState(400)
  const [dragging, setDragging] = React.useState(false)
  const [page, setPage] = React.useState<PageState>(initialPage)
  const [query, setQuery] = React.useState("")
  const [selected, setSelected] = React.useState("1042")
  const [withContext, setWithContext] = React.useState(true)
  const [messages, setMessages] = React.useState<Msg[]>([])
  const [applied, setApplied] = React.useState<Record<string, PageState>>({})
  const [toast, setToast] = React.useState<{ id: string; text: string; action?: Action } | null>(null)
  const [flash, setFlash] = React.useState(0)
  const [model, setModel] = React.useState("pro")
  const [value, setValue] = React.useState("")
  const timers = React.useRef<number[]>([])
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const orders = React.useMemo(() => ORDERS.map((o) => ({ ...o, status: page.statuses[o.id] ?? o.status })), [page.statuses])
  const selectedOrder = orders.find((o) => o.id === selected) ?? orders[0]

  const visible = React.useMemo(() => {
    let list = orders.filter(
      (o) =>
        (page.tab === "Tutti" || o.status === page.tab) &&
        (!page.city || o.city === page.city) &&
        (!query || `${o.client} ${o.id} ${o.city}`.toLowerCase().includes(query.toLowerCase()))
    )
    if (page.sort) list = [...list].sort((a, b) => b.total - a.total)
    return list
  }, [orders, page, query])

  /* ⌘J / Ctrl+J */
  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === "Escape" && !desktop) setOpen(false)
    }
    window.addEventListener("keydown", on)
    return () => window.removeEventListener("keydown", on)
  }, [desktop])

  const mounted = React.useRef(false)
  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    if (open) window.setTimeout(() => panelRef.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus({ preventScroll: true }), 60)
  }, [open])

  /* Segue la conversazione */
  React.useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const inner = el.firstElementChild
    if (!inner) return
    const ro = new ResizeObserver(() => (el.scrollTop = el.scrollHeight))
    ro.observe(inner)
    return () => ro.disconnect()
  }, [])

  React.useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 5000)
    return () => window.clearTimeout(t)
  }, [toast])

  const generating = messages.some((m) => m.role === "assistant" && (m.phase === "tool" || m.phase === "streaming"))
  const status: PromptInputStatus = generating ? "generating" : "idle"

  const send = (text: string) => {
    const t = text.trim()
    if (!t || generating) return
    const { script, focus } = plan(t, { selected: selectedOrder, orders })
    if (focus) setSelected(focus)
    const id = uid("m")
    setMessages((m) => [
      ...m,
      { id: uid("u"), role: "user", text: t, context: withContext ? `Ordine #${focus ?? selectedOrder.id}` : "" },
      { id, role: "assistant", script, phase: "tool" },
    ])
    setValue("")
    timers.current.push(window.setTimeout(() => setMessages((m) => m.map((x) => (x.id === id && x.role === "assistant" && x.phase === "tool" ? { ...x, phase: "streaming" } : x))), 1100))
  }

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    setMessages((m) => m.map((x) => (x.role === "assistant" && (x.phase === "tool" || x.phase === "streaming") ? { ...x, phase: "stopped" } : x)))
  }

  const streamDone = React.useCallback((id: string) => {
    setMessages((m) => m.map((x) => (x.id === id && x.role === "assistant" && x.phase === "streaming" ? { ...x, phase: "done" } : x)))
  }, [])

  const apply = (a: Action) => {
    if (a.kind === "copy") {
      navigator.clipboard?.writeText(a.text).catch(() => {})
      setApplied((s) => ({ ...s, [a.id]: page }))
      setToast({ id: uid("t"), text: describe(a) })
      return
    }
    setApplied((s) => ({ ...s, [a.id]: page }))
    setPage((p) => applyTo(p, a))
    setFlash((f) => f + 1)
    setToast({ id: uid("t"), text: describe(a), action: a })
    if (!desktop) setOpen(false)
    const firstId = a.kind === "highlight" ? a.ids[0] : a.kind === "ship" ? a.orderId : null
    if (firstId) window.setTimeout(() => document.getElementById(`cp-row-${firstId}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 80)
  }

  const undo = (a: Action) => {
    const prev = applied[a.id]
    if (!prev) return
    setPage(prev)
    setApplied((s) => {
      const n = { ...s }
      delete n[a.id]
      return n
    })
    setToast({ id: uid("t"), text: "Modifica annullata" })
  }

  const resetChat = () => {
    stop()
    setMessages([])
    setApplied({})
  }

  /* Ridimensionamento */
  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    const startX = e.clientX
    const startW = width
    const move = (ev: PointerEvent) => setWidth(Math.min(600, Math.max(320, startW + (startX - ev.clientX))))
    const up = () => {
      setDragging(false)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  const copilotEffects = [
    page.city && { label: `Città: ${page.city}`, clear: () => setPage((p) => ({ ...p, city: null })) },
    page.sort && { label: "Totale decrescente", clear: () => setPage((p) => ({ ...p, sort: null })) },
    page.highlight.length > 0 && { label: `${page.highlight.length} evidenziate`, clear: () => setPage((p) => ({ ...p, highlight: [] })) },
  ].filter(Boolean) as { label: string; clear: () => void }[]

  const late = orders.filter((o) => o.status === "In ritardo").length
  const pending = orders.filter((o) => o.status === "In attesa").length

  const empty = messages.length === 0
  const lastBot = [...messages].reverse().find((m): m is BotMsg => m.role === "assistant")
  const follow = lastBot && lastBot.phase === "done" ? lastBot.script.follow : null

  const quick: [LucideIcon, string][] = [
    [Eye, `Riassumi l'ordine #${selectedOrder.id}`],
    [AlertTriangle, "Quali ordini sono in ritardo?"],
    [MapPin, "Mostra gli ordini di Milano"],
    [ArrowDownWideNarrow, "Ordina per totale più alto"],
    [Mail, "Scrivi un sollecito al cliente"],
  ]

  return (
    <div className="flex h-svh min-h-svh overflow-hidden bg-background text-foreground">
      {/* Navigazione */}
      <aside className="hidden w-60 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground md:flex" aria-label="Navigazione">
        <div className="flex h-14 items-center gap-2.5 px-4">
          <span className="flex size-7 items-center justify-center rounded-lg bg-foreground font-display text-xs font-semibold text-background">OR</span>
          <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Officine Rinaldi</span>
        </div>
        <nav className="grid gap-0.5 px-3 py-2">
          {NAV.map(([Icon, l]) => (
            <a
              key={l}
              href="#"
              aria-current={l === "Ordini" ? "page" : undefined}
              className={cn(
                "relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors",
                l === "Ordini" ? "bg-sidebar-accent font-medium" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
            >
              {l === "Ordini" && <span aria-hidden className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-brand" />}
              <Icon className="size-4 text-muted-foreground" />
              {l}
              {l === "Ordini" && <span className="ml-auto text-xs text-muted-foreground tabular-nums">{pending}</span>}
            </a>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-2.5 border-t p-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-brand/25 to-brand/5 text-xs font-semibold text-brand">MR</span>
          <span className="grid leading-tight">
            <span className="text-sm font-medium">Marco Rinaldi</span>
            <span className="text-xs text-muted-foreground">Amministratore</span>
          </span>
        </div>
      </aside>

      {/* Contenuto */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 md:px-6">
          <span className="flex size-7 items-center justify-center rounded-lg bg-foreground font-display text-xs font-semibold text-background md:hidden">OR</span>
          <label className="relative max-w-sm flex-1">
            <span className="sr-only">Cerca ordini</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca cliente o numero…"
              className="h-9 w-full rounded-[10px] border border-transparent bg-muted/50 pr-3 pl-9 text-sm shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] placeholder:text-muted-foreground hover:bg-muted/70 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
            />
          </label>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="icon" aria-label="Notifiche" className="hidden sm:inline-flex">
              <Bell />
            </Button>
            <Button
              ref={toggleRef}
              variant={open ? "secondary" : "outline"}
              size="sm"
              aria-expanded={open}
              aria-controls="cp-panel"
              onClick={() => setOpen(!open)}
              className="gap-2"
            >
              <Sparkles className="text-brand" />
              <span className="hidden sm:inline">Copilota</span>
              <Kbd className="hidden sm:inline-flex">⌘J</Kbd>
            </Button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl p-4 md:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-semibold tracking-[-0.02em]">Ordini</h1>
                <p className="text-sm text-muted-foreground">Dicembre 2026 · aggiornato alle 09:41</p>
              </div>
              <Button size="sm" variant="outline">
                <SquarePen /> Nuovo ordine
              </Button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                ["Ordini del mese", "128", "+12% su novembre"],
                ["Fatturato", eur.format(48920), "+8,4%"],
                ["In attesa", String(pending), "da lavorare oggi"],
                ["In ritardo", String(late), late ? "richiedono attenzione" : "tutto in orario"],
              ].map(([l, v, d], i) => (
                <div
                  key={l}
                  className="rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"
                >
                  <p className="text-xs text-muted-foreground">{l}</p>
                  <p className={cn("mt-1 font-display text-2xl font-semibold tracking-[-0.03em] tabular-nums", i === 3 && late > 0 && "text-destructive")}>{v}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label="Stato ordine" className="flex gap-1 overflow-x-auto rounded-xl bg-muted/60 p-1 [scrollbar-width:none]">
                {TABS.map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={page.tab === t}
                    onClick={() => setPage((p) => ({ ...p, tab: t }))}
                    className={cn(
                      "h-7 shrink-0 cursor-pointer rounded-lg px-3 text-[13px] font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/20",
                      page.tab === t ? "bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/50" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {copilotEffects.map((e) => (
                <span key={e.label} className="inline-flex h-7 items-center gap-1.5 rounded-full bg-brand/10 pr-1 pl-2.5 text-xs font-medium text-brand ring-1 ring-brand/20 ring-inset motion-safe:animate-[prompto-cp-in_220ms_ease-out]">
                  <Sparkles className="size-3" />
                  {e.label}
                  <button type="button" aria-label={`Rimuovi ${e.label}`} onClick={e.clear} className="flex size-5 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-brand/15 focus-visible:ring-2 focus-visible:ring-brand/40">
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-3 overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full text-sm sm:min-w-[560px]">
                  <caption className="sr-only">Elenco ordini. Seleziona una riga per darla come contesto al Copilota.</caption>
                  <thead>
                    <tr className="border-b text-left text-xs text-muted-foreground">
                      <th className="hidden py-2.5 pr-2 pl-4 font-medium sm:table-cell">Ordine</th>
                      <th className="py-2.5 pr-2 pl-3 font-medium sm:pl-2">Cliente</th>
                      <th className="hidden px-2 py-2.5 font-medium sm:table-cell">Città</th>
                      <th className="hidden px-2 py-2.5 font-medium md:table-cell">Data</th>
                      <th className="px-2 py-2.5 text-right font-medium" aria-sort={page.sort ? "descending" : "none"}>
                        Totale
                      </th>
                      <th className="py-2.5 pr-3 pl-2 font-medium sm:pr-4">Stato</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((o) => {
                      const hl = page.highlight.includes(o.id)
                      const sel = o.id === selected
                      return (
                        <tr
                          key={hl ? `${o.id}-${flash}` : o.id}
                          id={`cp-row-${o.id}`}
                          aria-selected={sel}
                          tabIndex={0}
                          onClick={() => setSelected(o.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault()
                              setSelected(o.id)
                            }
                          }}
                          className={cn(
                            "relative cursor-pointer border-b outline-none transition-colors last:border-0 focus-visible:bg-accent",
                            sel ? "bg-accent/70" : "hover:bg-muted/40",
                            hl && "bg-brand/[0.07] hover:bg-brand/10 motion-safe:animate-[prompto-cp-flash_1.4s_ease-out] dark:bg-brand/[0.12]"
                          )}
                        >
                          <td className="relative hidden py-3 pr-2 pl-4 font-mono sm:table-cell text-[13px] font-medium">
                            {(hl || sel) && <span aria-hidden className={cn("absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full", hl ? "bg-brand" : "bg-foreground/30")} />}
                            #{o.id}
                          </td>
                          <td className="relative py-3 pr-2 pl-3 sm:px-2">
                            {(hl || sel) && <span aria-hidden className={cn("absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full sm:hidden", hl ? "bg-brand" : "bg-foreground/30")} />}
                            <span className="font-medium">{o.client}</span>
                            <span className="block text-xs text-muted-foreground sm:hidden">
                              <span className="font-mono">#{o.id}</span> · {o.city}
                            </span>
                          </td>
                          <td className="hidden px-2 py-3 text-muted-foreground sm:table-cell">{o.city}</td>
                          <td className="hidden px-2 py-3 text-muted-foreground md:table-cell">{o.date}</td>
                          <td className="px-2 py-3 text-right font-medium whitespace-nowrap tabular-nums">{eur.format(o.total)}</td>
                          <td className="py-3 pr-3 pl-2 sm:pr-4">
                            <Badge variant={statusBadge[o.status]} dot>
                              {o.status}
                            </Badge>
                            {hl && <span className="sr-only"> · evidenziato dal Copilota</span>}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {visible.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">Nessun ordine con questi filtri.</p>}
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Suggerimento: seleziona una riga e chiedi al Copilota di agire su quell'ordine.
            </p>
          </div>
        </main>
      </div>

      {/* Overlay mobile */}
      {!desktop && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className={cn("fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px] transition-opacity duration-200 motion-reduce:transition-none", open ? "opacity-100" : "pointer-events-none opacity-0")}
        />
      )}

      {/* Copilota */}
      <aside
        ref={panelRef}
        id="cp-panel"
        aria-label="Copilota"
        inert={!open}
        style={desktop ? { width: open ? width : 0 } : undefined}
        className={cn(
          "z-40 flex shrink-0 flex-col overflow-hidden bg-card",
          desktop
            ? cn("relative h-full border-l", !dragging && "transition-[width] duration-200 ease-out motion-reduce:transition-none", !open && "border-l-0")
            : cn(
                "fixed inset-y-0 right-0 w-full transition-[transform,visibility] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:w-[420px] motion-reduce:transition-none",
                open ? "visible translate-x-0 shadow-[0_0_0_1px_var(--border),0_24px_64px_-12px_rgb(0_0_0/0.35)]" : "invisible translate-x-full"
              )
        )}
      >
        {desktop && open && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Ridimensiona il Copilota"
            aria-valuemin={320}
            aria-valuemax={600}
            aria-valuenow={width}
            tabIndex={0}
            onPointerDown={startDrag}
            onDoubleClick={() => setWidth(400)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setWidth((w) => Math.min(600, w + 16))
              if (e.key === "ArrowRight") setWidth((w) => Math.max(320, w - 16))
            }}
            className="group absolute inset-y-0 left-0 z-10 w-2 -translate-x-1 cursor-col-resize outline-none"
          >
            <span className={cn("absolute inset-y-0 left-1 w-px transition-colors group-hover:bg-brand/60 group-focus-visible:bg-brand", dragging && "bg-brand")} />
          </div>
        )}

        <div className="flex h-full flex-col" style={desktop ? { width } : undefined}>
          <div className="flex h-14 shrink-0 items-center gap-1.5 border-b px-3">
            <span className="flex size-7 items-center justify-center rounded-lg bg-foreground text-background bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_3px_color-mix(in_oklch,var(--brand)_16%,transparent)]">
              <PromptoMark className="size-4" />
            </span>
            <h2 className="ml-1 font-display text-[15px] font-semibold tracking-[-0.02em]">Copilota</h2>
            <ModelSelector models={models} value={model} onValueChange={setModel} variant="ghost" className="ml-1 h-7 px-2 text-xs" />
            <div className="ml-auto flex items-center">
              <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Nuova conversazione" onClick={resetChat} disabled={empty}>
                <SquarePen />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                aria-label="Chiudi il Copilota (⌘J)"
                onClick={() => {
                  setOpen(false)
                  toggleRef.current?.focus()
                }}
              >
                {desktop ? <PanelRightClose /> : <X />}
              </Button>
            </div>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            <div role="log" aria-live="polite" aria-label="Conversazione con il Copilota" className="flex flex-col gap-5 p-4">
              {empty && (
                <div className="motion-safe:animate-[prompto-cp-in_260ms_ease-out]">
                  <p className="font-display text-xl font-semibold tracking-[-0.02em]">Ciao Marco,</p>
                  <p className="mt-1 text-sm text-muted-foreground">vedo la pagina che stai guardando. Chiedimi di analizzare, filtrare o modificare gli ordini.</p>
                  <ul className="mt-5 grid gap-1.5">
                    {quick.map(([Icon, q]) => (
                      <li key={q}>
                        <button
                          type="button"
                          onClick={() => send(q)}
                          className="group flex w-full cursor-pointer items-center gap-3 rounded-xl bg-muted/40 px-3 py-2.5 text-left text-sm shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow,transform] duration-150 hover:bg-brand/[0.06] hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border))] focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:active:scale-[0.99]"
                        >
                          <Icon className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" />
                          {q}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {messages.map((m) =>
                m.role === "user" ? (
                  <ChatMessage key={m.id} from="user" className="motion-safe:animate-[prompto-cp-in_200ms_ease-out]">
                    {m.context && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Eye className="size-3" /> {m.context}
                      </span>
                    )}
                    <ChatMessageContent className="max-w-[90%] px-3.5 py-2 text-sm leading-6 sm:max-w-[90%]">{m.text}</ChatMessageContent>
                  </ChatMessage>
                ) : (
                  <BotMessage key={m.id} msg={m} applied={applied} onApply={apply} onUndo={undo} onStreamDone={streamDone} />
                )
              )}
            </div>
          </div>

          <div className="shrink-0 border-t p-3">
            {follow && (
              <Suggestions aria-label="Domande successive" showArrows={false} className="mb-2 [&_[data-slot=suggestion]]:h-8 [&_[data-slot=suggestion]]:px-3 [&_[data-slot=suggestion]]:text-[13px]">
                {follow.map((f) => (
                  <Suggestion key={f} suggestion={f} onSelect={send}>
                    {f}
                  </Suggestion>
                ))}
              </Suggestions>
            )}
            <div className="mb-2 flex flex-wrap items-center gap-1.5" aria-live="polite">
              {withContext ? (
                <span key={selectedOrder.id} className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-full bg-brand/10 pr-1 pl-2.5 text-xs text-brand ring-1 ring-brand/20 ring-inset motion-safe:animate-[prompto-cp-pop_260ms_ease-out]">
                  <Eye className="size-3.5 shrink-0" />
                  <span className="truncate">
                    Stai guardando: <strong className="font-semibold">Ordine #{selectedOrder.id}</strong>
                  </span>
                  <button type="button" aria-label="Rimuovi il contesto" onClick={() => setWithContext(false)} className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none hover:bg-brand/15 focus-visible:ring-2 focus-visible:ring-brand/40">
                    <X className="size-3" />
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setWithContext(true)} className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground ring-1 ring-border ring-inset outline-none hover:text-foreground focus-visible:ring-brand/40">
                  <Eye className="size-3.5" /> Aggiungi la pagina come contesto
                </button>
              )}
              {(page.city || page.tab !== "Tutti") && (
                <span className="inline-flex h-7 items-center gap-1 rounded-full bg-muted/70 px-2.5 text-xs text-muted-foreground ring-1 ring-border ring-inset">
                  <Filter className="size-3" /> {page.city ?? page.tab} · {visible.length} righe
                </span>
              )}
            </div>
            <PromptInput value={value} onValueChange={setValue} status={status} onSubmit={({ text }) => send(text)} onStop={stop} className="rounded-xl bg-background">
              <PromptInputTextarea placeholder="Chiedi al Copilota…" maxHeight={140} className="px-3 pt-2.5 pb-1 text-sm" />
              <PromptInputToolbar>
                <PromptInputTools>
                  <span className="px-1.5 text-[11px] text-muted-foreground">Le azioni si applicano solo dopo la tua conferma</span>
                </PromptInputTools>
                <PromptInputSubmit />
              </PromptInputToolbar>
            </PromptInput>
          </div>
        </div>
      </aside>

      {/* Toast con annulla */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-foreground py-2 pr-2 pl-3.5 text-sm text-background shadow-[0_12px_32px_-8px_rgb(0_0_0/0.4)] motion-safe:animate-[prompto-cp-toast_240ms_ease-out]"
        >
          <Sparkles className="size-4 text-brand" />
          <span className="whitespace-nowrap">{toast.text}</span>
          {toast.action && toast.action.kind !== "copy" && (
            <button
              type="button"
              onClick={() => {
                undo(toast.action!)
              }}
              className="cursor-pointer rounded-lg px-2 py-1 font-medium text-background/80 outline-none hover:bg-background/10 hover:text-background focus-visible:ring-2 focus-visible:ring-brand"
            >
              Annulla
            </button>
          )}
          {!desktop && !open && (
            <button type="button" onClick={() => setOpen(true)} className="cursor-pointer rounded-lg px-2 py-1 font-medium text-background/80 outline-none hover:bg-background/10 focus-visible:ring-2 focus-visible:ring-brand">
              <PanelRightOpen className="size-4" />
              <span className="sr-only">Riapri il Copilota</span>
            </button>
          )}
        </div>
      )}

      <style href="prompto-copilot-sidebar" precedence="prompto">{`
@keyframes prompto-cp-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes prompto-cp-pop{0%{transform:scale(.92);opacity:.4}100%{transform:none;opacity:1}}
@keyframes prompto-cp-flash{0%,30%{background-color:color-mix(in oklch,var(--brand) 24%,transparent)}}
@keyframes prompto-cp-toast{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
`}</style>
    </div>
  )
}

function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}
