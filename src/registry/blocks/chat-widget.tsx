import * as React from "react"
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Headset,
  Leaf,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Package,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatMessage, ChatMessageContent, ChatTypingIndicator, Markdown } from "@/components/ui/chat-message"
import { PromptInput, PromptInputAttachButton, PromptInputSubmit, PromptInputTextarea, PromptInputToolbar, PromptInputTools } from "@/components/ui/prompt-input"
import { Rating } from "@/components/ui/rating"
import { useStreamingText } from "@/components/ui/streaming-text"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"

/* ───────────────── Dati simulati ───────────────── */

type Author = "bot" | "agent" | "user" | "system"
type CardKind = "order" | "product" | "hours"
type Msg = {
  id: string
  author: Author
  text: string
  time: string
  /** Testo rivelato in streaming (solo bot) */
  animate?: boolean
  done?: boolean
  chips?: string[]
  card?: CardKind
}
type Mode = "bot" | "queue" | "agent"
type View = "chat" | "rating" | "thanks"

const OPERATOR_CHIP = "Parla con un operatore"
const WELCOME_CHIPS = ["Dov'è il mio ordine?", "Consigliami una miscela", "Resi e rimborsi", "Orari del negozio", OPERATOR_CHIP]

let seq = 0
const uid = () => `w${++seq}-${Math.random().toString(36).slice(2, 7)}`
const nowTime = () => new Date().toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })

function welcome(): Msg {
  return {
    id: uid(),
    author: "bot",
    time: nowTime(),
    text: "Ciao, sono **Aurora**, l'assistente di Caffè Ventura. Posso seguire un ordine, consigliarti una miscela o metterti in contatto con il nostro team. Come posso aiutarti?",
    done: true,
    chips: WELCOME_CHIPS,
  }
}

type Reply = { text: string; chips?: string[]; card?: CardKind; handoff?: boolean }

function botReply(input: string): Reply {
  const p = input.toLowerCase()
  if (/operator|umano|persona|parlare con|assistenza/.test(p)) return { text: "", handoff: true }
  if (/cambia.*indirizz|modific.*indirizz/.test(p))
    return {
      text: "L'ordine è già affidato al corriere, quindi l'indirizzo può modificarlo solo una persona del nostro team contattando BRT. Vuoi che ti metta in contatto?",
      chips: [OPERATOR_CHIP, "No, va bene così"],
    }
  if (/danneggiat|rott|aperto|ammaccat/.test(p))
    return {
      text: "Mi dispiace molto! Per i prodotti danneggiati **non serve restituire nulla**: ti rispediamo la confezione gratis. Mi serve solo una foto del pacco, puoi allegarla con la graffetta qui sotto, oppure ti passo a un operatore.",
      chips: [OPERATOR_CHIP],
    }
  if (/^no\b|va bene così/.test(p)) return { text: "Perfetto. Se ti serve altro scrivimi pure, sono qui.", chips: ["Consigliami una miscela", "Orari del negozio"] }
  if (/ordin|spedi|traccia|consegn|pacco|corriere/.test(p))
    return {
      text: "Ho trovato il tuo ultimo ordine **#VT-20418**: è partito ieri dal nostro laboratorio di Torino ed è **in consegna oggi** entro le 18:00.",
      card: "order",
      chips: ["Cambia indirizzo di consegna", "Resi e rimborsi", OPERATOR_CHIP],
    }
  if (/reso|rimbors|restitu|cambio|rotto|danneggiat/.test(p))
    return {
      text: "Puoi restituire i prodotti **entro 30 giorni** dalla consegna, purché le confezioni di caffè siano sigillate.\n\n1. Apri *I miei ordini* e scegli **Richiedi reso**\n2. Stampa l'etichetta prepagata\n3. Consegna il pacco in un punto di ritiro\n\nIl rimborso arriva sullo stesso metodo di pagamento in **3–5 giorni lavorativi**.",
      chips: ["Il prodotto è arrivato danneggiato", OPERATOR_CHIP],
    }
  if (/miscel|consigl|caff|gusto|moka|espresso|aroma|arabica/.test(p))
    return {
      text: "Se ti piace un caffè **morbido e cioccolatoso**, ti consiglio la nostra miscela più amata: 80% arabica brasiliana e 20% robusta indiana, perfetta in moka e in espresso.",
      card: "product",
      chips: ["Avete caffè decaffeinato?", "Dov'è il mio ordine?"],
    }
  if (/decaf|deca|senza caffeina/.test(p))
    return {
      text: "Sì: il **Deca Valdocco** è decaffeinato ad acqua, senza solventi, e conserva le note di nocciola. Lo trovi in grani e macinato per moka a **11,50 €**.",
      chips: ["Consigliami una miscela", OPERATOR_CHIP],
    }
  if (/orari|negozio|apert|indirizz|dove siete|bottega/.test(p))
    return {
      text: "La nostra bottega è in **via Po 21, Torino**. Puoi anche ritirare gli ordini online in negozio, senza costi di spedizione.",
      card: "hours",
      chips: ["Dov'è il mio ordine?", "Consigliami una miscela"],
    }
  if (/grazie|perfetto|ok|ottimo|a posto/.test(p))
    return { text: "Figurati! Se hai bisogno di altro sono qui. Puoi chiudere la chat quando vuoi con la **X** in alto.", chips: ["Consigliami una miscela"] }
  return {
    text: "Non sono sicura di aver capito bene. Posso aiutarti con **ordini, spedizioni, resi e consigli sulle miscele**, oppure passarti a una persona del nostro team.",
    chips: ["Dov'è il mio ordine?", "Consigliami una miscela", OPERATOR_CHIP],
  }
}

