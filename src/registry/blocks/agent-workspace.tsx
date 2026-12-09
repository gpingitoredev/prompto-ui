import * as React from "react"
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  Circle,
  Clock,
  Coins,
  Eye,
  EyeOff,
  File,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Folder,
  Globe,
  Hand,
  Lock,
  Mail,
  MessageSquare,
  Monitor,
  MousePointer2,
  Pause,
  Play,
  RotateCw,
  Search,
  ShieldCheck,
  Square,
  SquareTerminal,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatMessage, ChatMessageContent, Markdown } from "@/components/ui/chat-message"
import { PromptInput, PromptInputSubmit, PromptInputTextarea, PromptInputToolbar, PromptInputTools } from "@/components/ui/prompt-input"
import { StreamingCursor, useStreamingText } from "@/components/ui/streaming-text"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"

/* ───────────────── Dati simulati ───────────────── */

const TASK = "Trova 5 fornitori italiani di packaging compostabile per la nostra linea di biscotti, confronta prezzi e tempi di consegna e chiedi un preventivo ai 3 migliori."

const SUPPLIERS = [
  { name: "EcoPack Italia", domain: "ecopack-italia.it", city: "Treviso", price: "0,18 €", moq: "2.000", days: "10 gg", hue: 150 },
  { name: "BioBox", domain: "biobox.eu", city: "Bologna", price: "0,16 €", moq: "5.000", days: "14 gg", hue: 60 },
  { name: "Verde Carta", domain: "verdecarta.it", city: "Lucca", price: "0,22 €", moq: "1.000", days: "6 gg", hue: 120 },
  { name: "Natura Imballaggi", domain: "naturaimballaggi.com", city: "Bergamo", price: "0,24 €", moq: "3.000", days: "12 gg", hue: 200 },
  { name: "PackLab", domain: "packlab.it", city: "Napoli", price: "0,21 €", moq: "10.000", days: "9 gg", hue: 20 },
]

const FILES: Record<string, string> = {
  "estrai_prezzi.py": `import csv, pathlib
from parser import leggi_listino

fonti = pathlib.Path("fonti").glob("*.html")
righe = [leggi_listino(f) for f in fonti]

with open("fornitori.csv", "w") as out:
    w = csv.DictWriter(out, fieldnames=righe[0].keys())
    w.writeheader()
    w.writerows(righe)

print(f"✓ Salvati {len(righe)} fornitori")`,
  "fornitori.csv": ["fornitore,città,prezzo_pezzo,minimo,consegna", ...SUPPLIERS.map((s) => `${s.name},${s.city},${s.price},${s.moq},${s.days}`)].join("\n"),
  "confronto.md": `### Confronto fornitori

- **BioBox** — prezzo più basso (0,16 €), ma minimo di 5.000 pezzi
- **EcoPack Italia** — miglior equilibrio tra prezzo e minimo d'ordine
- **Verde Carta** — consegna più rapida (6 giorni), minimo di soli 1.000 pezzi
- Natura Imballaggi e PackLab escono dalla rosa: più cari o con minimi troppo alti`,
  "report.md": `### Packaging compostabile — report

Ho confrontato **5 fornitori** certificati EN 13432. Per un primo lotto di **3.000 confezioni**:

1. **EcoPack Italia** — 540 € totali, consegna in 10 giorni
2. **Verde Carta** — 660 € totali, consegna in 6 giorni
3. **BioBox** — 800 € (minimo 5.000 pezzi), consegna in 14 giorni

**Consiglio:** EcoPack per il lancio, Verde Carta come fornitore di riserva per i riordini urgenti.

> Richieste di preventivo inviate il 9 dicembre: risposta attesa entro 3 giorni lavorativi.`,
}

const FILE_ORDER = ["fonti/", "estrai_prezzi.py", "fornitori.csv", "confronto.md", "report.md"]

type Page = { kind: "blank" } | { kind: "search" } | { kind: "supplier"; index: number } | { kind: "mail"; sent: boolean }
type TermLine = { kind: "cmd" | "out" | "ok" | "dim"; text: string }
type View = "browser" | "terminal" | "files"

type Event =
  | { at: number; kind: "say"; text: string }
  | { at: number; kind: "page"; page: Page }
  | { at: number; kind: "cursor"; x: number; y: number; click?: boolean }
  | { at: number; kind: "term"; line: TermLine }
  | { at: number; kind: "file"; path: string }
  | { at: number; kind: "tool"; status: ToolCallStatus }
  | { at: number; kind: "approval" }
  | { at: number; kind: "final" }

type Step = { title: string; duration: number; events: Event[]; gated?: boolean }

const term = (at: number, kind: TermLine["kind"], text: string): Event => ({ at, kind: "term", line: { kind, text } })

