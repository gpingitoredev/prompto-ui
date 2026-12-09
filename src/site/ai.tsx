import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Bot,
  Brain,
  Check,
  Compass,
  Feather,
  Globe,
  Languages,
  Maximize2,
  MessagesSquare,
  Pause,
  Play,
  Plane,
  RotateCcw,
  ScrollText,
  Shapes,
  Sparkles,
  TextCursorInput,
  Utensils,
  Zap,
} from "lucide-react"
import { buttonVariants, Button } from "@/components/ui/button"
import { ChatMessage, ChatMessageActions, ChatMessageContent, ChatTypingIndicator, type ChatMessageLabels } from "@/components/ui/chat-message"
import { Reasoning, ReasoningContent, ReasoningStep, ReasoningSteps, ReasoningTrigger, type ReasoningLabels } from "@/components/ui/reasoning"
import { ToolCall, type ToolCallLabels } from "@/components/ui/tool-call"
import { SourceCitation, Sources, type Source, type SourcesLabels } from "@/components/ui/sources"
import { StreamingText } from "@/components/ui/streaming-text"
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputMicButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputLabels,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"
import { ModelSelector, type Model, type ModelSelectorLabels } from "@/components/ui/model-selector"
import { cn } from "@/lib/utils"
import { buildPrompt } from "./prompt"
import { BlockOf, ExampleOf, blockList, components, sourceOf, type Meta } from "./registry"
import { href } from "./router"
import { Mark, useCopy } from "./shared"
import { useI18n, type Lang } from "./i18n"
import { AiToolIcon } from "./ai-tool-icon"

/* ─────────────────────────────────────────────────────────────
   Prompto AI Kit — la sezione dedicata ai componenti per assistenti AI.
   L'elenco dei componenti è dinamico: tutti i meta con category "AI",
   raggruppati per il campo `group` (senza group → "Altro").
───────────────────────────────────────────────────────────── */

const GROUP_ORDER = ["Input", "Conversazione", "Ragionamento", "Agenti", "Voce", "Output"]
const OTHER = "Altro"
const AI_BLOCKS = ["app-chat-ai", "chat-widget", "copilot-sidebar", "agent-workspace"]

const GROUP_ICONS: Record<string, typeof Brain> = {
  Input: TextCursorInput,
  Conversazione: MessagesSquare,
  Ragionamento: Brain,
  Agenti: Bot,
  Voce: AudioLines,
  Output: ScrollText,
}

type GroupText = { name: string; desc: string }