const agentReplies = [
  "Grazie, ho preso in carico la richiesta. Verifico subito con il magazzino, mi serve un attimo.",
  "Fatto: ho aggiornato la consegna e ti ho mandato un'email di conferma con il nuovo link di tracciamento.",
  "C'è altro che posso fare per te? Se è tutto a posto puoi chiudere la chat e lasciarci una valutazione.",
]

/* ───────────────── Hook ───────────────── */

function useTimers() {
  const ids = React.useRef<number[]>([])
  React.useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), [])
  return React.useCallback((fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms))
  }, [])
}

/* ───────────────── Sito di sfondo ───────────────── */

const products = [
  { name: "Superga", note: "Cioccolato, nocciola", origin: "80% arabica · Brasile, India", price: "12,90 €", tone: "from-amber-900 to-amber-700" },
  { name: "Valdocco", note: "Caramello, agrumi", origin: "100% arabica · Etiopia", price: "14,50 €", tone: "from-stone-800 to-orange-800" },
  { name: "Mole Nera", note: "Cacao amaro, spezie", origin: "70% arabica · Colombia, Uganda", price: "11,90 €", tone: "from-neutral-900 to-stone-700" },
]

function Bag({ tone, label }: { tone: string; label: string }) {
  return (
    <div className="relative mx-auto flex h-40 w-28 flex-col items-center justify-end">
      <div className={cn("relative h-36 w-28 rounded-t-[14px] rounded-b-md bg-gradient-to-b shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_18px_30px_-14px_rgb(0_0_0/0.45)]", tone)}>
        <div className="absolute inset-x-0 top-2 mx-auto h-1 w-20 rounded-full bg-white/15" />
        <div className="absolute inset-x-3 top-11 rounded-md bg-[oklch(0.97_0.02_80)] px-2 py-2 text-center text-stone-900 shadow-sm">
          <p className="font-display text-[11px] font-semibold tracking-[-0.01em]">{label}</p>
          <p className="text-[8px] tracking-[0.2em] uppercase opacity-70">Ventura</p>
        </div>
      </div>
    </div>
  )
}