const STEPS: Step[] = [
  {
    title: "Definire criteri e vincoli",
    duration: 2600,
    events: [{ at: 200, kind: "say", text: "Ho capito. Criteri: certificazione **EN 13432**, produzione in Italia, minimo d'ordine gestibile per un lancio di circa **3.000 confezioni**." }],
  },
  {
    title: "Cercare fornitori sul web",
    duration: 6200,
    events: [
      { at: 0, kind: "page", page: { kind: "search" } },
      { at: 300, kind: "cursor", x: 46, y: 13, click: true },
      { at: 2600, kind: "cursor", x: 28, y: 33 },
      { at: 3600, kind: "cursor", x: 28, y: 33, click: true },
      { at: 4400, kind: "say", text: "Ho trovato 8 risultati: tengo i **5 produttori** con certificazione verificabile sul sito." },
    ],
  },
  {
    title: "Visitare i siti dei fornitori",
    duration: 7800,
    events: [
      { at: 0, kind: "page", page: { kind: "supplier", index: 0 } },
      { at: 900, kind: "cursor", x: 62, y: 70 },
      { at: 2600, kind: "page", page: { kind: "supplier", index: 1 } },
      { at: 3400, kind: "cursor", x: 55, y: 74 },
      { at: 5200, kind: "page", page: { kind: "supplier", index: 2 } },
      { at: 6000, kind: "cursor", x: 70, y: 66 },
      { at: 7000, kind: "file", path: "fonti/" },
    ],
  },
  {
    title: "Estrarre prezzi e minimi d'ordine",
    duration: 6600,
    events: [
      { at: 0, kind: "file", path: "estrai_prezzi.py" },
      { at: 200, kind: "tool", status: "running" },
      term(400, "cmd", "python estrai_prezzi.py --fonti fonti/ --out fornitori.csv"),
      term(1100, "dim", "Caricamento di 5 pagine salvate…"),
      ...SUPPLIERS.map((s, i) => term(1700 + i * 650, "out", `→ ${s.name.padEnd(20, ".")} ${s.price} · min ${s.moq}`)),
      term(5200, "ok", "✓ Salvati 5 fornitori in fornitori.csv"),
      { at: 5400, kind: "file", path: "fornitori.csv" },
      { at: 5600, kind: "tool", status: "completed" },
    ],
  },
  {
    title: "Confrontare costi e tempi",
    duration: 5200,
    events: [
      term(0, "cmd", "python confronta.py fornitori.csv --lotto 3000"),
      term(700, "out", "fornitore            totale   consegna"),
      term(1000, "out", "EcoPack Italia       540 €    10 gg"),
      term(1300, "out", "Verde Carta          660 €     6 gg"),
      term(1600, "out", "BioBox               800 €    14 gg"),
      term(1900, "dim", "Natura Imballaggi    720 €    12 gg"),
      term(2200, "dim", "PackLab             2100 €     9 gg  (minimo 10.000)"),
      term(2800, "ok", "✓ confronto.md scritto"),
      { at: 3000, kind: "file", path: "confronto.md" },
      { at: 3800, kind: "say", text: "**EcoPack Italia** è il miglior compromesso; **Verde Carta** consegna più in fretta. Escludo PackLab: il minimo di 10.000 pezzi è troppo alto." },
    ],
  },
  {
    title: "Richiedere i preventivi via email",
    duration: 3600,
    gated: true,
    events: [
      { at: 0, kind: "approval" },
      { at: 100, kind: "page", page: { kind: "mail", sent: false } },
      { at: 600, kind: "cursor", x: 16, y: 86 },
      { at: 1500, kind: "cursor", x: 16, y: 86, click: true },
      { at: 1700, kind: "page", page: { kind: "mail", sent: true } },
      { at: 2400, kind: "say", text: "Ho inviato **3 richieste di preventivo**. Ti avviso appena rispondono." },
    ],
  },
  {
    title: "Scrivere il report finale",
    duration: 3800,
    events: [
      { at: 0, kind: "file", path: "report.md" },
      { at: 3400, kind: "final" },
    ],
  },
]

const starts = STEPS.reduce<number[]>((acc, _s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + STEPS[i - 1].duration], [])
const TOTAL = starts[starts.length - 1] + STEPS[STEPS.length - 1].duration
type FlatEvent = Event & { abs: number; step: number }
const TIMELINE: FlatEvent[] = STEPS.flatMap((s, i) => s.events.map((e) => ({ ...e, abs: starts[i] + e.at, step: i }))).sort((a, b) => a.abs - b.abs)

/* ───────────────── Tipi di stato ───────────────── */

type RunStatus = "running" | "paused" | "approval" | "done" | "stopped"
type Msg =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "agent"; text: string }
  | { id: string; kind: "plan" }
  | { id: string; kind: "tool" }
  | { id: string; kind: "approval" }
  | { id: string; kind: "final" }

let seq = 0
const uid = () => `e${++seq}`

const fmtTime = (ms: number) => {
  const s = Math.floor(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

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

/* ───────────────── Piano (markup locale) ───────────────── */

type StepState = "pending" | "running" | "done" | "waiting" | "skipped" | "cancelled" | "paused"

function StepIcon({ state }: { state: StepState }) {
  if (state === "done")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground motion-safe:animate-[prompto-aw-pop_260ms_ease-out]">
        <Check className="size-3" strokeWidth={3} />
      </span>
    )
  if (state === "running")
    return (
      <span className="relative flex size-5 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-brand/25" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand motion-safe:animate-spin" />
        <span className="size-1.5 rounded-full bg-brand" />
      </span>
    )
  if (state === "paused")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-muted text-muted-foreground ring-1 ring-border ring-inset">
        <Pause className="size-2.5 fill-current" />
      </span>
    )
  if (state === "waiting")
    return (
      <span className="relative flex size-5 items-center justify-center rounded-full bg-warning/20 text-[color-mix(in_oklch,var(--warning)_60%,var(--foreground))]">
        <span className="absolute inset-0 rounded-full ring-2 ring-warning/40 motion-safe:animate-ping" />
        <Hand className="size-3" />
      </span>
    )
  if (state === "skipped" || state === "cancelled")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <X className="size-3" />
      </span>
    )
  return <Circle className="size-5 text-border" strokeWidth={1.5} />
}

const stateText: Record<StepState, string> = {
  pending: "da fare",
  running: "in corso",
  done: "completato",
  waiting: "attende la tua approvazione",
  skipped: "saltato",
  cancelled: "annullato",
  paused: "in pausa",
}