const TX = {
  en: {
    eyebrow: "Prompto AI Kit",
    h1a: "Everything you need to build an ",
    h1b: "AI assistant",
    sub: "Prompt inputs, streaming answers, reasoning, tool calls, sources, voice. Production-grade chat components that look great, stay accessible and speak your language.",
    count: (n: number) => `${n} AI components`,
    blocks: (n: number) => `${n} ready-made ${n === 1 ? "screen" : "screens"}`,
    groupsCount: (n: number) => `${n} groups`,
    oneComponent: "component",
    manyComponents: "components",
    ctaBrowse: "Browse the components",
    ctaApp: "See the chat app",
    live: "Live demo",
    pause: "Pause demo",
    play: "Play demo",
    replay: "Replay demo",
    demoSr: "Automatic demo: a user asks for a trip plan, the assistant reasons, searches the web, streams the answer and cites its sources.",
    assistant: "Prompto Assistant",
    you: "You",
    onScreen: "On screen now",
    onScreenHint: "Every piece of this window is a component you can copy.",
    welcome: "How can I help you today?",
    welcomeSub: "Ask anything, or start from a suggestion.",
    question: "Plan 3 days in Florence for under €400",
    suggestions: ["Plan 3 days in Florence for under €400", "Where to eat in Bologna", "Explain the Renaissance in 5 lines"],
    steps: [
      { title: "Understanding the request", text: "3 days, Florence, total budget under €400 including lodging." },
      { title: "Checking live data", text: "Museum hours and prices for this week, central B&B rates." },
      { title: "Building the plan", text: "Grouping stops by neighbourhood to keep walks short." },
    ],
    toolTitle: "Web search",
    toolInput: { query: "Uffizi opening hours and tickets this week", results: 3 } as Record<string, unknown>,
    toolOutput: { results: 3, top: "uffizi.it/en/visit", cached: false } as Record<string, unknown>,
    answer:
      "Here's a 3-day plan that stays under €400:\n\nDay 1 · The Duomo and Brunelleschi's dome at opening time, lunch at Sant'Ambrogio market.\nDay 2 · Uffizi at 8:15 (book ahead), sunset at Piazzale Michelangelo.\nDay 3 · Oltrarno workshops and the Boboli Gardens.\n\nEstimated total: €365, including a central B&B.",
    navLabel: "Component groups",
    groupsEyebrow: "The components",
    groupsTitle: "One kit, every moment of the conversation.",
    groupsDesc: "From the first keystroke to the cited answer: each group covers a stage of the assistant experience.",
    groups: {
      Input: { name: "Input", desc: "Where the conversation starts: a prompt box with attachments, dictation and limits, plus the model picker." },
      Conversazione: { name: "Conversation", desc: "Messages, markdown, code blocks, actions and suggestions to keep the dialogue moving." },
      Ragionamento: { name: "Reasoning", desc: "Show how the model thinks: collapsible chains of thought with live steps and timing." },
      Agenti: { name: "Agents", desc: "Make tool calls and agent steps readable: parameters, results, status and duration." },
      Voce: { name: "Voice", desc: "Talk to your assistant: recording with a live waveform, timer and keyboard shortcuts." },
      Output: { name: "Output", desc: "Answers that stream in naturally and cite where they come from." },
      [OTHER]: { name: "More", desc: "Other building blocks for AI interfaces." },
    } as Record<string, GroupText>,
    isNew: "New",
    copyPrompt: "Copy AI prompt",
    copied: "Copied",
    open: "Open",
    openAria: (t: string) => `Open ${t}`,
    blocksEyebrow: "AI blocks",
    blocksTitle: "Whole screens, ready to ship.",
    blocksDesc: "Complete AI interfaces assembled from the kit. Open them full screen, or copy the prompt and rebuild them in your stack.",
    fullScreen: "Full screen",
    whyEyebrow: "Why Prompto for AI",
    whyTitle: "Built for real assistants, not screenshots.",
    why: [
      { title: "Streaming-ready", desc: "Every component handles partial content: cursors, shimmer, live status and smooth reveal without layout jumps." },
      { title: "Accessible by default", desc: "aria-live announcements, full keyboard support, visible focus and respect for reduced motion." },
      { title: "Translatable labels", desc: "Every string lives in a `labels` prop. Ship your assistant in any language without forking the code." },
      { title: "An AI prompt for each one", desc: "Copy a precise prompt and let Claude, Cursor or v0 rebuild the component in Vue, Svelte or Flutter." },
    ],
    ctaTitle: "Start building your assistant today.",
    ctaSub: "Free and open source under the MIT license. Copy the code, or copy the prompt.",
    empty: "AI components are on their way.",
  },
  it: {
    eyebrow: "Prompto AI Kit",
    h1a: "Tutto quello che serve per costruire un ",
    h1b: "assistente AI",
    sub: "Campi prompt, risposte in streaming, ragionamento, chiamate agli strumenti, fonti, voce. Componenti chat da produzione: belli, accessibili e nella tua lingua.",
    count: (n: number) => `${n} componenti AI`,
    blocks: (n: number) => `${n} ${n === 1 ? "schermata pronta" : "schermate pronte"}`,
    groupsCount: (n: number) => `${n} gruppi`,
    oneComponent: "componente",
    manyComponents: "componenti",
    ctaBrowse: "Sfoglia i componenti",
    ctaApp: "Vedi l'app chat",
    live: "Demo dal vivo",
    pause: "Metti in pausa la demo",
    play: "Riprendi la demo",
    replay: "Riavvia la demo",
    demoSr: "Demo automatica: un utente chiede un itinerario, l'assistente ragiona, cerca sul web, scrive la risposta in streaming e cita le fonti.",
    assistant: "Assistente Prompto",
    you: "Tu",
    onScreen: "In questo momento",
    onScreenHint: "Ogni parte di questa finestra è un componente che puoi copiare.",
    welcome: "Come posso aiutarti oggi?",
    welcomeSub: "Chiedi qualsiasi cosa, o parti da un suggerimento.",
    question: "Organizza 3 giorni a Firenze con meno di 400 €",
    suggestions: ["Organizza 3 giorni a Firenze con meno di 400 €", "Dove mangiare a Bologna", "Spiegami il Rinascimento in 5 righe"],
    steps: [
      { title: "Capisco la richiesta", text: "3 giorni, Firenze, budget totale sotto i 400 € compreso l'alloggio." },
      { title: "Controllo i dati aggiornati", text: "Orari e prezzi dei musei di questa settimana, tariffe dei B&B in centro." },
      { title: "Costruisco l'itinerario", text: "Raggruppo le tappe per quartiere per ridurre gli spostamenti." },
    ],
    toolTitle: "Ricerca sul web",
    toolInput: { query: "orari e biglietti Uffizi questa settimana", risultati: 3 } as Record<string, unknown>,
    toolOutput: { risultati: 3, primo: "uffizi.it/visita", cache: false } as Record<string, unknown>,
    answer:
      "Ecco un itinerario di 3 giorni sotto i 400 €:\n\nGiorno 1 · Duomo e cupola del Brunelleschi all'apertura, pranzo al mercato di Sant'Ambrogio.\nGiorno 2 · Uffizi alle 8:15 (prenota prima), tramonto al Piazzale Michelangelo.\nGiorno 3 · Botteghe dell'Oltrarno e Giardino di Boboli.\n\nTotale stimato: 365 €, B&B in centro compreso.",
    navLabel: "Gruppi di componenti",
    groupsEyebrow: "I componenti",
    groupsTitle: "Un solo kit, ogni momento della conversazione.",
    groupsDesc: "Dal primo tasto premuto alla risposta con le fonti: ogni gruppo copre una fase dell'esperienza dell'assistente.",
    groups: {
      Input: { name: "Input", desc: "Dove inizia la conversazione: campo prompt con allegati, dettatura e limiti, più la scelta del modello." },
      Conversazione: { name: "Conversazione", desc: "Messaggi, markdown, blocchi di codice, azioni e suggerimenti per far scorrere il dialogo." },
      Ragionamento: { name: "Ragionamento", desc: "Mostra come pensa il modello: catene di ragionamento richiudibili con passi e tempi dal vivo." },
      Agenti: { name: "Agenti", desc: "Rendi leggibili strumenti e passi degli agenti: parametri, risultati, stato e durata." },
      Voce: { name: "Voce", desc: "Parla con l'assistente: registrazione con forma d'onda dal vivo, timer e scorciatoie da tastiera." },
      Output: { name: "Output", desc: "Risposte che arrivano in modo naturale e citano da dove vengono." },
      [OTHER]: { name: "Altro", desc: "Altri mattoncini per le interfacce AI." },
    } as Record<string, GroupText>,
    isNew: "Nuovo",
    copyPrompt: "Copia prompt AI",
    copied: "Copiato",
    open: "Apri",
    openAria: (t: string) => `Apri ${t}`,
    blocksEyebrow: "Blocchi AI",
    blocksTitle: "Schermate intere, pronte da pubblicare.",
    blocksDesc: "Interfacce AI complete, assemblate con il kit. Aprile a schermo intero, oppure copia il prompt e ricostruiscile nel tuo stack.",
    fullScreen: "Schermo intero",
    whyEyebrow: "Perché Prompto per l'AI",
    whyTitle: "Fatto per assistenti veri, non per gli screenshot.",
    why: [
      { title: "Pronto per lo streaming", desc: "Ogni componente gestisce contenuti parziali: cursore, shimmer, stato dal vivo e comparsa fluida senza salti di layout." },
      { title: "Accessibile di serie", desc: "Annunci aria-live, tastiera completa, focus visibile e rispetto della riduzione del movimento." },
      { title: "Testi traducibili", desc: "Ogni stringa passa dalla prop `labels`. Porta il tuo assistente in qualsiasi lingua senza toccare il codice." },
      { title: "Un prompt AI per ognuno", desc: "Copia un prompt preciso e lascia che Claude, Cursor o v0 ricostruiscano il componente in Vue, Svelte o Flutter." },
    ],
    ctaTitle: "Inizia oggi a costruire il tuo assistente.",
    ctaSub: "Gratis e open source con licenza MIT. Copia il codice, oppure copia il prompt.",
    empty: "I componenti AI sono in arrivo.",
  },
}
type Tx = (typeof TX)["en"]