function Site({ cart }: { cart: number }) {
  const [menu, setMenu] = React.useState(false)
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:px-8">
          <a href="#" className="flex items-center gap-2" aria-label="Caffè Ventura, home">
            <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background">
              <Coffee className="size-4" />
            </span>
            <span className="font-display text-lg font-semibold tracking-[-0.03em]">Caffè Ventura</span>
          </a>
          <nav aria-label="Principale" className="hidden items-center gap-6 text-sm text-foreground/75 md:flex">
            {["Miscele", "Macchine", "Abbonamento", "La bottega"].map((l) => (
              <a key={l} href="#" className="transition-colors hover:text-foreground">
                {l}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="icon" aria-label={`Carrello, ${cart} articoli`} className="relative">
              <ShoppingBag />
              {cart > 0 && (
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-brand text-[10px] font-semibold text-brand-foreground tabular-nums motion-safe:animate-[prompto-cw-pop_300ms_ease-out]" key={cart}>
                  {cart}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {menu && (
          <nav aria-label="Principale" className="grid gap-1 border-t px-5 py-3 md:hidden">
            {["Miscele", "Macchine", "Abbonamento", "La bottega"].map((l) => (
              <a key={l} href="#" className="rounded-lg px-3 py-2 text-sm hover:bg-accent">
                {l}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-[radial-gradient(closest-side,oklch(0.75_0.12_60/0.22),transparent)] dark:bg-[radial-gradient(closest-side,oklch(0.6_0.12_60/0.18),transparent)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-[1.1fr_1fr] md:px-8 md:py-24">
            <div>
              <Badge variant="secondary" className="mb-5">
                <Leaf className="size-3" /> Tostato ogni martedì a Torino
              </Badge>
              <h1 className="font-display text-4xl font-semibold tracking-[-0.035em] text-balance md:text-6xl">Il caffè di bottega, a casa tua in 48 ore.</h1>
              <p className="mt-5 max-w-lg text-lg text-foreground/70">Dal 1958 scegliamo i chicchi, li tostiamo a legna in piccoli lotti e li spediamo il giorno dopo. Nessun magazzino, solo caffè fresco.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg">
                  Scopri le miscele <ArrowRight />
                </Button>
                <Button size="lg" variant="outline">
                  Abbonati e risparmia il 15%
                </Button>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 text-sm">
                {[
                  ["4,9/5", "12.400 recensioni"],
                  ["48 h", "consegna in Italia"],
                  ["30 gg", "reso gratuito"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <dt className="sr-only">{l}</dt>
                    <dd className="font-display text-2xl font-semibold tracking-[-0.03em]">{v}</dd>
                    <dd className="text-muted-foreground">{l}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="relative hidden h-80 items-end justify-center gap-4 md:flex">
              <div className="translate-y-6 -rotate-6">
                <Bag tone={products[1].tone} label={products[1].name} />
              </div>
              <div className="scale-125">
                <Bag tone={products[0].tone} label={products[0].name} />
              </div>
              <div className="translate-y-6 rotate-6">
                <Bag tone={products[2].tone} label={products[2].name} />
              </div>
            </div>
          </div>
        </section>

        <section className="border-t bg-muted/30">
          <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] md:text-3xl">Le miscele della casa</h2>
              <a href="#" className="hidden text-sm font-medium text-foreground/70 hover:text-foreground sm:inline">
                Vedi tutte →
              </a>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <article key={p.name} className="rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
                  <div className="rounded-xl bg-muted/60 py-6">
                    <Bag tone={p.tone} label={p.name} />
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display font-semibold tracking-[-0.02em]">{p.name}</h3>
                      <p className="text-sm text-muted-foreground">{p.note}</p>
                    </div>
                    <span className="font-display font-semibold tabular-nums">{p.price}</span>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">{p.origin} · 250 g</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 pb-28 text-sm text-muted-foreground sm:flex-row sm:justify-between md:px-8">
          <span>© 2026 Caffè Ventura S.r.l. · P. IVA 01234560019</span>
          <span>Via Po 21, 10124 Torino</span>
        </div>
      </footer>
    </div>
  )
}

/* ───────────────── Card nei messaggi ───────────────── */

const cardCls =
  "mt-2 rounded-xl bg-card p-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"

function OrderCard() {
  const steps = ["Confermato", "Preparato", "Spedito", "In consegna"]
  return (
    <div className={cardCls}>
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-brand/10 text-brand">
          <Package className="size-4" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-sm font-semibold">Ordine #VT-20418</p>
          <p className="text-xs text-muted-foreground">2 articoli · 27,80 €</p>
        </div>
        <Badge variant="success" dot>
          In consegna
        </Badge>
      </div>
      <ol className="mt-3 grid grid-cols-4 gap-1" aria-label="Avanzamento spedizione">
        {steps.map((s, i) => (
          <li key={s} className="grid gap-1.5">
            <span className={cn("h-1 rounded-full", i < 3 ? "bg-brand" : "bg-brand/40 motion-safe:animate-pulse")} />
            <span className={cn("text-[10px] leading-tight", i === 3 ? "font-semibold text-foreground" : "text-muted-foreground")}>{s}</span>
          </li>
        ))}
      </ol>
      <a href="#" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:underline">
        <Truck className="size-3.5" /> Traccia con BRT
      </a>
    </div>
  )
}

function ProductCard({ onAdd }: { onAdd: () => void }) {
  const [added, setAdded] = React.useState(false)
  return (
    <div className={cn(cardCls, "flex items-center gap-3")}>
      <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-amber-900 to-amber-700 shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
        <span className="rounded-sm bg-[oklch(0.97_0.02_80)] px-1 text-[7px] font-semibold text-stone-900">SUPERGA</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Miscela Superga</p>
        <p className="text-xs text-muted-foreground">250 g · grani o macinato</p>
        <p className="mt-0.5 font-display text-sm font-semibold tabular-nums">12,90 €</p>
      </div>
      <Button
        size="sm"
        variant={added ? "secondary" : "default"}
        aria-live="polite"
        disabled={added}
        onClick={() => {
          setAdded(true)
          onAdd()
        }}
      >
        {added ? (
          <>
            <Check /> Aggiunto
          </>
        ) : (
          "Aggiungi"
        )}
      </Button>
    </div>
  )
}

function HoursCard() {
  const today = new Date().getDay()
  const rows: [string, string, number[]][] = [
    ["Lun – Ven", "8:00 – 19:30", [1, 2, 3, 4, 5]],
    ["Sabato", "9:00 – 19:30", [6]],
    ["Domenica", "Chiuso", [0]],
  ]
  return (
    <div className={cardCls}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <MapPin className="size-3.5" /> Via Po 21, Torino
      </p>
      <dl className="mt-2 grid gap-1 text-sm">
        {rows.map(([d, h, days]) => (
          <div key={d} className={cn("flex justify-between rounded-md px-2 py-1", days.includes(today) && "bg-brand/10 font-medium text-foreground")}>
            <dt>{d}</dt>
            <dd className="tabular-nums">{h}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/* ───────────────── Messaggi ───────────────── */

function BotAvatar({ agent }: { agent?: boolean }) {
  return agent ? <span className="font-display text-[11px]">MB</span> : <PromptoMark />
}

function BotBubble({ msg, onDone, onAddToCart }: { msg: Msg; onDone: (id: string) => void; onAddToCart: () => void }) {
  const stream = useStreamingText(msg.text, { animate: !!msg.animate && !msg.done, speed: 110, onComplete: () => onDone(msg.id) })
  return (
    <div className="flex max-w-[88%] flex-col">
      <div className="rounded-2xl rounded-tl-md bg-muted/70 px-3.5 py-2.5 text-sm leading-6 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
        <Markdown content={stream.text} className="space-y-2 text-sm leading-6 [&_ol]:pl-4 [&_ul]:pl-4" />
      </div>
      {stream.done && msg.card === "order" && <OrderCard />}
      {stream.done && msg.card === "product" && <ProductCard onAdd={onAddToCart} />}
      {stream.done && msg.card === "hours" && <HoursCard />}
    </div>
  )
}

function SystemLine({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-1 text-[11px] text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      <span className="text-center">{children}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

/* ───────────────── Widget ───────────────── */

export default function ChatWidget() {
  const [open, setOpen] = React.useState(false)
  const [view, setView] = React.useState<View>("chat")
  const [confirmEnd, setConfirmEnd] = React.useState(false)
  const [messages, setMessages] = React.useState<Msg[]>(() => [welcome()])
  const [typing, setTyping] = React.useState<null | "bot" | "agent">(null)
  const [mode, setMode] = React.useState<Mode>("bot")
  const [queuePos, setQueuePos] = React.useState(0)
  const [unread, setUnread] = React.useState(0)
  const [teaser, setTeaser] = React.useState(false)
  const [cart, setCart] = React.useState(1)
  const [value, setValue] = React.useState("")
  const [rating, setRating] = React.useState(0)
  const [tags, setTags] = React.useState<string[]>([])
  const [comment, setComment] = React.useState("")
  const [transcript, setTranscript] = React.useState(false)
  const agentIdx = React.useRef(0)
  const openRef = React.useRef(open)
  openRef.current = open
  const later = useTimers()

  const panelRef = React.useRef<HTMLDivElement>(null)
  const bubbleRef = React.useRef<HTMLButtonElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const stick = React.useRef(true)

  /* Messaggio proattivo dopo qualche secondo */
  React.useEffect(() => {
    const t = window.setTimeout(() => {
      if (openRef.current) return
      setTeaser(true)
      setUnread((u) => u + 1)
    }, 2600)
    return () => window.clearTimeout(t)
  }, [])

  const push = React.useCallback((m: Omit<Msg, "id" | "time">) => {
    setMessages((list) => [...list, { ...m, id: uid(), time: nowTime() }])
    if (!openRef.current && m.author !== "user") setUnread((u) => u + 1)
  }, [])

  const markDone = React.useCallback((id: string) => {
    setMessages((list) => list.map((m) => (m.id === id && !m.done ? { ...m, done: true } : m)))
  }, [])

  /* Scorrimento: segue i nuovi contenuti finché l'utente non risale */
  React.useEffect(() => {
    const list = listRef.current
    const scroller = scrollRef.current
    if (!list || !scroller) return
    const ro = new ResizeObserver(() => {
      if (stick.current) scroller.scrollTop = scroller.scrollHeight
    })
    ro.observe(list)
    return () => ro.disconnect()
  }, [view])

  const startHandoff = () => {
    setMode("queue")
    setQueuePos(2)
    push({ author: "system", text: "Ti sto mettendo in contatto con un operatore" })
    later(() => setQueuePos(1), 1800)
    later(() => {
      setMode("agent")
      push({ author: "system", text: "Martina Bassi si è unita alla conversazione" })
      setTyping("agent")
    }, 3600)
    later(() => {
      setTyping(null)
      push({ author: "agent", text: "Ciao, sono **Martina** del servizio clienti. Ho letto la conversazione con Aurora: dimmi pure come posso aiutarti.", done: true })
    }, 5400)
  }

  const send = (text: string) => {
    const t = text.trim()
    if (!t || view !== "chat") return
    stick.current = true
    setMessages((list) => [...list.map((m) => (m.chips ? { ...m, chips: undefined } : m)), { id: uid(), author: "user", text: t, time: nowTime() }])
    setValue("")

    if (mode === "agent") {
      later(() => setTyping("agent"), 700)
      later(() => {
        setTyping(null)
        push({ author: "agent", text: agentReplies[Math.min(agentIdx.current++, agentReplies.length - 1)], done: true })
      }, 2600)
      return
    }
    if (mode === "queue") {
      later(() => push({ author: "system", text: "Messaggio ricevuto: l'operatore lo leggerà appena entra" }), 400)
      return
    }
    const r = botReply(t)
    if (r.handoff) {
      setTyping("bot")
      later(() => {
        setTyping(null)
        push({ author: "bot", text: "Certo! Ti passo a una persona del nostro team. Il tempo di attesa stimato è **meno di un minuto**.", animate: true })
        later(startHandoff, 1400)
      }, 800)
      return
    }
    setTyping("bot")
    later(() => {
      setTyping(null)
      push({ author: "bot", text: r.text, animate: true, chips: r.chips, card: r.card })
    }, 900 + Math.min(900, t.length * 12))
  }

  const openPanel = () => {
    setOpen(true)
    setTeaser(false)
    setUnread(0)
    window.setTimeout(() => panelRef.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus({ preventScroll: true }), 220)
  }
  const minimize = () => {
    setOpen(false)
    setConfirmEnd(false)
    bubbleRef.current?.focus()
  }
  const hasUserMsgs = messages.some((m) => m.author === "user")
  const requestClose = () => {
    if (view !== "chat" || !hasUserMsgs) {
      if (view === "thanks") reset()
      minimize()
      return
    }
    setConfirmEnd(true)
  }
  const endChat = () => {
    setConfirmEnd(false)
    setTyping(null)
    setView("rating")
  }
  const reset = () => {
    agentIdx.current = 0
    setMessages([welcome()])
    setMode("bot")
    setTyping(null)
    setView("chat")
    setRating(0)
    setTags([])
    setComment("")
    setTranscript(false)
  }

  const lastBot = [...messages].reverse().find((m) => m.author !== "user")
  const chipsFor = lastBot?.chips && lastBot.done && messages[messages.length - 1] === lastBot && !typing ? lastBot.chips : null

  const agentHeader = mode === "agent"
  const status =
    mode === "queue" ? `In attesa di un operatore · posizione ${queuePos}` : mode === "agent" ? "Servizio clienti · persona reale" : "Online · risponde subito"

  return (
    <div className="relative">
      <Site cart={cart} />

      {/* Anteprima proattiva accanto alla bolla */}
      {teaser && !open && (
        <div className="fixed right-5 bottom-24 z-40 w-[min(300px,calc(100vw-2.5rem))] motion-safe:animate-[prompto-cw-teaser_320ms_cubic-bezier(0.2,0.9,0.3,1.2)]">
          <div className="relative rounded-2xl rounded-br-md bg-card p-3.5 pr-9 shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_20px_40px_-16px_rgb(0_0_0/0.25)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
            <button type="button" onClick={openPanel} className="block w-full cursor-pointer text-left outline-none focus-visible:ring-4 focus-visible:ring-brand/20 rounded-lg">
              <span className="flex items-center gap-2 text-xs font-semibold">
                <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-background">
                  <PromptoMark className="size-3" />
                </span>
                Aurora · Caffè Ventura
              </span>
              <span className="mt-1.5 block text-sm leading-snug text-foreground/85">Ciao! Cerchi la miscela giusta o vuoi sapere dov'è il tuo ordine?</span>
            </button>
            <button
              type="button"
              aria-label="Nascondi anteprima"
              onClick={() => setTeaser(false)}
              className="absolute top-2 right-2 flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Pannello */}
      <div
        ref={panelRef}
        id="cw-panel"
        role="dialog"
        aria-label="Chat con l'assistenza di Caffè Ventura"
        aria-hidden={!open}
        inert={!open}
        data-state={open ? "open" : "closed"}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation()
            if (confirmEnd) setConfirmEnd(false)
            else minimize()
          }
        }}
        className={cn(
          "fixed inset-0 z-50 flex flex-col overflow-hidden bg-background",
          "sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[min(680px,calc(100svh-8rem))] sm:w-[392px] sm:rounded-2xl sm:bg-card",
          "sm:shadow-[0_0_0_1px_var(--border),0_2px_6px_rgb(0_0_0/0.05),0_32px_64px_-24px_rgb(0_0_0/0.35)] sm:dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_32px_64px_-24px_rgb(0_0_0/0.6)]",
          "origin-bottom-right transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
          "data-[state=closed]:invisible data-[state=closed]:translate-y-3 data-[state=closed]:scale-95 data-[state=closed]:opacity-0"
        )}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b px-4 py-3">
          <div className="relative">
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full [&_svg]:size-4",
                agentHeader
                  ? "bg-gradient-to-br from-brand/25 to-brand/5 font-semibold text-brand"
                  : "bg-foreground text-background bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18)]"
              )}
            >
              {agentHeader ? <span className="font-display text-sm">MB</span> : mode === "queue" ? <Headset /> : <PromptoMark />}
            </span>
            <span
              aria-hidden
              className={cn("absolute right-0 bottom-0 size-3 rounded-full ring-2 ring-background sm:ring-card", mode === "queue" ? "bg-warning" : "bg-success")}
            />
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="flex items-center gap-1.5 truncate font-display text-[15px] font-semibold tracking-[-0.02em]">
              {agentHeader ? "Martina Bassi" : "Aurora"}
              {!agentHeader && (
                <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                  AI
                </Badge>
              )}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground" aria-live="polite">
              {status}
            </p>
          </div>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Riduci a icona" onClick={minimize}>
            <Minus />
          </Button>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={view === "chat" ? "Termina la conversazione" : "Chiudi"} onClick={requestClose}>
            <X />
          </Button>
        </div>

        {view === "chat" && (
          <>
            <div
              ref={scrollRef}
              onScroll={(e) => {
                const el = e.currentTarget
                stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
              }}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
            >
              <div ref={listRef} role="log" aria-live="polite" aria-label="Messaggi" className="flex flex-col gap-4 px-4 pt-4 pb-3">
                <p className="text-center text-[11px] text-muted-foreground">Oggi · le risposte di Aurora sono generate da un'AI</p>
                {messages.map((m) =>
                  m.author === "system" ? (
                    <SystemLine key={m.id}>{m.text}</SystemLine>
                  ) : m.author === "user" ? (
                    <ChatMessage key={m.id} from="user" className="motion-safe:animate-[prompto-cw-in_220ms_ease-out]">
                      <ChatMessageContent className="max-w-[85%] rounded-2xl rounded-tr-md bg-foreground px-3.5 py-2 text-sm leading-6 text-background shadow-none sm:max-w-[85%] dark:bg-foreground dark:shadow-none">
                        {m.text}
                      </ChatMessageContent>
                      <time className="pr-1 text-[10px] text-muted-foreground tabular-nums">{m.time}</time>
                    </ChatMessage>
                  ) : (
                    <ChatMessage key={m.id} from="assistant" avatar={<BotAvatar agent={m.author === "agent"} />} className="motion-safe:animate-[prompto-cw-in_220ms_ease-out]">
                      <BotBubble msg={m} onDone={markDone} onAddToCart={() => setCart((c) => c + 1)} />
                      <time className="pl-1 text-[10px] text-muted-foreground tabular-nums">
                        {m.author === "agent" ? "Martina" : "Aurora"} · {m.time}
                      </time>
                    </ChatMessage>
                  )
                )}
                {typing && (
                  <ChatMessage from="assistant" avatar={<BotAvatar agent={typing === "agent"} />}>
                    <div className="w-fit rounded-2xl rounded-tl-md bg-muted/70 px-3.5 py-1.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
                      <ChatTypingIndicator label={typing === "agent" ? "Martina sta scrivendo" : "Aurora sta scrivendo"} />
                    </div>
                  </ChatMessage>
                )}
                {mode === "queue" && (
                  <div role="status" className="rounded-xl bg-muted/50 p-3 shadow-[inset_0_0_0_1px_var(--border)]">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <Clock className="size-3.5 text-muted-foreground" /> Sei in coda · posizione {queuePos}
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: queuePos === 2 ? "35%" : "75%" }} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {chipsFor && (
              <div className="shrink-0 px-3 pb-2 motion-safe:animate-[prompto-cw-in_240ms_ease-out]">
                <Suggestions aria-label="Risposte rapide" showArrows={false} className="[&_[data-slot=suggestion]]:h-8 [&_[data-slot=suggestion]]:px-3 [&_[data-slot=suggestion]]:text-[13px]">
                  {chipsFor.map((c) => (
                    <Suggestion key={c} suggestion={c} onSelect={send} icon={c === OPERATOR_CHIP ? <Headset /> : undefined}>
                      {c}
                    </Suggestion>
                  ))}
                </Suggestions>
              </div>
            )}

            <div className="shrink-0 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <PromptInput value={value} onValueChange={setValue} onSubmit={({ text }) => send(text)} className="rounded-xl bg-background">
                <PromptInputTextarea placeholder={mode === "agent" ? "Scrivi a Martina…" : "Scrivi un messaggio…"} maxHeight={120} className="px-3 pt-2.5 pb-1 text-sm" />
                <PromptInputToolbar>
                  <PromptInputTools>
                    <PromptInputAttachButton accept="image/*,.pdf" />
                  </PromptInputTools>
                  <PromptInputSubmit />
                </PromptInputToolbar>
              </PromptInput>
              <p className="mt-2 text-center text-[10px] text-muted-foreground">
                Con tecnologia Prompto · <a href="#" className="underline-offset-2 hover:underline">Privacy</a>
              </p>
            </div>

            {/* Conferma chiusura */}
            {confirmEnd && (
              <div className="absolute inset-0 z-10 flex items-end bg-background/60 p-3 backdrop-blur-[2px] motion-safe:animate-[prompto-cw-fade_160ms_ease-out] sm:rounded-2xl">
                <div
                  role="alertdialog"
                  aria-labelledby="cw-end-title"
                  aria-describedby="cw-end-desc"
                  className="w-full rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_20px_40px_-16px_rgb(0_0_0/0.3)] motion-safe:animate-[prompto-cw-in_220ms_ease-out]"
                >
                  <p id="cw-end-title" className="font-display font-semibold tracking-[-0.02em]">
                    Terminare la conversazione?
                  </p>
                  <p id="cw-end-desc" className="mt-1 text-sm text-muted-foreground">
                    Potrai lasciarci una valutazione. Per riprendere più tardi usa invece “Riduci a icona”.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => setConfirmEnd(false)} autoFocus>
                      Continua
                    </Button>
                    <Button variant="destructive" onClick={endChat}>
                      Termina chat
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {view === "rating" && (
          <form
            className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5 motion-safe:animate-[prompto-cw-in_240ms_ease-out]"
            onSubmit={(e) => {
              e.preventDefault()
              if (rating) setView("thanks")
            }}
          >
            <div className="flex flex-1 flex-col items-center text-center">
              <span className="mt-4 flex size-12 items-center justify-center rounded-full bg-brand/10 text-brand">
                <MessageCircle className="size-5" />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em]">Com'è andata?</h2>
              <p className="mt-1 text-sm text-muted-foreground">La tua valutazione ci aiuta a migliorare l'assistenza.</p>
              <Rating
                className="mt-5"
                size="lg"
                value={rating}
                onValueChange={setRating}
                aria-label="Valuta la conversazione"
                labels={["Pessima", "Scarsa", "Nella media", "Buona", "Ottima"]}
              />
              <p className="mt-2 h-5 text-sm font-medium text-brand" aria-live="polite">
                {rating ? ["Pessima", "Scarsa", "Nella media", "Buona", "Ottima"][rating - 1] : ""}
              </p>
              <fieldset className="mt-4 w-full">
                <legend className="mb-2 text-xs font-medium text-muted-foreground">{rating && rating <= 3 ? "Cosa possiamo migliorare?" : "Cosa ti è piaciuto?"}</legend>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {(rating && rating <= 3 ? ["Troppa attesa", "Risposta poco chiara", "Problema non risolto", "Poco cortese"] : ["Veloce", "Cortese", "Problema risolto", "Risposte chiare"]).map((t) => {
                    const on = tags.includes(t)
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
                        className={cn(
                          "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-[13px] font-medium outline-none transition-colors focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:active:scale-[0.97]",
                          on ? "bg-brand/10 text-brand ring-1 ring-brand/30 ring-inset" : "bg-muted/60 text-foreground/80 ring-1 ring-border ring-inset hover:bg-muted"
                        )}
                      >
                        {on && <Check className="size-3.5" />}
                        {t}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <label className="mt-4 grid w-full gap-1.5 text-left">
                <span className="text-xs font-medium text-muted-foreground">Commento (facoltativo)</span>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="Raccontaci qualcosa in più…"
                  className="w-full resize-none rounded-[10px] border border-transparent bg-muted/50 px-3 py-2 text-sm shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] placeholder:text-muted-foreground hover:bg-muted/70 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
                />
              </label>
            </div>
            <div className="mt-5 grid gap-2">
              <Button type="submit" variant="brand" disabled={!rating}>
                Invia valutazione
              </Button>
              <Button type="button" variant="ghost" onClick={() => setView("thanks")}>
                Salta
              </Button>
            </div>
          </form>
        )}

        {view === "thanks" && (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center motion-safe:animate-[prompto-cw-in_240ms_ease-out]" role="status">
            <span className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
              <Check className="size-6" strokeWidth={2.5} />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em]">{rating ? "Grazie per il feedback!" : "Conversazione terminata"}</h2>
            <p className="mt-1 max-w-[260px] text-sm text-muted-foreground">
              {rating >= 4 ? "Siamo felici di esserti stati utili. A presto in bottega!" : rating ? "Ci dispiace: un responsabile leggerà la tua segnalazione entro oggi." : "Grazie per averci scritto."}
            </p>
            <div className="mt-6 grid w-full max-w-[280px] gap-2">
              <Button variant="outline" disabled={transcript} onClick={() => setTranscript(true)}>
                {transcript ? <Check /> : <Mail />}
                {transcript ? "Trascrizione inviata" : "Inviami la trascrizione"}
              </Button>
              <Button onClick={reset}>Nuova conversazione</Button>
            </div>
          </div>
        )}
      </div>

      {/* Bolla */}
      <button
        ref={bubbleRef}
        type="button"
        aria-expanded={open}
        aria-controls="cw-panel"
        aria-label={open ? "Riduci la chat" : unread ? `Apri la chat, ${unread} ${unread === 1 ? "messaggio non letto" : "messaggi non letti"}` : "Apri la chat con l'assistenza"}
        onClick={() => (open ? minimize() : openPanel())}
        className={cn(
          "fixed right-5 bottom-5 z-50 flex size-14 cursor-pointer items-center justify-center rounded-full outline-none",
          "bg-foreground text-background bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_4px_rgb(0_0_0/0.15),0_12px_28px_-8px_rgb(0_0_0/0.4),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
          "transition-transform duration-200 ease-out hover:scale-105 focus-visible:ring-4 focus-visible:ring-brand/40 motion-safe:active:scale-95 motion-reduce:transition-none",
          open && "max-sm:hidden"
        )}
      >
        <MessageCircle className={cn("absolute size-6 transition-all duration-200 motion-reduce:transition-none", open ? "scale-50 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100")} />
        <ChevronDown className={cn("absolute size-6 transition-all duration-200 motion-reduce:transition-none", open ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-90 opacity-0")} />
        {!open && unread > 0 && (
          <span
            key={unread}
            aria-hidden
            className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-semibold text-brand-foreground tabular-nums ring-2 ring-background motion-safe:animate-[prompto-cw-pop_320ms_cubic-bezier(0.2,0.9,0.3,1.4)]"
          >
            {unread}
          </span>
        )}
        {!open && unread > 0 && <span aria-hidden className="absolute inset-0 rounded-full ring-2 ring-brand/60 motion-safe:animate-[prompto-cw-ring_1.8s_ease-out_infinite]" />}
      </button>

      <style href="prompto-chat-widget" precedence="prompto">{`
@keyframes prompto-cw-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes prompto-cw-fade{from{opacity:0}to{opacity:1}}
@keyframes prompto-cw-pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes prompto-cw-teaser{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
@keyframes prompto-cw-ring{0%{transform:scale(1);opacity:.7}80%,100%{transform:scale(1.45);opacity:0}}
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
