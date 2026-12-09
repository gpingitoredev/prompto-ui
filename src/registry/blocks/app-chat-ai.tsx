import * as React from "react"
import {
  ArrowDown,
  Code2,
  Feather,
  FileText,
  Globe,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plane,
  Search,
  Settings,
  Share,
  SquarePen,
  Trash2,
  X,
  Zap,
  BookOpen,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChatMessage, ChatMessageActions, ChatMessageContent, ChatTypingIndicator, Markdown } from "@/components/ui/chat-message"
import { ModelSelector, type Model } from "@/components/ui/model-selector"
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputMicButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"
import { Reasoning, ReasoningContent, ReasoningStep, ReasoningSteps, ReasoningTrigger } from "@/components/ui/reasoning"
import { SourceCitation, Sources, type Source } from "@/components/ui/sources"
import { StreamingCursor, useStreamingText } from "@/components/ui/streaming-text"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call"
import { VoiceWaveform } from "@/components/ui/voice-input"

/* ───────────────── Dati simulati ───────────────── */

type Script = {
  steps: { title: string; text: string }[]
  thinkSeconds: number
  tool?: { name: string; title: string; icon: "web" | "docs"; input: unknown; output: unknown; duration: number }
  content: string
  sources?: Source[]
}

type Phase = "waiting" | "thinking" | "tool" | "streaming" | "done" | "stopped"

type UserMsg = { id: string; role: "user"; text: string; time: string; files?: string[] }
type AssistantMsg = {
  id: string
  role: "assistant"
  time: string
  prompt: string
  script: Script
  phase: Phase
  stepsShown: number
  toolStatus: ToolCallStatus
  animate: boolean
}
type Msg = UserMsg | AssistantMsg
type Group = "Oggi" | "Ieri" | "Ultimi 7 giorni"
type Conversation = { id: string; title: string; group: Group; messages: Msg[] }