function PlanCard({ states, notes, t }: { states: StepState[]; notes: Record<number, string[]>; t: number }) {
  const done = states.filter((s) => s === "done").length
  return (
    <div className="rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-sm font-semibold tracking-[-0.01em]">Piano</p>
        <span className="text-xs text-muted-foreground tabular-nums">
          {done} di {states.length}
        </span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Avanzamento del piano" aria-valuemin={0} aria-valuemax={states.length} aria-valuenow={done}>
        <div className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${(done / states.length) * 100}%` }} />
      </div>
      <ol className="mt-3 grid gap-0.5">
        {STEPS.map((s, i) => {
          const st = states[i]
          const active = st === "running" || st === "waiting" || st === "paused"
          const elapsed = Math.max(0, Math.min(s.duration, t - starts[i]))
          return (
            <li key={s.title} className={cn("relative flex gap-3 rounded-lg px-2 py-1.5 transition-colors", active && "bg-muted/60")}>
              {i < STEPS.length - 1 && <span aria-hidden className={cn("absolute top-7 bottom-[-6px] left-[17.5px] w-px", st === "done" ? "bg-brand/40" : "bg-border")} />}
              <span className="relative mt-px">
                <StepIcon state={st} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm leading-5", st === "pending" && "text-muted-foreground", (st === "skipped" || st === "cancelled") && "text-muted-foreground line-through", active && "font-medium")}>
                  {s.title}
                  <span className="sr-only"> — {stateText[st]}</span>
                </p>
                {st === "waiting" && <p className="text-xs text-[color-mix(in_oklch,var(--warning)_60%,var(--foreground))]">Attende la tua approvazione</p>}
                {st === "running" && (
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {(elapsed / 1000).toFixed(0)} s · in corso
                  </p>
                )}
                {notes[i]?.map((n) => (
                  <p key={n} className="mt-0.5 flex items-start gap-1 text-xs text-brand">
                    <ChevronRight className="mt-0.5 size-3 shrink-0" /> {n}
                  </p>
                ))}
              </div>
              {st === "done" && <span className="pt-0.5 text-[11px] text-muted-foreground tabular-nums">{(s.duration / 1000).toFixed(0)} s</span>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ───────────────── Messaggi ───────────────── */

function AgentText({ text }: { text: string }) {
  const s = useStreamingText(text, { speed: 120 })
  return <Markdown content={s.text} className="text-sm leading-6" trailing={!s.done ? <StreamingCursor /> : null} />
}

const agentAvatar = <Bot />

function ApprovalCard({ decision, onDecide }: { decision: "pending" | "approved" | "rejected"; onDecide: (d: "approved" | "rejected") => void }) {
  const recipients = SUPPLIERS.slice(0, 3)
  return (
    <div
      role="group"
      aria-labelledby="aw-approval-title"
      className={cn(
        "overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        decision === "pending" && "shadow-[0_0_0_1px_color-mix(in_oklch,var(--warning)_55%,var(--border)),0_0_0_4px_color-mix(in_oklch,var(--warning)_14%,transparent),0_12px_32px_-16px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_color-mix(in_oklch,var(--warning)_45%,var(--border)),0_0_0_4px_color-mix(in_oklch,var(--warning)_12%,transparent)]"
      )}
    >
      <div className="flex items-start gap-3 p-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-warning/15 text-[color-mix(in_oklch,var(--warning)_60%,var(--foreground))]">
          <ShieldCheck className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p id="aw-approval-title" className="font-display text-sm font-semibold tracking-[-0.01em]">
            Posso inviare 3 email a tuo nome?
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">Azione esterna: l'agente si ferma finché non decidi.</p>
        </div>
      </div>
      <div className="grid gap-2 border-t bg-muted/30 px-4 py-3 text-sm">
        <div className="flex flex-wrap gap-1.5">
          {recipients.map((r) => (
            <span key={r.domain} className="inline-flex h-6 items-center gap-1.5 rounded-full bg-background px-2 text-xs shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
              <Mail className="size-3 text-muted-foreground" /> commerciale@{r.domain}
            </span>
          ))}
        </div>
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-1 rounded text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand/40 [&::-webkit-details-marker]:hidden">
            <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" /> Anteprima del messaggio
          </summary>
          <div className="mt-2 rounded-lg bg-background p-3 text-xs leading-5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
            <p className="font-semibold">Oggetto: Richiesta preventivo — 3.000 confezioni compostabili</p>
            <p className="mt-1.5 text-foreground/80">
              Buongiorno, siamo Biscottificio Aurelia di Parma. Vi chiediamo un preventivo per 3.000 confezioni certificate EN 13432 (formato 18×12 cm), con tempi di consegna e condizioni di pagamento. Grazie.
            </p>
          </div>
        </details>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
        {decision === "pending" ? (
          <>
            <Button size="sm" variant="brand" onClick={() => onDecide("approved")}>
              <Check /> Approva e invia
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDecide("rejected")}>
              Rifiuta
            </Button>
            <span className="ml-auto text-xs text-muted-foreground">Nessuna email partirà senza il tuo ok</span>
          </>
        ) : decision === "approved" ? (
          <Badge variant="success" dot>
            Approvata · email inviate
          </Badge>
        ) : (
          <Badge variant="secondary">Rifiutata · passo saltato</Badge>
        )}
      </div>
    </div>
  )
}

function FinalCard({ onOpen }: { onOpen: (path: string) => void }) {
  return (
    <div className="grid gap-3">
      <Markdown
        className="text-sm leading-6"
        content={`Fatto. Ho confrontato **5 fornitori** e la scelta consigliata è **EcoPack Italia** (540 € per 3.000 pezzi, consegna in 10 giorni), con Verde Carta come riserva.`}
      />
      <div className="grid gap-1.5 sm:grid-cols-2">
        {["report.md", "fornitori.csv"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => onOpen(f)}
            className="group flex cursor-pointer items-center gap-2.5 rounded-xl bg-card p-2.5 text-left shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-[box-shadow,transform] hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,var(--border)),0_4px_12px_-6px_rgb(0_0_0/0.15)] focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:active:scale-[0.98] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground group-hover:text-brand">
              {f.endsWith(".csv") ? <FileSpreadsheet className="size-4" /> : <FileText className="size-4" />}
            </span>
            <span className="grid min-w-0 leading-tight">
              <span className="truncate text-sm font-medium">{f}</span>
              <span className="text-xs text-muted-foreground">Apri nei file</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ───────────────── Computer: Browser ───────────────── */

function urlOf(p: Page) {
  if (p.kind === "search") return "cerca.example/?q=packaging+compostabile+fornitori+italia"
  if (p.kind === "supplier") return `${SUPPLIERS[p.index].domain}/listino-ingrosso`
  if (p.kind === "mail") return "posta.aurelia.it/scrivi"
  return "about:blank"
}

function BrowserPage({ page }: { page: Page }) {
  if (page.kind === "blank")
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
        <Globe className="size-8 text-border" />
        Il browser si attiverà al primo passo
      </div>
    )
  if (page.kind === "search")
    return (
      <div className="p-5 md:p-8">
        <div className="flex max-w-xl items-center gap-2 rounded-full bg-muted/60 px-4 py-2.5 text-sm shadow-[inset_0_0_0_1px_var(--border)]">
          <Search className="size-4 text-muted-foreground" />
          <span className="truncate">packaging compostabile fornitori italia</span>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Circa 41.200 risultati</p>
        <ul className="mt-3 grid max-w-xl gap-5">
          {SUPPLIERS.map((s, i) => (
            <li key={s.domain} className={cn("rounded-lg transition-colors", i === 0 && "motion-safe:animate-[prompto-aw-hl_2s_ease-out_2.2s_both]")}>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-3.5 rounded-full" style={{ background: `oklch(0.6 0.12 ${s.hue})` }} /> {s.domain}
              </p>
              <p className="mt-0.5 font-medium text-brand">{s.name} — imballaggi compostabili per alimenti</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                Produzione a {s.city}. Sacchetti e scatole certificati EN 13432, stampa personalizzata, consegna in tutta Italia.
              </p>
            </li>
          ))}
        </ul>
      </div>
    )
  if (page.kind === "supplier") {
    const s = SUPPLIERS[page.index]
    return (
      <div>
        <div className="flex items-center justify-between border-b px-5 py-3 md:px-8">
          <span className="flex items-center gap-2 font-display text-sm font-semibold">
            <span className="size-5 rounded-md" style={{ background: `oklch(0.6 0.12 ${s.hue})` }} />
            {s.name}
          </span>
          <span className="hidden gap-4 text-xs text-muted-foreground sm:flex">
            <span>Prodotti</span>
            <span>Certificazioni</span>
            <span>Contatti</span>
          </span>
        </div>
        <div className="p-5 md:p-8">
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Listino ingrosso 2026</p>
          <h3 className="mt-1 max-w-md font-display text-xl font-semibold tracking-[-0.02em] md:text-2xl">Confezioni compostabili per forni e pasticcerie</h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant="success">EN 13432</Badge>
            <Badge variant="secondary">Made in {s.city}</Badge>
            <Badge variant="secondary">Stampa a 4 colori</Badge>
          </div>
          <div className="mt-5 max-w-md overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--border)]">
            {[
              ["Prezzo al pezzo", s.price],
              ["Minimo d'ordine", `${s.moq} pz`],
              ["Consegna", s.days],
            ].map(([k, v], i) => (
              <div key={k} className={cn("flex justify-between px-4 py-2.5 text-sm", i > 0 && "border-t", i === 0 && "bg-brand/[0.06]")}>
                <span className="text-muted-foreground">{k}</span>
                <span className="font-semibold tabular-nums">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div className="p-5 md:p-8">
      {page.sent ? (
        <div className="flex max-w-md flex-col items-start gap-3 motion-safe:animate-[prompto-aw-in_240ms_ease-out]">
          <span className="flex size-10 items-center justify-center rounded-full bg-success/10 text-success">
            <Check className="size-5" />
          </span>
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">3 messaggi inviati</p>
          <ul className="grid gap-1 text-sm text-muted-foreground">
            {SUPPLIERS.slice(0, 3).map((s) => (
              <li key={s.domain}>commerciale@{s.domain}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="max-w-lg rounded-xl text-sm shadow-[0_0_0_1px_var(--border)]">
          <div className="border-b px-4 py-2.5">
            <span className="text-muted-foreground">A: </span>
            {SUPPLIERS.slice(0, 3).map((s) => `commerciale@${s.domain}`).join(", ")}
          </div>
          <div className="border-b px-4 py-2.5 font-medium">Richiesta preventivo — 3.000 confezioni compostabili</div>
          <div className="px-4 py-3 text-foreground/80">Buongiorno, siamo Biscottificio Aurelia di Parma. Vi chiediamo un preventivo per 3.000 confezioni certificate EN 13432…</div>
          <div className="px-4 pb-3">
            <span className="inline-flex h-8 items-center rounded-[9px] bg-brand px-3 text-[13px] font-medium text-brand-foreground">Invia</span>
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────────────── Computer: File ───────────────── */

function FileIcon({ path }: { path: string }) {
  if (path.endsWith("/")) return <Folder className="size-4" />
  if (path.endsWith(".py")) return <FileCode2 className="size-4" />
  if (path.endsWith(".csv")) return <FileSpreadsheet className="size-4" />
  if (path.endsWith(".md")) return <FileText className="size-4" />
  return <File className="size-4" />
}

function FilePreview({ path }: { path: string | null }) {
  if (!path) return <p className="p-6 text-sm text-muted-foreground">Nessun file ancora. I file creati dall'agente compariranno qui.</p>
  if (path === "fonti/")
    return (
      <ul className="grid gap-1 p-4 font-mono text-xs">
        {SUPPLIERS.map((s) => (
          <li key={s.domain} className="flex items-center gap-2 text-muted-foreground">
            <File className="size-3.5" /> {s.domain.split(".")[0]}.html
          </li>
        ))}
      </ul>
    )
  const content = FILES[path]
  if (path.endsWith(".csv")) {
    const [head, ...rows] = content.split("\n").map((r) => r.split(","))
    return (
      <div className="overflow-x-auto p-4">
        <table className="w-full min-w-[440px] text-xs">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              {head.map((h) => (
                <th key={h} className="px-2 py-2 font-mono font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b last:border-0">
                {r.map((c, i) => (
                  <td key={i} className={cn("px-2 py-2", i === 0 ? "font-medium" : "tabular-nums text-foreground/80")}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (path.endsWith(".md")) return <Markdown content={content} className="p-5 text-sm leading-6" />
  return (
    <pre className="overflow-x-auto p-4 font-mono text-xs leading-5 text-foreground/85">
      {content.split("\n").map((l, i) => (
        <div key={i} className="flex gap-4">
          <span className="w-4 shrink-0 text-right text-muted-foreground/60 select-none">{i + 1}</span>
          <span>{l || " "}</span>
        </div>
      ))}
    </pre>
  )
}

/* ───────────────── Blocco ───────────────── */

export default function AgentWorkspace() {
  const wide = useMediaQuery("(min-width: 1024px)")
  const [t, setT] = React.useState(0)
  const [status, setStatus] = React.useState<RunStatus>("running")
  const [speed, setSpeed] = React.useState<1 | 2>(1)
  const [decision, setDecision] = React.useState<"pending" | "approved" | "rejected">("pending")
  const [messages, setMessages] = React.useState<Msg[]>(() => [
    { id: uid(), kind: "user", text: TASK },
    { id: uid(), kind: "agent", text: "Perfetto, ho preparato un piano in 7 passi. Puoi seguirmi nel pannello **Computer**, mettermi in pausa o darmi nuove istruzioni in qualsiasi momento." },
    { id: uid(), kind: "plan" },
  ])
  const [page, setPage] = React.useState<Page>({ kind: "blank" })
  const [loading, setLoading] = React.useState(0)
  const [cursor, setCursor] = React.useState<{ x: number; y: number; click: number } | null>(null)
  const [lines, setLines] = React.useState<TermLine[]>([{ kind: "dim", text: "agente@sandbox:~/fornitori — sessione avviata" }])
  const [files, setFiles] = React.useState<string[]>([])
  const [unseen, setUnseen] = React.useState<string[]>([])
  const [openFile, setOpenFile] = React.useState<string | null>(null)
  const [toolStatus, setToolStatus] = React.useState<ToolCallStatus>("pending")
  const [view, setView] = React.useState<View>("browser")
  const [follow, setFollow] = React.useState(true)
  const [pane, setPane] = React.useState<"chat" | "computer">("chat")
  const [activity, setActivity] = React.useState(false)
  const [notes, setNotes] = React.useState<Record<number, string[]>>({})
  const [confirmStop, setConfirmStop] = React.useState(false)
  const [value, setValue] = React.useState("")
  const [actions, setActions] = React.useState(0)
  const fired = React.useRef(0)
  const followRef = React.useRef(follow)
  followRef.current = follow
  const paneRef = React.useRef(pane)
  paneRef.current = pane
  const chatRef = React.useRef<HTMLDivElement>(null)
  const termRef = React.useRef<HTMLDivElement>(null)

  /* Orologio dell'agente: avanza solo quando è in esecuzione */
  React.useEffect(() => {
    if (status !== "running") return
    const id = window.setInterval(() => setT((v) => Math.min(TOTAL, v + 100 * speed)), 100)
    return () => window.clearInterval(id)
  }, [status, speed])

  const show = React.useCallback((v: View) => {
    if (followRef.current) setView(v)
    if (paneRef.current === "chat") setActivity(true)
  }, [])

  /* Esegue gli eventi della timeline fino a t */
  React.useEffect(() => {
    while (fired.current < TIMELINE.length && TIMELINE[fired.current].abs <= t) {
      const e = TIMELINE[fired.current]
      if (e.kind === "approval") {
        if (decision === "pending") {
          if (status === "running") {
            setStatus("approval")
            setMessages((m) => (m.some((x) => x.kind === "approval") ? m : [...m, { id: uid(), kind: "approval" }]))
          }
          return
        }
        fired.current++
        continue
      }
      fired.current++
      if (STEPS[e.step].gated && decision === "rejected") continue
      setActions((a) => a + 1)
      switch (e.kind) {
        case "say":
          setMessages((m) => [...m, { id: uid(), kind: "agent", text: e.text }])
          break
        case "page":
          setPage(e.page)
          setLoading((l) => l + 1)
          show("browser")
          break
        case "cursor":
          setCursor((c) => ({ x: e.x, y: e.y, click: e.click ? (c?.click ?? 0) + 1 : (c?.click ?? 0) }))
          break
        case "term":
          setLines((l) => [...l, e.line])
          show("terminal")
          break
        case "file":
          setFiles((f) => (f.includes(e.path) ? f : [...f, e.path]))
          setUnseen((u) => [...u, e.path])
          setOpenFile(e.path)
          show("files")
          break
        case "tool":
          setToolStatus(e.status)
          if (e.status === "running") setMessages((m) => [...m, { id: uid(), kind: "tool" }])
          break
        case "final":
          setMessages((m) => [...m, { id: uid(), kind: "final" }])
          break
      }
    }
    if (t >= TOTAL && status === "running") setStatus("done")
  }, [t, decision, status, show])

  /* Scorrimento */
  React.useEffect(() => {
    const el = chatRef.current
    const inner = el?.firstElementChild
    if (!el || !inner) return
    const ro = new ResizeObserver(() => el.scrollTo({ top: el.scrollHeight }))
    ro.observe(inner)
    return () => ro.disconnect()
  }, [pane, wide])
  React.useEffect(() => {
    termRef.current?.scrollTo({ top: termRef.current.scrollHeight })
  }, [lines, view])

  React.useEffect(() => {
    if (!confirmStop) return
    const id = window.setTimeout(() => setConfirmStop(false), 3500)
    return () => window.clearTimeout(id)
  }, [confirmStop])

  const decide = (d: "approved" | "rejected") => {
    setDecision(d)
    const gate = STEPS.findIndex((s) => s.gated)
    if (d === "rejected") {
      setT(starts[gate] + STEPS[gate].duration)
      setMessages((m) => [...m, { id: uid(), kind: "agent", text: "Va bene, non invio nulla. Salto le richieste di preventivo e passo al report: troverai le email pronte da copiare." }])
    }
    setStatus("running")
  }

  const stepStates: StepState[] = STEPS.map((s, i) => {
    const start = starts[i]
    const end = start + s.duration
    if (s.gated && decision === "rejected" && t >= start) return "skipped"
    if (t >= end || (status === "done" && i === STEPS.length - 1)) return "done"
    if (t >= start) {
      if (status === "approval" && s.gated) return "waiting"
      if (status === "stopped") return "cancelled"
      if (status === "paused") return "paused"
      return "running"
    }
    return status === "stopped" ? "cancelled" : "pending"
  })
  const currentStep = stepStates.findIndex((s) => s === "running" || s === "waiting" || s === "paused")
  const doneCount = stepStates.filter((s) => s === "done").length

  const pause = () => setStatus("paused")
  const resume = () => setStatus(decision === "pending" && fired.current < TIMELINE.length && TIMELINE[fired.current].kind === "approval" ? "approval" : "running")
  const stop = () => {
    setStatus("stopped")
    setConfirmStop(false)
    setMessages((m) => [...m, { id: uid(), kind: "agent", text: "Mi sono fermato. I file prodotti finora sono salvati nella cartella **fornitori/**." }])
    setLines((l) => [...l, { kind: "dim", text: "^C  processo interrotto dall'utente" }])
  }
  const restart = () => {
    fired.current = 0
    setT(0)
    setStatus("running")
    setDecision("pending")
    setMessages([
      { id: uid(), kind: "user", text: TASK },
      { id: uid(), kind: "agent", text: "Riparto da capo con lo stesso piano." },
      { id: uid(), kind: "plan" },
    ])
    setPage({ kind: "blank" })
    setCursor(null)
    setLines([{ kind: "dim", text: "agente@sandbox:~/fornitori — nuova sessione" }])
    setFiles([])
    setUnseen([])
    setOpenFile(null)
    setToolStatus("pending")
    setNotes({})
    setActions(0)
  }

  const send = (text: string) => {
    const v = text.trim()
    if (!v) return
    setValue("")
    setMessages((m) => [...m, { id: uid(), kind: "user", text: v }])
    const running = status !== "done" && status !== "stopped"
    const target = running ? Math.max(currentStep, 0) + (status === "approval" ? 0 : 1) : -1
    window.setTimeout(() => {
      if (running && target < STEPS.length) {
        setNotes((n) => ({ ...n, [target]: [...(n[target] ?? []), v.length > 60 ? `${v.slice(0, 57)}…` : v] }))
        setMessages((m) => [...m, { id: uid(), kind: "agent", text: `Ricevuto: ne terrò conto dal passo **«${STEPS[target].title}»**. L'ho aggiunto al piano.` }])
      } else {
        setMessages((m) => [...m, { id: uid(), kind: "agent", text: "Ho aggiornato **report.md** con la tua richiesta. Vuoi che lo esporti anche in PDF?" }])
      }
    }, 900)
  }

  const statusMeta: Record<RunStatus, { label: string; dot: string }> = {
    running: { label: "In esecuzione", dot: "bg-brand" },
    paused: { label: "In pausa", dot: "bg-muted-foreground" },
    approval: { label: "Attende approvazione", dot: "bg-warning" },
    done: { label: "Completato", dot: "bg-success" },
    stopped: { label: "Fermato", dot: "bg-destructive" },
  }
  const sm = statusMeta[status]
  const live = status === "running"

  const openInFiles = (p: string) => {
    setView("files")
    setOpenFile(p)
    setUnseen((u) => u.filter((x) => x !== p))
    setFollow(false)
    setPane("computer")
  }

  const pickView = (v: View) => {
    setView(v)
    setFollow(false)
  }

  /* ───── Colonna conversazione ───── */
  const chat = (
    <section aria-label="Conversazione con l'agente" className="flex min-h-0 flex-1 flex-col bg-background lg:w-[420px] lg:flex-none lg:border-r xl:w-[460px]">
      <div ref={chatRef} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
        <div role="log" aria-live="polite" className="flex flex-col gap-5 p-4 md:p-5">
          {messages.map((m) => {
            if (m.kind === "user")
              return (
                <ChatMessage key={m.id} from="user" className="motion-safe:animate-[prompto-aw-in_220ms_ease-out]">
                  <ChatMessageContent className="max-w-[92%] px-3.5 py-2 text-sm leading-6 sm:max-w-[92%]">{m.text}</ChatMessageContent>
                </ChatMessage>
              )
            if (m.kind === "plan")
              return (
                <div key={m.id} className="pl-11">
                  <PlanCard states={stepStates} notes={notes} t={t} />
                </div>
              )
            if (m.kind === "tool")
              return (
                <div key={m.id} className="pl-11">
                  <ToolCall
                    name="esegui_comando"
                    title="Terminale"
                    status={status === "stopped" && toolStatus === "running" ? "error" : toolStatus}
                    input={{ comando: "python estrai_prezzi.py --fonti fonti/ --out fornitori.csv" }}
                    output={toolStatus === "completed" ? { fornitori: 5, file: "fornitori.csv" } : undefined}
                    error="Interrotto dall'utente"
                    duration={toolStatus === "completed" ? 5200 : undefined}
                    icon={<SquareTerminal />}
                  />
                </div>
              )
            if (m.kind === "approval")
              return (
                <div key={m.id} className="pl-11 motion-safe:animate-[prompto-aw-in_240ms_ease-out]">
                  <ApprovalCard decision={decision} onDecide={decide} />
                </div>
              )
            if (m.kind === "final")
              return (
                <ChatMessage key={m.id} from="assistant" avatar={agentAvatar} name="Agente" className="motion-safe:animate-[prompto-aw-in_220ms_ease-out]">
                  <FinalCard onOpen={openInFiles} />
                </ChatMessage>
              )
            return (
              <ChatMessage key={m.id} from="assistant" avatar={agentAvatar} name="Agente" className="motion-safe:animate-[prompto-aw-in_220ms_ease-out]">
                <AgentText text={m.text} />
              </ChatMessage>
            )
          })}
          {live && (
            <p className="flex items-center gap-2 pl-11 text-xs text-muted-foreground" aria-hidden>
              <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" />
              {currentStep >= 0 ? STEPS[currentStep].title : "Sto lavorando"}…
            </p>
          )}
        </div>
      </div>
      <div className="shrink-0 border-t p-3">
        <PromptInput value={value} onValueChange={setValue} onSubmit={({ text }) => send(text)} className="rounded-xl bg-background dark:bg-card">
          <PromptInputTextarea
            placeholder={status === "done" || status === "stopped" ? "Chiedi una modifica al report…" : "Dai nuove istruzioni mentre lavora…"}
            maxHeight={140}
            className="px-3 pt-2.5 pb-1 text-sm"
          />
          <PromptInputToolbar>
            <PromptInputTools>
              <span className="px-1.5 text-[11px] text-muted-foreground">Invio per mandare · l'agente non si interrompe</span>
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </section>
  )

  /* ───── Pannello Computer ───── */
  const tabs: [View, string, typeof Globe][] = [
    ["browser", "Browser", Globe],
    ["terminal", "Terminale", SquareTerminal],
    ["files", "File", Folder],
  ]
  const computer = (
    <section aria-label="Computer dell'agente" className="flex min-h-0 min-w-0 flex-1 flex-col bg-muted/30 p-2 md:p-3">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
        <div className="flex shrink-0 items-center gap-2 border-b px-2 py-2 md:px-3">
          <div role="tablist" aria-label="Strumenti dell'agente" className="flex gap-0.5 rounded-[10px] bg-muted/60 p-0.5">
            {tabs.map(([id, label, Icon]) => {
              const badge = id === "files" && unseen.length > 0 && view !== "files"
              return (
                <button
                  key={id}
                  role="tab"
                  id={`aw-tab-${id}`}
                  aria-selected={view === id}
                  aria-controls="aw-computer-panel"
                  onClick={() => pickView(id)}
                  className={cn(
                    "relative flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/20",
                    view === id ? "bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/50" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                  {badge && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-brand" aria-label="nuovi file" />}
                </button>
              )
            })}
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            {live && (
              <span className="hidden items-center gap-1.5 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-destructive uppercase sm:inline-flex">
                <span className="size-1.5 rounded-full bg-destructive motion-safe:animate-pulse" /> Live
              </span>
            )}
            <Button size="sm" variant={follow ? "secondary" : "ghost"} aria-pressed={follow} onClick={() => setFollow(!follow)} className="h-7 text-xs">
              {follow ? <Eye /> : <EyeOff />}
              <span className="hidden md:inline">Segui l'agente</span>
            </Button>
          </div>
        </div>

        <div id="aw-computer-panel" role="tabpanel" aria-labelledby={`aw-tab-${view}`} className="relative min-h-0 flex-1">
          {view === "browser" && (
            <div className="flex h-full flex-col">
              <div className="flex shrink-0 items-center gap-1.5 border-b bg-muted/30 px-2 py-1.5">
                <span className="hidden gap-1 px-1 sm:flex" aria-hidden>
                  <ArrowLeft className="size-4 text-muted-foreground/60" />
                  <ArrowRight className="size-4 text-muted-foreground/40" />
                  <RotateCw className="ml-1 size-3.5 self-center text-muted-foreground/60" />
                </span>
                <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-lg bg-background px-2.5 text-xs shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
                  <Lock className="size-3 shrink-0 text-muted-foreground" />
                  <span className="truncate font-mono text-foreground/80">{urlOf(page)}</span>
                </div>
              </div>
              <div className="relative min-h-0 flex-1 overflow-hidden">
                {page.kind !== "blank" && (
                  <span key={loading} aria-hidden className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left bg-brand motion-safe:animate-[prompto-aw-load_700ms_ease-out_forwards] motion-reduce:hidden" />
                )}
                <div key={`${page.kind}-${page.kind === "supplier" ? page.index : ""}-${page.kind === "mail" ? page.sent : ""}`} className="h-full overflow-y-auto motion-safe:animate-[prompto-aw-fade_300ms_ease-out]">
                  <BrowserPage page={page} />
                </div>
                {cursor && page.kind !== "blank" && status !== "stopped" && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute z-20 transition-[left,top] duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
                    style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
                  >
                    <span key={cursor.click} className="absolute -top-3 -left-3 size-6 rounded-full bg-brand/40 motion-safe:animate-[prompto-aw-click_600ms_ease-out_forwards]" />
                    <MousePointer2 className="relative size-5 fill-foreground text-background drop-shadow-md" />
                  </span>
                )}
                {live && (
                  <button
                    type="button"
                    onClick={pause}
                    className="absolute right-3 bottom-3 z-30 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground/90 px-3 text-xs font-medium text-background shadow-lg outline-none backdrop-blur hover:bg-foreground focus-visible:ring-4 focus-visible:ring-brand/30"
                  >
                    <Hand className="size-3.5" /> Prendi il controllo
                  </button>
                )}
                {status === "paused" && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/50 backdrop-blur-[1px]">
                    <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-medium shadow-[0_0_0_1px_var(--border),0_8px_24px_-8px_rgb(0_0_0/0.2)]">
                      <Pause className="size-3.5" /> Hai il controllo · l'agente è in pausa
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {view === "terminal" && (
            <div
              ref={termRef}
              className="h-full overflow-y-auto bg-[oklch(0.18_0.012_285)] p-4 font-mono text-[12.5px] leading-6 text-[oklch(0.9_0.005_285)] [scrollbar-width:thin] dark:bg-[oklch(0.13_0.01_285)]"
              role="log"
              aria-label="Output del terminale"
            >
              {lines.map((l, i) => (
                <div key={i} className={cn("break-words whitespace-pre-wrap motion-safe:animate-[prompto-aw-fade_200ms_ease-out]", l.kind === "ok" && "text-[oklch(0.78_0.15_160)]", l.kind === "dim" && "text-[oklch(0.65_0.01_285)]")}>
                  {l.kind === "cmd" && <span className="text-[oklch(0.72_0.17_287)] select-none">$ </span>}
                  {l.text}
                </div>
              ))}
              {live && <span aria-hidden className="inline-block h-4 w-2 translate-y-0.5 bg-[oklch(0.9_0.005_285)] motion-safe:animate-[prompto-aw-blink_1s_steps(2)_infinite]" />}
            </div>
          )}

          {view === "files" && (
            <div className="flex h-full flex-col sm:flex-row">
              <div className="shrink-0 border-b p-2 sm:w-52 sm:border-r sm:border-b-0">
                <p className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  <Folder className="size-3.5" /> fornitori
                </p>
                <ul role="tree" aria-label="File del progetto" className="flex gap-0.5 overflow-x-auto sm:grid">
                  {FILE_ORDER.filter((f) => files.includes(f)).map((f) => (
                    <li key={f} role="treeitem" aria-selected={openFile === f} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenFile(f)
                          setUnseen((u) => u.filter((x) => x !== f))
                        }}
                        className={cn(
                          "flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-[13px] outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:animate-[prompto-aw-in_220ms_ease-out] sm:pl-4",
                          openFile === f ? "bg-brand/10 font-medium text-foreground" : "text-foreground/80 hover:bg-muted"
                        )}
                      >
                        <span className={cn("text-muted-foreground", openFile === f && "text-brand")}>
                          <FileIcon path={f} />
                        </span>
                        <span className="truncate">{f}</span>
                        {unseen.includes(f) && openFile !== f && <span className="ml-auto size-1.5 shrink-0 rounded-full bg-brand" aria-label="nuovo" />}
                      </button>
                    </li>
                  ))}
                </ul>
                {files.length === 0 && <p className="px-2 py-2 text-xs text-muted-foreground">Ancora vuota</p>}
              </div>
              <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
                {openFile && (
                  <div className="sticky top-0 z-10 flex items-center gap-2 border-b bg-card/90 px-4 py-2 text-xs backdrop-blur">
                    <FileIcon path={openFile} />
                    <span className="font-mono">{openFile}</span>
                    <Badge variant="secondary" className="ml-auto">
                      Creato dall'agente
                    </Badge>
                  </div>
                )}
                <div key={openFile ?? "none"} className="motion-safe:animate-[prompto-aw-fade_240ms_ease-out]">
                  <FilePreview path={openFile} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )

  return (
    <div className="flex h-svh min-h-svh flex-col overflow-hidden bg-background text-foreground">
      {/* Barra superiore */}
      <header className="flex h-14 shrink-0 items-center gap-3 border-b px-3 md:px-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_3px_color-mix(in_oklch,var(--brand)_16%,transparent)]">
          <Bot className="size-4" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate font-display text-sm font-semibold tracking-[-0.01em] md:text-[15px]">Fornitori di packaging compostabile</h1>
          <p className="truncate text-xs text-muted-foreground">Agente · sandbox isolata con browser, terminale e file</p>
        </div>
        {!wide && (
          <div role="tablist" aria-label="Vista" className="flex shrink-0 gap-0.5 rounded-[10px] bg-muted/60 p-0.5">
            {(
              [
                ["chat", "Chat", MessageSquare],
                ["computer", "Computer", Monitor],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                role="tab"
                aria-selected={pane === id}
                onClick={() => {
                  setPane(id)
                  if (id === "computer") setActivity(false)
                }}
                className={cn(
                  "relative flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium outline-none focus-visible:ring-4 focus-visible:ring-brand/20",
                  pane === id ? "bg-background shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/50" : "text-muted-foreground"
                )}
              >
                <Icon className="size-3.5" />
                {label}
                {id === "computer" && activity && pane !== "computer" && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-brand motion-safe:animate-pulse" aria-label="nuova attività" />}
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="flex min-h-0 flex-1">
        <div className={cn("flex min-h-0 min-w-0 flex-1 lg:flex-none", !wide && pane !== "chat" && "hidden")}>{chat}</div>
        <div className={cn("flex min-h-0 min-w-0 flex-1", !wide && pane !== "computer" && "hidden")}>{computer}</div>
      </div>

      {/* Barra di stato */}
      <footer className="flex h-12 shrink-0 items-center gap-3 border-t bg-card px-3 text-xs md:px-4" aria-label="Stato dell'agente">
        <span className="flex items-center gap-2 font-medium" role="status" aria-live="polite">
          <span className="relative flex size-2">
            {(status === "running" || status === "approval") && <span className={cn("absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping", sm.dot)} />}
            <span className={cn("relative size-2 rounded-full", sm.dot)} />
          </span>
          {sm.label}
        </span>
        <span className="flex items-center gap-1 text-muted-foreground tabular-nums" title="Tempo trascorso">
          <Clock className="size-3.5" />
          <span className="sr-only">Tempo trascorso</span>
          {fmtTime(t)}
        </span>
        <span className="hidden items-center gap-2 text-muted-foreground sm:flex">
          <span className="tabular-nums">
            Passo {Math.min(doneCount + (currentStep >= 0 ? 1 : 0), STEPS.length)}/{STEPS.length}
          </span>
          <span className="h-1 w-16 overflow-hidden rounded-full bg-muted">
            <span className="block h-full rounded-full bg-brand transition-[width] duration-500" style={{ width: `${(t / TOTAL) * 100}%` }} />
          </span>
        </span>
        <span className="hidden items-center gap-3 text-muted-foreground tabular-nums md:flex">
          <span>{actions} azioni</span>
          <span className="flex items-center gap-1">
            <Coins className="size-3.5" />
            {(0.004 * actions + t / 90000).toFixed(2).replace(".", ",")} €
          </span>
        </span>

        <div className="ml-auto flex items-center gap-1.5">
          {status !== "done" && status !== "stopped" && (
            <button
              type="button"
              onClick={() => setSpeed(speed === 1 ? 2 : 1)}
              aria-label={`Velocità della simulazione ${speed}×`}
              className="hidden h-7 cursor-pointer items-center rounded-lg px-2 font-mono text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20 sm:inline-flex"
            >
              {speed}×
            </button>
          )}
          {status === "running" || status === "approval" ? (
            <Button size="sm" variant="outline" className="h-7" onClick={pause}>
              <Pause /> <span className="hidden sm:inline">Pausa</span>
            </Button>
          ) : status === "paused" ? (
            <Button size="sm" variant="brand" className="h-7" onClick={resume}>
              <Play /> Riprendi
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="h-7" onClick={restart}>
              <RotateCw /> Riavvia
            </Button>
          )}
          {status !== "done" && status !== "stopped" && (
            <Button
              size="sm"
              variant={confirmStop ? "destructive" : "ghost"}
              className={cn("h-7", !confirmStop && "text-destructive hover:bg-destructive/10 hover:text-destructive")}
              onClick={() => (confirmStop ? stop() : setConfirmStop(true))}
              aria-label={confirmStop ? "Conferma: ferma l'agente" : "Ferma l'agente"}
            >
              <Square className="fill-current" />
              <span className={cn(!confirmStop && "hidden sm:inline")}>{confirmStop ? "Conferma" : "Ferma"}</span>
            </Button>
          )}
        </div>
      </footer>

      <style href="prompto-agent-workspace" precedence="prompto">{`
@keyframes prompto-aw-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes prompto-aw-fade{from{opacity:0}to{opacity:1}}
@keyframes prompto-aw-pop{0%{transform:scale(.5)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes prompto-aw-load{0%{transform:scaleX(0);opacity:1}80%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
@keyframes prompto-aw-click{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1.8);opacity:0}}
@keyframes prompto-aw-blink{0%{opacity:1}100%{opacity:0}}
@keyframes prompto-aw-hl{0%{background:transparent}30%,70%{background:color-mix(in oklch,var(--brand) 10%,transparent)}100%{background:transparent}}
`}</style>
    </div>
  )
}