/* Testi inglesi per i componenti (il default dei componenti è l'italiano). */
const LABELS_EN = {
  chat: {
    actions: "Message actions",
    copy: "Copy",
    copied: "Copied",
    copiedAnnounce: "Message copied to clipboard",
    regenerate: "Regenerate response",
    helpful: "Helpful",
    notHelpful: "Not helpful",
    typing: "The assistant is typing",
    codeFallbackLanguage: "code",
    codeCopy: "Copy",
    codeCopied: "Copied",
    codeCopyAria: "Copy code",
    codeCopiedAria: "Code copied",
  } satisfies ChatMessageLabels,
  reasoning: {
    thinking: "Thinking…",
    thinkingAnnounce: "Reasoning in progress",
    thought: "Thought",
    thoughtFor: (s: number) => (s < 60 ? `Thought for ${s} ${s === 1 ? "second" : "seconds"}` : `Thought for ${Math.floor(s / 60)} min ${s % 60} s`),
    region: "Reasoning",
  } satisfies ReasoningLabels,
  tool: {
    status: { pending: "Pending", running: "Running", completed: "Completed", error: "Error" },
    input: "Parameters",
    output: "Result",
    outputPlaceholder: "The result will appear here when the call finishes.",
    copy: (label: string) => `Copy ${label.toLowerCase()}`,
    copied: (label: string) => `${label} copied`,
    announce: (name: string, status: string) => `${name}: ${status}`,
  } satisfies Partial<ToolCallLabels>,
  sources: {
    title: "Sources",
    citation: (i: number, title: string, domain: string) => `Source ${i}: ${title} (${domain})`,
  } satisfies SourcesLabels,
  prompt: {
    dropFiles: "Drop files to attach them",
    placeholder: "Ask anything…",
    message: "Message",
    attachments: "Attachments",
    removeAttachment: (name: string) => `Remove ${name}`,
    attachFile: "Attach file",
    dictate: "Dictate message",
    stopDictation: "Stop dictation",
    model: "Model",
    send: "Send message",
    sendTitle: "Send (Enter)",
    stopGeneration: "Stop generating",
    stopTitle: "Stop",
    limitExceeded: "limit exceeded",
    formatNumber: (n: number) => n.toLocaleString("en-US"),
  } satisfies Partial<PromptInputLabels>,
  model: {
    placeholder: "Choose a model",
    model: "Model",
    badges: { fast: "Fast", capable: "Most capable", cheap: "Affordable" },
    speed: "Speed",
    cost: "Cost",
    meter: (label: string, value: number, max: number) => `${label}: ${value} of ${max}`,
  } satisfies ModelSelectorLabels,
}

/* ───────────────── Utilità ───────────────── */

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduced
}

/** true quando l'elemento è visibile. Con `once` resta true dopo la prima comparsa (montaggio pigro). */
function useInView<T extends Element>(once = false, rootMargin = "0px") {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) setInView(false)
      },
      { rootMargin }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, rootMargin])
  return [ref, inView] as const
}

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })

const CARD =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-medium tracking-[0.28em] text-brand uppercase">{children}</p>
}

function SectionTitle({ eyebrow, title, desc, center }: { eyebrow: string; title: string; desc?: string; center?: boolean }) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-3", center && "mx-auto items-center text-center")}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="text-silver font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-balance md:text-5xl">{title}</h2>
      {desc && <p className="text-base leading-relaxed text-balance text-muted-foreground md:text-lg">{desc}</p>}
    </div>
  )
}