const models: Model[] = [
  { id: "pro", name: "Prompto Pro", description: "Il più capace: ragionamento profondo, codice e analisi.", badge: "capable", speed: 2, cost: 5, icon: <PromptoMark /> },
  { id: "flash", name: "Prompto Flash", description: "Risposte quasi istantanee per ogni giorno.", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
  { id: "mini", name: "Prompto Mini", description: "Leggero ed economico per grandi volumi.", badge: "cheap", speed: 4, cost: 1, icon: <Feather /> },
]

const suggestions = [
  { icon: <Plane />, text: "Pianifica un weekend a Matera con 300 €" },
  { icon: <Code2 />, text: "Spiegami useEffect in React con un esempio" },
  { icon: <Mail />, text: "Scrivi un'email per chiedere un preventivo" },
  { icon: <BookOpen />, text: "Crea un piano di studio per imparare il design" },
  { icon: <FileText />, text: "Riassumi i punti chiave di un contratto d'affitto" },
]

const travel: Script = {
  thinkSeconds: 7,
  steps: [
    { title: "Individuo le esigenze", text: "Due giorni, budget di circa 300 € a persona, interesse per storia e paesaggio." },
    { title: "Cerco informazioni aggiornate", text: "Orari, prezzi e prenotazioni delle attrazioni principali." },
    { title: "Raggruppo le tappe per zona", text: "Sasso Caveoso e Barisano il primo giorno, Murgia e Cripta il secondo." },
    { title: "Stimo i costi", text: "Pasti, ingressi e pernottamento restano sotto il budget." },
  ],
  tool: {
    name: "cerca_web",
    title: "Ricerca sul web",
    icon: "web",
    duration: 1180,
    input: { query: "Matera cosa vedere in 2 giorni prezzi 2026", lingua: "it", risultati: 5 },
    output: {
      risultati: [
        { titolo: "Matera, guida ai Sassi", dominio: "materawelcome.it" },
        { titolo: "Casa Grotta di Vico Solitario", dominio: "casagrotta.it" },
        { titolo: "Parco della Murgia Materana", dominio: "parcomurgia.it" },
      ],
      totale: 5,
    },
  },
  sources: [
    { title: "Matera in due giorni: guida ai Sassi e ai dintorni", url: "https://www.materawelcome.it/guida-sassi", description: "Itinerari consigliati, prezzi medi e consigli per visitare Matera con un budget contenuto." },
    { title: "Casa Grotta di Vico Solitario — orari e biglietti", url: "https://www.casagrotta.it/visita", description: "La ricostruzione di un'abitazione tipica dei Sassi, aperta tutti i giorni." },
    { title: "Parco Archeologico Storico Naturale delle Chiese Rupestri", url: "https://www.parcomurgia.it/sentieri", description: "Sentieri, chiese rupestri e belvedere nel Parco della Murgia Materana." },
  ],
  content: `Ecco un itinerario di **2 giorni a Matera** pensato per restare intorno ai **300 € a persona**, pernottamento compreso [1].

### Giorno 1 — I Sassi
- **Mattina:** passeggiata nel Sasso Caveoso e visita a Casa Grotta di Vico Solitario, circa 3 € [2]
- **Pranzo:** cucina lucana in una trattoria scavata nel tufo (25 € circa)
- **Pomeriggio:** chiese rupestri di Santa Maria de Idris e San Pietro Barisano
- **Sera:** aperitivo al Belvedere di Murgia Timone per il tramonto sui Sassi

### Giorno 2 — Murgia e Cripta
1. Escursione nel Parco della Murgia Materana, gratuita e lunga circa 3 ore [3]
2. Visita alla **Cripta del Peccato Originale**, la “Cappella Sistina” della pittura rupestre
3. Sosta in un forno storico per il \`pane di Matera IGP\` prima di ripartire

> Prenota la Cripta con almeno una settimana di anticipo: i posti per ogni turno sono limitati.`,
}

const code: Script = {
  thinkSeconds: 5,
  steps: [
    { title: "Capisco il livello richiesto", text: "Serve una spiegazione pratica, non la teoria completa." },
    { title: "Consulto la documentazione", text: "Verifico le raccomandazioni attuali su dipendenze e pulizia." },
    { title: "Scelgo un esempio realistico", text: "Un timer con cleanup mostra bene il ciclo di vita." },
  ],
  tool: {
    name: "cerca_documentazione",
    title: "Documentazione",
    icon: "docs",
    duration: 640,
    input: { fonte: "react.dev", argomento: "useEffect", versione: "19" },
    output: { pagine: ["Synchronizing with Effects", "You Might Not Need an Effect"], aggiornato: "2026-11" },
  },
  sources: [
    { title: "useEffect — React Reference", url: "https://react.dev/reference/react/useEffect", description: "Firma, parametri, dipendenze e funzione di pulizia di useEffect." },
    { title: "You Might Not Need an Effect", url: "https://react.dev/learn/you-might-not-need-an-effect", description: "Quando evitare un effetto e calcolare i dati durante il render." },
  ],
  content: `\`useEffect\` serve a **sincronizzare un componente con qualcosa di esterno** a React: un timer, una connessione, un'API del browser [1].

\`\`\`tsx
function Orologio() {
  const [ora, setOra] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setOra(new Date()), 1000)
    return () => clearInterval(id) // pulizia
  }, []) // [] = solo al montaggio

  return <p>{ora.toLocaleTimeString("it-IT")}</p>
}
\`\`\`

Le tre regole da ricordare:
- L'effetto parte **dopo** il render, non durante
- L'array di dipendenze decide **quando** rieseguirlo
- La funzione restituita fa pulizia prima del prossimo effetto o allo smontaggio

Se stai solo trasformando dati già presenti nelle props, probabilmente **non ti serve un effetto** [2].`,
}

const email: Script = {
  thinkSeconds: 3,
  steps: [
    { title: "Definisco il tono", text: "Cortese e professionale, adatto a un primo contatto." },
    { title: "Elenco le informazioni utili", text: "Descrizione del lavoro, tempi e richiesta di dettagli sul prezzo." },
  ],
  content: `Ecco una bozza che puoi adattare:

**Oggetto:** Richiesta di preventivo per la ristrutturazione del bagno

Gentile Studio Bianchi,

vi scrivo per richiedere un preventivo per la ristrutturazione completa di un bagno di circa **6 m²** a Bologna, comprensiva di:
- rimozione dei sanitari e delle piastrelle esistenti
- nuovo impianto idraulico e posa del piatto doccia
- fornitura e posa di piastrelle a scelta

Sarei interessata a iniziare i lavori **entro marzo**. Potreste indicarmi anche i tempi stimati e le modalità di pagamento?

Resto a disposizione per un sopralluogo.

Cordiali saluti,
Giulia Romano`,
}

function genericScript(prompt: string): Script {
  return {
    thinkSeconds: 4,
    steps: [
      { title: "Analizzo la richiesta", text: `Identifico l'obiettivo principale di «${prompt.slice(0, 60)}».` },
      { title: "Strutturo la risposta", text: "Divido il problema in passi chiari e verificabili." },
      { title: "Controllo la completezza", text: "Mi assicuro che ogni passo sia concreto e attuabile." },
    ],
    content: `Ecco come affronterei **«${prompt}»**:

1. **Chiarire l'obiettivo** — cosa vuoi ottenere e entro quando
2. **Raccogliere il contesto** — dati, vincoli e risorse disponibili
3. **Definire i passi** — attività piccole, misurabili e in ordine di priorità
4. **Verificare il risultato** — un criterio semplice per capire se funziona

Se mi dai qualche dettaglio in più (pubblico, tempi, budget) posso trasformare questi punti in un **piano concreto**, con esempi e una tabella di marcia settimana per settimana.`,
  }
}

function scriptFor(prompt: string): Script {
  const p = prompt.toLowerCase()
  if (/matera|weekend|viagg|itinerari|vacanz/.test(p)) return travel
  if (/react|useeffect|codice|typescript|javascript|funzione|hook/.test(p)) return code
  if (/email|e-mail|mail|preventivo|lettera/.test(p)) return email
  return genericScript(prompt)
}

let seq = 0
const uid = () => `m${++seq}-${Math.random().toString(36).slice(2, 7)}`
const nowTime = () => new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })

function seedConversation(id: string, title: string, group: Group, prompt: string, time: string): Conversation {
  const script = scriptFor(prompt)
  return {
    id,
    title,
    group,
    messages: [
      { id: uid(), role: "user", text: prompt, time },
      { id: uid(), role: "assistant", time, prompt, script, phase: "done", stepsShown: script.steps.length, toolStatus: "completed", animate: false },
    ],
  }
}

const initialConversations: Conversation[] = [
  seedConversation("c1", "Weekend a Matera con 300 €", "Oggi", "Pianifica un weekend a Matera con 300 €", "09:42"),
  seedConversation("c2", "Email preventivo ristrutturazione", "Oggi", "Scrivi un'email per chiedere un preventivo per il bagno", "08:15"),
  seedConversation("c3", "Come funziona useEffect", "Ieri", "Spiegami useEffect in React con un esempio", "18:30"),
  seedConversation("c4", "Nomi per una startup di bici", "Ieri", "Idee per il nome di una startup di bici elettriche", "11:02"),
  seedConversation("c5", "Analisi vendite terzo trimestre", "Ultimi 7 giorni", "Aiutami ad analizzare le vendite del terzo trimestre", "16:20"),
  seedConversation("c6", "Piano di studio per il design", "Ultimi 7 giorni", "Crea un piano di studio per imparare il design", "10:05"),
  seedConversation("c7", "Ricetta della carbonara", "Ultimi 7 giorni", "Qual è la ricetta tradizionale della carbonara?", "20:47"),
]

const GROUPS: Group[] = ["Oggi", "Ieri", "Ultimi 7 giorni"]

/* ───────────────── Hook di supporto ───────────────── */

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

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return "Buonanotte"
  if (h < 13) return "Buongiorno"
  if (h < 18) return "Buon pomeriggio"
  return "Buonasera"
}

/* ───────────────── Logo ───────────────── */

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative flex size-7 items-center justify-center rounded-lg bg-foreground text-background shadow-sm">
        <PromptoMark className="size-4" />
        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-brand ring-2 ring-sidebar" />
      </span>
      <span className="font-display text-[17px] font-medium tracking-[-0.03em]">Prompto</span>
    </span>
  )
}

/* ───────────────── Sidebar ───────────────── */

function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onClose,
  onCollapse,
}: {
  conversations: Conversation[]
  activeId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  onClose: () => void
  onCollapse: () => void
}) {
  const [query, setQuery] = React.useState("")
  const filtered = conversations.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="flex h-full w-72 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <Logo />
        <Button variant="ghost" size="icon-sm" className="hidden text-muted-foreground md:inline-flex" aria-label="Comprimi barra laterale" onClick={onCollapse}>
          <PanelLeftClose />
        </Button>
        <Button variant="ghost" size="icon-sm" className="text-muted-foreground md:hidden" aria-label="Chiudi menu" onClick={onClose}>
          <X />
        </Button>
      </div>

      <div className="grid gap-2 px-3 pb-3">
        <button
          type="button"
          onClick={onNew}
          className="group flex h-9 cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 text-sm font-medium shadow-xs transition-all outline-none hover:border-brand/30 hover:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
        >
          <SquarePen className="size-4 text-muted-foreground transition-colors group-hover:text-brand" />
          Nuova chat
          <kbd className="ml-auto hidden h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-sans text-[10px] font-medium text-muted-foreground md:inline-flex">⇧⌘O</kbd>
        </button>
        <label className="relative">
          <span className="sr-only">Cerca nelle chat</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca nelle chat"
            className="h-9 w-full rounded-lg bg-sidebar-accent/70 pr-3 pl-8.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 dark:bg-white/[0.04]"
          />
        </label>
      </div>

      <nav aria-label="Cronologia chat" className="flex-1 overflow-y-auto px-3 pb-3 [scrollbar-width:thin]">
        {GROUPS.map((g) => {
          const items = filtered.filter((c) => c.group === g)
          if (!items.length) return null
          return (
            <div key={g} className="pt-3 first:pt-1">
              <p className="px-2.5 pb-1.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">{g}</p>
              <ul className="grid gap-0.5">
                {items.map((c) => {
                  const active = c.id === activeId
                  return (
                    <li key={c.id} className="group/item relative">
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => onSelect(c.id)}
                        className={cn(
                          "flex h-9 w-full cursor-pointer items-center rounded-lg pr-9 pl-2.5 text-left text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                          active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                        )}
                      >
                        {active && <span aria-hidden className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full bg-brand" />}
                        <span className="truncate">{c.title}</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Elimina “${c.title}”`}
                        onClick={() => onDelete(c.id)}
                        className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity outline-none group-hover/item:opacity-100 hover:bg-background hover:text-destructive focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:hover:bg-white/5 [@media(hover:none)]:opacity-60"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
        {!filtered.length && <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">Nessuna chat trovata</p>}
      </nav>

      <div className="grid gap-3 border-t p-3">
        <div className="rounded-xl border bg-background p-3 shadow-xs dark:bg-input/20">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">Messaggi Pro</span>
            <span className="text-muted-foreground tabular-nums">41 di 50</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={82} aria-valuemin={0} aria-valuemax={100} aria-label="Messaggi Pro usati">
            <div className="h-full w-[82%] rounded-full bg-brand" />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Si rinnovano alle 18:00</p>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg px-1.5 py-1">
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-brand/80 to-brand text-xs font-semibold text-brand-foreground">GR</span>
          <span className="grid min-w-0 flex-1 leading-tight">
            <span className="truncate text-sm font-medium">Giulia Romano</span>
            <span className="text-xs text-muted-foreground">Piano Pro</span>
          </span>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Impostazioni">
            <Settings />
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ───────────────── Messaggio assistente ───────────────── */

function AssistantMessage({
  m,
  isLast,
  onStreamDone,
  onRegenerate,
}: {
  m: AssistantMsg
  isLast: boolean
  onStreamDone: (id: string) => void
  onRegenerate: (id: string) => void
}) {
  const { script, phase } = m
  const visibleContent = phase === "streaming" || phase === "done" || (phase === "stopped" && m.stepsShown >= script.steps.length && m.toolStatus !== "running")
  const streamed = useStreamingText(visibleContent ? script.content : "", {
    speed: 190,
    animate: m.animate,
    paused: phase === "stopped",
    onComplete: () => onStreamDone(m.id),
  })
  const thinking = phase === "thinking"
  const showReasoning = phase !== "waiting"
  const showTool = !!script.tool && (phase === "tool" || visibleContent || (phase === "stopped" && m.toolStatus !== "pending"))
  const ToolIcon = script.tool?.icon === "docs" ? BookOpen : Globe
  const finished = phase === "done" || phase === "stopped"
  const cite = (n: number) => {
    const s = script.sources?.[n - 1]
    return s ? <SourceCitation index={n} source={s} /> : `[${n}]`
  }

  return (
    <ChatMessage from="assistant" name="Prompto" time={m.time} avatar={<PromptoMark />}>
      {phase === "waiting" && <ChatTypingIndicator />}

      {showReasoning && (
        <Reasoning isThinking={thinking} duration={m.animate ? undefined : script.thinkSeconds} className="mt-0.5">
          <ReasoningTrigger />
          <ReasoningContent>
            <ReasoningSteps>
              {script.steps.slice(0, Math.max(1, thinking ? m.stepsShown + 1 : m.stepsShown)).map((s, i) => (
                <ReasoningStep key={s.title} title={s.title} status={thinking && i === m.stepsShown ? "active" : "done"}>
                  {s.text}
                </ReasoningStep>
              ))}
            </ReasoningSteps>
          </ReasoningContent>
        </Reasoning>
      )}

      {showTool && script.tool && (
        <ToolCall
          className="my-1.5 motion-safe:animate-in"
          name={script.tool.name}
          title={script.tool.title}
          icon={<ToolIcon />}
          status={m.toolStatus}
          input={script.tool.input}
          output={m.toolStatus === "completed" ? script.tool.output : undefined}
          error={m.toolStatus === "error" ? "Esecuzione interrotta dall'utente." : undefined}
          duration={script.tool.duration}
        />
      )}

      {visibleContent && (
        <ChatMessageContent className="mt-1">
          <Markdown content={streamed.text} renderCitation={cite} trailing={!streamed.done && phase === "streaming" ? <StreamingCursor /> : null} />
        </ChatMessageContent>
      )}

      {phase === "stopped" && (
        <p className="text-xs text-muted-foreground italic">Hai interrotto la risposta.</p>
      )}

      {finished && streamed.done && script.sources && phase === "done" && <Sources sources={script.sources} className="mt-2 motion-safe:animate-in" />}

      {finished && (
        <ChatMessageActions content={script.content} onRegenerate={isLast ? () => onRegenerate(m.id) : undefined} alwaysVisible={isLast} className="mt-1" />
      )}
    </ChatMessage>
  )
}

/* ───────────────── Composer ───────────────── */

function Composer({
  status,
  onSend,
  onStop,
  autoFocus,
  placeholder,
}: {
  status: PromptInputStatus
  onSend: (text: string, files: File[]) => void
  onStop: () => void
  autoFocus?: boolean
  placeholder?: string
}) {
  const [value, setValue] = React.useState("")
  const [web, setWeb] = React.useState(true)
  const [recording, setRecording] = React.useState(false)
  const [seconds, setSeconds] = React.useState(0)

  React.useEffect(() => {
    if (!recording) return
    setSeconds(0)
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [recording])

  return (
    <PromptInput
      value={value}
      onValueChange={setValue}
      status={status}
      onSubmit={({ text, files }) => onSend(text, files)}
      onStop={onStop}
      className="bg-background dark:bg-card"
    >
      <PromptInputAttachments />
      {recording ? (
        <div className="flex h-[52px] items-center gap-3 px-4" role="status" aria-label="Dettatura in corso">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inset-0 rounded-full bg-destructive/60 motion-safe:animate-ping" />
            <span className="relative size-2 rounded-full bg-destructive" />
          </span>
          <VoiceWaveform className="h-6 flex-1 text-brand" bars={40} />
          <span className="font-mono text-xs text-muted-foreground tabular-nums">0:{String(seconds).padStart(2, "0")}</span>
        </div>
      ) : (
        <PromptInputTextarea autoFocus={autoFocus} placeholder={placeholder} />
      )}
      <PromptInputToolbar>
        <PromptInputTools>
          <PromptInputAttachButton />
          <PromptInputButton aria-pressed={web} onClick={() => setWeb(!web)} title="Cerca sul web">
            <Globe />
            <span className="hidden sm:inline">Ricerca</span>
          </PromptInputButton>
        </PromptInputTools>
        <PromptInputTools>
          <PromptInputMicButton
            recording={recording}
            onRecordingChange={(r) => {
              setRecording(r)
              if (!r) setValue((v) => (v ? `${v} ` : "") + "Pianifica un weekend a Matera con 300 €")
            }}
          />
          <PromptInputSubmit />
        </PromptInputTools>
      </PromptInputToolbar>
    </PromptInput>
  )
}

/* ───────────────── Blocco ───────────────── */

export default function AppChatAi() {
  const [conversations, setConversations] = React.useState(initialConversations)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [model, setModel] = React.useState("pro")
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [collapsed, setCollapsed] = React.useState(false)
  const [atBottom, setAtBottom] = React.useState(true)
  const [shared, setShared] = React.useState(false)
  const isDesktop = useMediaQuery("(min-width: 768px)")
  const timers = React.useRef<number[]>([])
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const innerRef = React.useRef<HTMLDivElement>(null)
  const stick = React.useRef(true)

  const active = conversations.find((c) => c.id === activeId) ?? null
  const last = active?.messages[active.messages.length - 1]
  const generating = !!last && last.role === "assistant" && !["done", "stopped"].includes(last.phase)
  const status: PromptInputStatus = generating ? "generating" : "idle"

  React.useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const patchMsg = React.useCallback((convId: string, msgId: string, patch: (m: AssistantMsg) => Partial<AssistantMsg>) => {
    setConversations((cs) =>
      cs.map((c) => (c.id !== convId ? c : { ...c, messages: c.messages.map((m) => (m.id === msgId && m.role === "assistant" ? { ...m, ...patch(m) } : m)) }))
    )
  }, [])

  const run = (convId: string, msgId: string, script: Script) => {
    const step = 850
    later(700, () => patchMsg(convId, msgId, () => ({ phase: "thinking", stepsShown: 0 })))
    script.steps.forEach((_, i) => later(700 + step * (i + 1), () => patchMsg(convId, msgId, () => ({ stepsShown: i + 1 }))))
    const afterThinking = 700 + step * (script.steps.length + 1)
    if (script.tool) {
      later(afterThinking - step + 200, () => patchMsg(convId, msgId, () => ({ phase: "tool", toolStatus: "running" })))
      later(afterThinking + 1100, () => patchMsg(convId, msgId, () => ({ phase: "streaming", toolStatus: "completed" })))
    } else {
      later(afterThinking - step + 200, () => patchMsg(convId, msgId, () => ({ phase: "streaming" })))
    }
  }

  const send = (text: string, files: File[] = []) => {
    const prompt = text || "Analizza i file allegati"
    const script = scriptFor(prompt)
    const time = nowTime()
    const user: UserMsg = { id: uid(), role: "user", text: prompt, time, files: files.map((f) => f.name) }
    const assistant: AssistantMsg = { id: uid(), role: "assistant", time, prompt, script, phase: "waiting", stepsShown: 0, toolStatus: "pending", animate: true }
    let convId = activeId
    if (!convId) {
      convId = `c-${uid()}`
      const title = prompt.length > 42 ? `${prompt.slice(0, 40).trimEnd()}…` : prompt
      const conv: Conversation = { id: convId, title, group: "Oggi", messages: [user, assistant] }
      setConversations((cs) => [conv, ...cs])
      setActiveId(convId)
    } else {
      const id = convId
      setConversations((cs) => cs.map((c) => (c.id === id ? { ...c, messages: [...c.messages, user, assistant] } : c)))
    }
    stick.current = true
    run(convId, assistant.id, script)
  }

  const stop = () => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    if (!active || !last || last.role !== "assistant") return
    patchMsg(active.id, last.id, (m) => ({ phase: "stopped", toolStatus: m.toolStatus === "running" ? "error" : m.toolStatus }))
  }

  const onStreamDone = React.useCallback(
    (msgId: string) => {
      setConversations((cs) =>
        cs.map((c) => ({
          ...c,
          messages: c.messages.map((m) => (m.id === msgId && m.role === "assistant" && m.phase === "streaming" ? { ...m, phase: "done" as const } : m)),
        }))
      )
    },
    []
  )

  const regenerate = (msgId: string) => {
    if (!active) return
    patchMsg(active.id, msgId, () => ({ phase: "waiting", stepsShown: 0, toolStatus: "pending", animate: true, time: nowTime() }))
    const m = active.messages.find((x) => x.id === msgId) as AssistantMsg | undefined
    if (m) run(active.id, msgId, m.script)
  }

  const newChat = React.useCallback(() => {
    setActiveId(null)
    setMobileOpen(false)
  }, [])

  const select = (id: string) => {
    setActiveId(id)
    setMobileOpen(false)
    stick.current = true
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }))
  }

  const remove = (id: string) => {
    setConversations((cs) => cs.filter((c) => c.id !== id))
    if (id === activeId) setActiveId(null)
  }

  // Scorciatoia ⇧⌘O / Ctrl+Maiusc+O e Esc per il menu mobile
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault()
        newChat()
      }
      if (e.key === "Escape") setMobileOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [newChat])

  // Segue il fondo mentre la risposta cresce, se l'utente non ha scrollato in su
  React.useEffect(() => {
    const inner = innerRef.current
    const el = scrollRef.current
    if (!inner || !el) return
    const ro = new ResizeObserver(() => {
      if (stick.current) el.scrollTop = el.scrollHeight
    })
    ro.observe(inner)
    return () => ro.disconnect()
  }, [activeId])

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80
    stick.current = near
    setAtBottom(near)
  }

  const scrollToBottom = () => {
    const el = scrollRef.current
    if (!el) return
    stick.current = true
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" })
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShared(true)
      window.setTimeout(() => setShared(false), 1800)
    } catch {
      /* appunti non disponibili */
    }
  }

  const sidebarHidden = isDesktop ? collapsed : !mobileOpen

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      {/* Overlay mobile */}
      <div
        aria-hidden
        onClick={() => setMobileOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-[opacity,visibility] duration-300 md:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none invisible opacity-0"
        )}
      />

      {/* Sidebar */}
      <aside
        aria-label="Barra laterale"
        inert={sidebarHidden}
        className={cn(
          "fixed inset-y-0 left-0 z-50 overflow-hidden border-r border-sidebar-border bg-sidebar transition-[transform,width,box-shadow] duration-300 ease-out motion-reduce:transition-none",
          "md:relative md:z-auto md:shadow-none",
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full shadow-none md:translate-x-0",
          collapsed ? "md:w-0 md:border-r-0" : "md:w-72"
        )}
      >
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={select}
          onNew={newChat}
          onDelete={remove}
          onClose={() => setMobileOpen(false)}
          onCollapse={() => setCollapsed(true)}
        />
      </aside>

      {/* Area principale */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className={cn("z-10 flex h-14 shrink-0 items-center gap-1 px-2 sm:px-3", active && "border-b bg-background/80 backdrop-blur-md")}>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground md:hidden" aria-label="Apri menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </Button>
          {collapsed && (
            <>
              <Button variant="ghost" size="icon-sm" className="hidden text-muted-foreground md:inline-flex" aria-label="Espandi barra laterale" onClick={() => setCollapsed(false)}>
                <PanelLeftOpen />
              </Button>
              <Button variant="ghost" size="icon-sm" className="hidden text-muted-foreground md:inline-flex" aria-label="Nuova chat" onClick={newChat}>
                <SquarePen />
              </Button>
            </>
          )}
          <ModelSelector models={models} value={model} onValueChange={setModel} variant="ghost" className="h-8 px-2.5" />
          {active && <h1 className="mx-2 hidden min-w-0 flex-1 truncate text-center text-sm font-medium text-muted-foreground lg:block">{active.title}</h1>}
          <div className="ml-auto flex items-center gap-1">
            {active && (
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={share}>
                <Share /> <span className="hidden sm:inline">{shared ? "Link copiato" : "Condividi"}</span>
              </Button>
            )}
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground md:hidden" aria-label="Nuova chat" onClick={newChat}>
              <SquarePen />
            </Button>
          </div>
        </header>

        {!active ? (
          /* ── Schermata iniziale ── */
          <div className="relative flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-16">
            <div aria-hidden className="pointer-events-none absolute top-[18%] left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-brand/10 blur-[120px] dark:bg-brand/15" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(color-mix(in_oklch,var(--foreground)_12%,transparent)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,black,transparent_75%)] opacity-60" />
            <div className="relative flex w-full max-w-2xl flex-col items-center gap-8 motion-safe:animate-in">
              <div className="grid gap-3 text-center">
                <span className="mx-auto inline-flex items-center gap-1.5 rounded-full border bg-background/70 px-3 py-1 text-xs text-muted-foreground shadow-xs backdrop-blur dark:bg-card/60">
                  <span className="size-1.5 rounded-full bg-brand" /> {models.find((m) => m.id === model)?.name} è pronto
                </span>
                <h1 className="font-display text-4xl font-medium tracking-[-0.03em] text-balance sm:text-5xl">
                  {greeting()}, Giulia
                </h1>
                <p className="text-base text-muted-foreground sm:text-lg">Come posso aiutarti oggi?</p>
              </div>
              <div className="w-full">
                <Composer status={status} onSend={send} onStop={stop} autoFocus={isDesktop} placeholder="Chiedi qualsiasi cosa a Prompto…" />
              </div>
              <Suggestions className="w-full">
                {suggestions.map((s) => (
                  <Suggestion key={s.text} suggestion={s.text} icon={s.icon} onSelect={(t) => send(t)} />
                ))}
              </Suggestions>
            </div>
          </div>
        ) : (
          /* ── Thread ── */
          <>
            <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto [scrollbar-gutter:stable] [scrollbar-width:thin]">
              <div ref={innerRef} className="mx-auto flex max-w-3xl flex-col gap-9 px-4 pt-8 pb-40 sm:px-6" aria-busy={generating}>
                {active.messages.map((m, i) =>
                  m.role === "user" ? (
                    <ChatMessage key={m.id} from="user" className="motion-safe:animate-in">
                      {!!m.files?.length && (
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {m.files.map((f) => (
                            <span key={f} className="inline-flex h-7 items-center gap-1.5 rounded-lg border bg-background px-2 text-xs text-muted-foreground dark:bg-input/30">
                              <FileText className="size-3.5 text-brand" /> {f}
                            </span>
                          ))}
                        </div>
                      )}
                      <ChatMessageContent>{m.text}</ChatMessageContent>
                    </ChatMessage>
                  ) : (
                    <AssistantMessage key={m.id} m={m} isLast={i === active.messages.length - 1} onStreamDone={onStreamDone} onRegenerate={regenerate} />
                  )
                )}
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background from-60% to-transparent pt-10">
              <div className="pointer-events-auto relative mx-auto max-w-3xl px-3 pb-3 sm:px-6 sm:pb-4">
                {!atBottom && (
                  <button
                    type="button"
                    onClick={scrollToBottom}
                    aria-label="Vai all'ultimo messaggio"
                    className="absolute -top-12 left-1/2 flex size-9 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border bg-background text-muted-foreground shadow-md transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-safe:animate-in dark:bg-card"
                  >
                    <ArrowDown className="size-4" />
                  </button>
                )}
                <Composer status={status} onSend={send} onStop={stop} placeholder="Rispondi a Prompto…" />
                <p className="mt-2 text-center text-[11px] text-muted-foreground">Prompto può commettere errori. Verifica le informazioni importanti.</p>
              </div>
            </div>
          </>
        )}
      </main>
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