/* ───────────────── Dati ───────────────── */

const aiComponents = components.filter((m) => m.category === "AI")

function groupAi(list: Meta[]) {
  const map = new Map<string, Meta[]>()
  for (const g of GROUP_ORDER) map.set(g, [])
  const extra: string[] = []
  for (const m of list) {
    const g = m.group?.trim() || OTHER
    if (!map.has(g)) {
      map.set(g, [])
      if (g !== OTHER) extra.push(g)
    }
    map.get(g)!.push(m)
  }
  // ordine: gruppi noti, poi gruppi nuovi, "Altro" sempre in fondo
  const order = [...GROUP_ORDER, ...extra.sort((a, b) => a.localeCompare(b)), OTHER]
  return order.filter((g) => map.get(g)?.length).map((g) => [g, map.get(g)!] as const)
}

const groupId = (g: string) => `ai-${g.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`

/* ═════════════════════════════════ Pagina ═════════════════════════════════ */

export function AiPage() {
  const { lang } = useI18n()
  const t = TX[lang]
  const groups = useMemo(() => groupAi(aiComponents), [])
  const aiBlocks = useMemo(() => AI_BLOCKS.map((n) => blockList.find((b) => b.name === n)).filter((b): b is Meta => !!b && !!BlockOf(b.name)), [])

  return (
    <div className="flex flex-col">
      <Hero t={t} lang={lang} groupsCount={groups.length} blocksCount={aiBlocks.length} />
      <GroupNav t={t} groups={groups} />
      <div id="ai-components" className="scroll-mt-28">
        <section className="mx-auto max-w-[1400px] px-4 pt-16 md:px-6 md:pt-20">
          <SectionTitle eyebrow={t.groupsEyebrow} title={t.groupsTitle} desc={t.groupsDesc} />
        </section>
        {groups.length ? (
          groups.map(([g, list], i) => <GroupSection key={g} t={t} group={g} list={list} index={i} />)
        ) : (
          <p className="mx-auto my-16 max-w-[1400px] px-4 text-muted-foreground md:px-6">{t.empty}</p>
        )}
      </div>
      {aiBlocks.length > 0 && <BlocksSection t={t} blocks={aiBlocks} />}
      <Why t={t} />
    </div>
  )
}

/* ───────────────── Hero ───────────────── */

function Hero({ t, lang, groupsCount, blocksCount }: { t: Tx; lang: Lang; groupsCount: number; blocksCount: number }) {
  const hasApp = !!BlockOf("app-chat-ai")
  return (
    <section className="prompto-hero relative isolate overflow-hidden border-b">
      <div className="prompto-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-20 text-center md:pt-28">
        <span className="mb-9 inline-flex items-center gap-2 rounded-full bg-background/60 py-1 pr-3.5 pl-1 text-[13px] tracking-[0.01em] text-foreground/75 shadow-[0_0_0_1px_var(--border)] backdrop-blur dark:bg-white/[0.04]">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium tracking-[0.04em] text-brand-foreground">
            <Mark className="h-2.5 w-[11px]" /> AI
          </span>
          {t.eyebrow}
        </span>
        <h1 className="font-display text-[44px] leading-[1.02] font-medium tracking-[-0.035em] text-balance md:text-7xl lg:text-[84px]">
          <span className="text-silver">{t.h1a}</span>
          <span className="bg-gradient-to-r from-[#8f7aff] via-brand to-[#b9acff] bg-clip-text pb-1 text-transparent">{t.h1b}</span>
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-balance text-muted-foreground md:text-[19px]">{t.sub}</p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Button variant="brand" size="lg" className="h-12 rounded-full px-7" onClick={() => scrollToId("ai-components")}>
            {t.ctaBrowse} <ArrowRight />
          </Button>
          {hasApp && (
            <a href={href("blocchi", "vista", "app-chat-ai")} className={buttonVariants({ variant: "ghost", size: "lg", className: "h-12 rounded-full px-7 shadow-[0_0_0_1px_var(--border)] dark:hover:bg-white/[0.06]" })}>
              <MessagesSquare /> {t.ctaApp}
            </a>
          )}
        </div>

        {/* cifre chiave: grandi, sottili, separate da filetti */}
        <dl className="mt-14 grid w-full max-w-xl grid-cols-3 divide-x divide-border/70">
          {[t.count(aiComponents.length), t.groupsCount(groupsCount), ...(blocksCount ? [t.blocks(blocksCount)] : [])].map((s) => {
            const [n, ...rest] = s.split(" ")
            return (
              <div key={s} className="flex flex-col items-center gap-1 px-2">
                <dt className="text-silver font-display text-3xl leading-none font-medium tracking-[-0.03em] tabular-nums md:text-4xl">{n}</dt>
                <dd className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">{rest.join(" ")}</dd>
              </div>
            )
          })}
        </dl>
      </div>

      <div className="relative mx-auto mt-14 max-w-6xl px-4 pb-16 md:mt-16 md:px-6 md:pb-24">
        {/* alone violet */}
        <div aria-hidden className="pointer-events-none absolute inset-x-[8%] top-6 bottom-24 -z-10 rounded-[64px] bg-brand/25 blur-[110px] dark:bg-brand/35" />
        <LiveDemo key={lang} t={t} lang={lang} />
      </div>
    </section>
  )
}

/* ───────────────── Demo dal vivo ───────────────── */

const FINAL = 7
// durata di ogni fase (ms): 0 scrittura (dinamica) · 1 inviato · 2-4 ragionamento · 5 strumento · 6 streaming (onComplete) · 7 pausa finale
const DUR = [0, 900, 1100, 1100, 1100, 1600, 0, 6500]

const SOURCES: Source[] = [
  { title: "Galleria degli Uffizi — Visit", url: "https://www.uffizi.it/en/visit", description: "Opening hours, tickets and booking." },
  { title: "Opera di Santa Maria del Fiore", url: "https://duomo.firenze.it/en/", description: "Duomo, Brunelleschi's dome and the Baptistery." },
  { title: "Boboli Gardens", url: "https://www.uffizi.it/en/boboli-garden", description: "The Medici gardens behind Palazzo Pitti." },
]

const INSPECTOR: { name: string; phases: number[] }[] = [
  { name: "prompt-input", phases: [0] },
  { name: "suggestions", phases: [0] },
  { name: "chat-message", phases: [1] },
  { name: "reasoning", phases: [2, 3, 4] },
  { name: "tool-call", phases: [5] },
  { name: "streaming-text", phases: [6] },
  { name: "sources", phases: [7] },
  { name: "model-selector", phases: [] },
]

function LiveDemo({ t, lang }: { t: Tx; lang: Lang }) {
  const reduced = useReducedMotion()
  const [ref, inView] = useInView<HTMLDivElement>(false, "-80px")
  const [paused, setPaused] = useState(false)
  const running = inView && !paused && !reduced

  const [loop, setLoop] = useState(0)
  const [phase, setPhase] = useState(0)
  const [typed, setTyped] = useState(0)
  const q = t.question
  const p = reduced ? FINAL : phase

  const restart = () => {
    setPhase(0)
    setTyped(0)
    setLoop((l) => l + 1)
  }

  useEffect(() => {
    if (!running) return
    let id: number | undefined
    if (phase === 0) {
      id = typed < q.length ? window.setTimeout(() => setTyped((n) => n + 1), 32 + Math.random() * 38) : window.setTimeout(() => setPhase(1), 550)
    } else if (phase === FINAL) {
      id = window.setTimeout(restart, DUR[FINAL])
    } else if (phase !== 6) {
      id = window.setTimeout(() => setPhase((x) => x + 1), DUR[phase])
    }
    return () => window.clearTimeout(id)
  }, [running, phase, typed, q.length])

  const onStreamDone = useCallback(() => setPhase((x) => (x === 6 ? FINAL : x)), [])

  const status: PromptInputStatus = p === 1 ? "submitted" : p >= 2 && p <= 6 ? "generating" : "idle"
  const en = lang === "en"
  const models: Model[] = useMemo(
    () => [
      { id: "pro", name: "Prompto Pro", description: en ? "Deep reasoning, code and analysis." : "Ragionamento profondo, codice e analisi.", badge: "capable", speed: 2, cost: 5, icon: <Sparkles /> },
      { id: "flash", name: "Prompto Flash", description: en ? "Near-instant answers for everyday tasks." : "Risposte quasi istantanee per ogni giorno.", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
      { id: "mini", name: "Prompto Mini", description: en ? "Light and affordable at scale." : "Leggero ed economico, per grandi volumi.", badge: "cheap", speed: 4, cost: 1, icon: <Feather /> },
    ],
    [en]
  )
  const stepNow = p - 2 // indice del passo attivo durante il ragionamento
  const inspector = INSPECTOR.map((x) => ({ ...x, m: components.find((c) => c.name === x.name) })).filter((x) => x.m)
  const { meta } = useI18n()

  return (
    <div ref={ref} role="region" aria-label={t.live} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <p className="sr-only">{t.demoSr}</p>
      {/* finestra */}
      <div className={cn(CARD, "relative flex flex-col overflow-hidden text-left before:pointer-events-none before:absolute before:inset-x-12 before:top-0 before:z-10 before:h-px before:bg-gradient-to-r before:from-transparent before:via-brand before:to-transparent shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_40px_80px_-32px_rgb(40_20_120/0.35)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_40px_100px_-30px_rgb(0_0_0/0.8)]")}>
        <div className="flex h-14 items-center gap-3 border-b px-4">
          <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_4px_color-mix(in_oklch,var(--brand)_14%,transparent)]">
            <Mark className="h-3.5 w-[15px]" />
          </span>
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-medium tracking-[-0.01em]">{t.assistant}</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn("size-1.5 rounded-full bg-success", running && "motion-safe:animate-pulse")} /> {t.live}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <div className="hidden sm:block">
              <ModelSelector models={models} defaultValue="pro" variant="ghost" labels={en ? LABELS_EN.model : undefined} />
            </div>
            {!reduced && (
              <Button variant="ghost" size="icon-sm" aria-label={paused ? t.play : t.pause} aria-pressed={paused} onClick={() => setPaused((x) => !x)}>
                {paused ? <Play /> : <Pause />}
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t.replay}
              onClick={() => {
                setPaused(false)
                restart()
              }}
              className={cn(reduced && "hidden")}
            >
              <RotateCcw />
            </Button>
          </div>
        </div>

        {/* conversazione: inert, è una demo che si gioca da sola */}
        <div inert aria-hidden className="relative h-[480px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_56px)] md:h-[500px]">
          <div className="mx-auto flex h-full max-w-2xl flex-col justify-end gap-6 px-4 pt-14 pb-4 sm:px-6">
            {p === 0 ? (
              <div className="flex flex-col items-center gap-5 pb-6 text-center motion-safe:animate-[kopia-fade_400ms_ease-out]">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset">
                  <Mark className="h-5 w-[21px] text-foreground" />
                </span>
                <div>
                  <p className="font-display text-xl font-medium tracking-[-0.02em]">{t.welcome}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t.welcomeSub}</p>
                </div>
                <Suggestions className="w-full" labels={en ? { group: "Suggested prompts" } : undefined}>
                  {t.suggestions.map((s, i) => (
                    <Suggestion key={s} suggestion={s} icon={[<Plane key="a" />, <Utensils key="b" />, <Compass key="c" />][i]} />
                  ))}
                </Suggestions>
              </div>
            ) : (
              <>
                <ChatMessage from="user" avatar={<span>{en ? "AM" : "GR"}</span>} className="motion-safe:animate-in">
                  <ChatMessageContent>{q}</ChatMessageContent>
                </ChatMessage>

                <ChatMessage from="assistant" avatar={<Mark className="h-3.5 w-[15px]" />} className="motion-safe:animate-in">
                  {p === 1 ? (
                    <ChatTypingIndicator labels={en ? LABELS_EN.chat : undefined} />
                  ) : (
                    <div className="flex flex-col gap-3">
                      <Reasoning isThinking={p <= 4} duration={p > 4 ? 3 : undefined} open={p <= 4} onOpenChange={() => {}} labels={en ? LABELS_EN.reasoning : undefined}>
                        <ReasoningTrigger />
                        <ReasoningContent>
                          <ReasoningSteps>
                            {t.steps.slice(0, p <= 4 ? stepNow + 1 : t.steps.length).map((s, i) => (
                              <ReasoningStep key={s.title} status={p > 4 || i < stepNow ? "done" : "active"} title={s.title}>
                                {s.text}
                              </ReasoningStep>
                            ))}
                          </ReasoningSteps>
                        </ReasoningContent>
                      </Reasoning>

                      {p >= 5 && (
                        <ToolCall
                          className="motion-safe:animate-in"
                          name={en ? "search_web" : "cerca_web"}
                          title={t.toolTitle}
                          icon={<Globe />}
                          status={p === 5 ? "running" : "completed"}
                          duration={p > 5 ? 1240 : undefined}
                          input={t.toolInput}
                          output={p > 5 ? t.toolOutput : undefined}
                          labels={en ? LABELS_EN.tool : undefined}
                        />
                      )}

                      {p >= 6 && (
                        <ChatMessageContent>
                          <p className="text-[15px] leading-7">
                            <StreamingText key={loop} text={t.answer} speed={110} animate={!reduced} paused={!running && !reduced && p === 6} onComplete={onStreamDone} />
                            {p >= FINAL && (
                              <span className="motion-safe:animate-[kopia-fade_300ms_ease-out]">
                                {" "}
                                <SourceCitation index={1} source={SOURCES[0]} labels={en ? LABELS_EN.sources : undefined} />{" "}
                                <SourceCitation index={2} source={SOURCES[1]} labels={en ? LABELS_EN.sources : undefined} />
                              </span>
                            )}
                          </p>
                        </ChatMessageContent>
                      )}

                      {p >= FINAL && (
                        <div className="flex flex-col gap-2 motion-safe:animate-[kopia-fade_400ms_ease-out]">
                          <ChatMessageActions content={t.answer} onRegenerate={() => {}} alwaysVisible labels={en ? LABELS_EN.chat : undefined} />
                          <Sources sources={SOURCES} defaultOpen={false} labels={en ? LABELS_EN.sources : undefined} />
                        </div>
                      )}
                    </div>
                  )}
                </ChatMessage>
              </>
            )}
          </div>
        </div>

        <div inert aria-hidden className="border-t bg-background/40 p-3 sm:p-4">
          <div className="mx-auto max-w-2xl">
            <PromptInput value={p === 0 ? q.slice(0, typed) : ""} onValueChange={() => {}} status={status} labels={en ? LABELS_EN.prompt : undefined}>
              <PromptInputTextarea />
              <PromptInputToolbar>
                <PromptInputTools>
                  <PromptInputAttachButton />
                </PromptInputTools>
                <PromptInputTools>
                  <PromptInputMicButton />
                  <PromptInputSubmit />
                </PromptInputTools>
              </PromptInputToolbar>
            </PromptInput>
          </div>
        </div>
      </div>

      {/* ispettore: quali componenti sono in scena */}
      <aside className={cn(CARD, "hidden flex-col gap-1 self-start p-3 text-left lg:flex")}>
        <p className="px-2 pt-1 text-[11px] font-medium tracking-[0.22em] text-muted-foreground uppercase">{t.onScreen}</p>
        <p className="px-2 pb-2 text-xs text-muted-foreground">{t.onScreenHint}</p>
        <ul className="flex flex-col gap-0.5">
          {inspector.map(({ name, phases, m }) => {
            const active = phases.includes(p)
            return (
              <li key={name}>
                <a
                  href={href("componenti", name)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-4 focus-visible:ring-brand/25",
                    active ? "bg-brand/10 font-medium text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent)]" : "text-foreground/75 hover:bg-accent hover:text-foreground"
                  )}
                >
                  <span className={cn("size-1.5 shrink-0 rounded-full transition-colors", active ? "bg-brand shadow-[0_0_0_4px_color-mix(in_oklch,var(--brand)_20%,transparent)]" : "bg-foreground/20")} />
                  <span className="truncate">{meta(m!).title}</span>
                  <code className="ml-auto truncate font-mono text-[11px] opacity-60">{name}</code>
                </a>
              </li>
            )
          })}
        </ul>
      </aside>
    </div>
  )
}

/* ───────────────── Navigazione per gruppi ───────────────── */

function GroupNav({ t, groups }: { t: Tx; groups: (readonly [string, Meta[]])[] }) {
  const [active, setActive] = useState<string | null>(null)
  useEffect(() => {
    const els = groups.map(([g]) => document.getElementById(groupId(g))).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: "-35% 0px -60% 0px" }
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [groups])

  if (!groups.length) return null
  return (
    <nav aria-label={t.navLabel} className="sticky top-14 z-30 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex max-w-[1400px] gap-1.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] md:justify-center md:px-6">
        {groups.map(([g, list]) => {
          const Icon = GROUP_ICONS[g] ?? Shapes
          const on = active === groupId(g)
          return (
            <button
              key={g}
              type="button"
              aria-current={on ? "true" : undefined}
              onClick={() => scrollToId(groupId(g))}
              className={cn(
                "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium outline-none transition-[background-color,color,box-shadow,transform] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]",
                on ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]" : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {(t.groups[g] ?? { name: g }).name}
              <span className="text-xs tabular-nums opacity-60">{list.length}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ───────────────── Sezione di un gruppo ───────────────── */

function GroupSection({ t, group, list, index }: { t: Tx; group: string; list: Meta[]; index: number }) {
  const Icon = GROUP_ICONS[group] ?? Shapes
  const txt = t.groups[group] ?? { name: group, desc: "" }
  return (
    <section id={groupId(group)} aria-labelledby={`${groupId(group)}-title`} className="mx-auto max-w-[1400px] scroll-mt-32 px-4 pt-14 md:px-6 md:pt-20">
      <div className="flex items-end gap-5 border-t pt-8 md:gap-8 md:pt-10">
        <span aria-hidden className="bg-gradient-to-b from-brand to-brand/30 bg-clip-text font-display text-[48px] leading-[0.85] font-medium tracking-[-0.05em] text-transparent tabular-nums md:text-[64px]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex min-w-0 flex-col gap-1.5 pb-1">
          <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.24em] text-brand uppercase">
            <Icon className="size-3.5" /> {list.length} {list.length === 1 ? t.oneComponent : t.manyComponents}
          </p>
          <h3 id={`${groupId(group)}-title`} className="font-display text-2xl leading-tight font-medium tracking-[-0.025em] md:text-[34px]">
            {txt.name}
          </h3>
          {txt.desc && <p className="max-w-xl text-sm leading-relaxed text-balance text-muted-foreground md:text-base">{txt.desc}</p>}
        </div>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((m) => (
          <ComponentCard key={m.name} t={t} m={m} />
        ))}
      </div>
    </section>
  )
}

function ComponentCard({ t, m }: { t: Tx; m: Meta }) {
  const { meta, lang } = useI18n()
  const x = meta(m)
  const Example = ExampleOf(m.name)
  const copy = useCopy()
  const [ref, seen] = useInView<HTMLDivElement>(true, "200px")
  return (
    <article className={cn(CARD, "group/card flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_24px_60px_-30px_var(--brand)]")}>
      <div ref={ref} className="prompto-dots relative flex h-72 items-center justify-center overflow-hidden border-b bg-background p-6">
        {Example && seen ? (
          <FitPreview>
            <Example />
          </FitPreview>
        ) : (
          <Sparkles className="size-5 text-muted-foreground/40" aria-hidden />
        )}
        {m.new && (
          <span className="absolute top-3 left-3 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-medium tracking-[0.04em] text-brand ring-1 ring-brand/20 ring-inset backdrop-blur">
            {t.isNew}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <a href={href("componenti", m.name)} className="self-start font-display text-lg font-medium tracking-[-0.02em] underline-offset-4 outline-none hover:underline focus-visible:underline">
          {x.title}
        </a>
        <p className="line-clamp-2 text-sm text-muted-foreground">{x.description}</p>
        <div className="mt-auto flex gap-2 pt-3">
          <Button size="sm" variant="brand" className="flex-1" onClick={() => copy.copy(buildPrompt(m, sourceOf(m), lang))}>
            {copy.copied ? <Check /> : <AiToolIcon />} {copy.copied ? t.copied : t.copyPrompt}
          </Button>
          <a href={href("componenti", m.name)} aria-label={t.openAria(x.title)} className={buttonVariants({ variant: "outline", size: "sm" })}>
            {t.open} <ArrowUpRight />
          </a>
        </div>
        <span className="sr-only" aria-live="polite">
          {copy.copied ? t.copied : ""}
        </span>
      </div>
    </article>
  )
}

/** Rimpicciolisce l'anteprima (mai ingrandisce) finché non sta tutta nel riquadro. */
function FitPreview({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const b = box.current
    const i = inner.current
    if (!b || !i) return
    const fit = () => {
      const s = Math.min(1, b.clientWidth / i.scrollWidth, b.clientHeight / i.scrollHeight)
      setScale(Number.isFinite(s) && s > 0 ? Math.max(s, 0.45) : 1)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(b)
    ro.observe(i)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="flex size-full items-center justify-center">
      <div ref={inner} className="w-full max-w-md shrink-0 origin-center" style={{ transform: `scale(${scale})` }}>
        <div className="flex items-center justify-center">{children}</div>
      </div>
    </div>
  )
}

/* ───────────────── Blocchi AI ───────────────── */

const frameSrc = (name: string) => `${location.pathname}${location.search}#/blocchi/vista/${name}`

function BlocksSection({ t, blocks }: { t: Tx; blocks: Meta[] }) {
  const [first, ...rest] = blocks
  return (
    <section className="mt-24 border-t bg-muted/30 py-20 md:mt-32 md:py-28 dark:bg-white/[0.015]">
      <div className="mx-auto max-w-[1400px] px-4 md:px-6">
        <SectionTitle eyebrow={t.blocksEyebrow} title={t.blocksTitle} desc={t.blocksDesc} />
        <div className="mt-12 flex flex-col gap-8">
          <BlockCard t={t} m={first} large />
          {rest.length > 0 && (
            <div className={cn("grid gap-8", rest.length > 1 && "md:grid-cols-2", rest.length > 2 && "xl:grid-cols-3")}>
              {rest.map((m) => (
                <BlockCard key={m.name} t={t} m={m} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function BlockCard({ t, m, large }: { t: Tx; m: Meta; large?: boolean }) {
  const { meta, lang } = useI18n()
  const x = meta(m)
  const copy = useCopy()
  const VW = 1440
  const VH = 900
  const [ref, seen] = useInView<HTMLDivElement>(true, "300px")
  const [scale, setScale] = useState(0.5)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setScale(el.clientWidth / VW || 0.5)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return (
    <article className={cn(CARD, "group/block flex flex-col overflow-hidden")}>
      <a href={href("blocchi", "vista", m.name)} target="_blank" rel="noreferrer" aria-label={`${x.title} — ${t.fullScreen}`} className="relative block outline-none focus-visible:ring-4 focus-visible:ring-brand/25">
        <div ref={ref} className="relative w-full overflow-hidden border-b bg-background" style={{ aspectRatio: `${VW} / ${VH}` }}>
          {seen && (
            <iframe
              title={x.title}
              src={frameSrc(m.name)}
              loading="lazy"
              tabIndex={-1}
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-background"
              style={{ width: VW, height: VH, transform: `scale(${scale})` }}
            />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-200 group-hover/block:opacity-100" />
        </div>
      </a>
      <div className={cn("flex flex-col gap-3 p-5", large && "md:flex-row md:items-center md:gap-6")}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <a href={href("blocchi", "vista", m.name)} className="self-start font-display text-lg font-medium tracking-[-0.02em] underline-offset-4 hover:underline">
            {x.title}
          </a>
          <p className={cn("text-sm text-muted-foreground", !large && "line-clamp-2")}>{x.description}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="brand" onClick={() => copy.copy(buildPrompt(m, sourceOf(m), lang))}>
            {copy.copied ? <Check /> : <AiToolIcon />} {copy.copied ? t.copied : t.copyPrompt}
          </Button>
          <a href={href("blocchi", "vista", m.name)} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Maximize2 /> {t.fullScreen}
          </a>
        </div>
      </div>
    </article>
  )
}

/* ───────────────── Perché Prompto + chiusura ───────────────── */

function Why({ t }: { t: Tx }) {
  const icons = [Zap, Accessibility, Languages, Sparkles]
  const hasApp = !!BlockOf("app-chat-ai")
  return (
    <section className="mx-auto max-w-[1400px] px-4 py-20 md:px-6 md:py-28">
      <SectionTitle eyebrow={t.whyEyebrow} title={t.whyTitle} center />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {t.why.map((w, i) => {
          const Icon = icons[i]
          return (
            <div key={w.title} className={cn(CARD, "flex flex-col gap-3 p-6")}>
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset">
                <Icon className="size-[18px]" />
              </span>
              <h3 className="font-display text-base font-medium tracking-[-0.015em]">{w.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{renderTicks(w.desc)}</p>
            </div>
          )
        })}
      </div>

      <div className="prompto-night relative mt-20 overflow-hidden rounded-3xl px-6 py-16 text-center text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_40px_80px_-40px_rgb(60_30_160/0.6)] md:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15 ring-inset">
            <Mark className="h-5 w-[21px] text-white" />
          </span>
          <h2 className="text-silver font-display text-3xl leading-[1.08] font-medium tracking-[-0.03em] text-balance md:text-5xl">{t.ctaTitle}</h2>
          <p className="text-base text-balance text-white/70 md:text-lg">{t.ctaSub}</p>
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
            <Button variant="brand" size="lg" className="rounded-full px-6" onClick={() => scrollToId("ai-components")}>
              {t.ctaBrowse} <ArrowRight />
            </Button>
            {hasApp && (
              <a
                href={href("blocchi", "vista", "app-chat-ai")}
                className={buttonVariants({ variant: "ghost", size: "lg", className: "rounded-full px-6 text-white hover:bg-white/10 hover:text-white" })}
              >
                <MessagesSquare /> {t.ctaApp}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/** `codice` → <code> */
function renderTicks(s: string) {
  return s.split(/(`[^`]+`)/).map((part, i) =>
    part.startsWith("`") ? (
      <code key={i} className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    )
  )
}
