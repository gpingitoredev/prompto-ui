import { useState } from "react"
import { Code2, Euro, FileSearch, Globe, LayoutTemplate, MousePointerClick, Sparkles, Zap } from "lucide-react"
import { ChatMessage, ChatMessageActions, ChatMessageContent } from "@/components/ui/chat-message"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
import { ModelSelector, type Model } from "@/components/ui/model-selector"
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"
import { Rating } from "@/components/ui/rating"
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning"
import { StatCard } from "@/components/ui/stat-card"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"
import { ToolCall } from "@/components/ui/tool-call"
import { cn } from "@/lib/utils"
import { useI18n } from "./i18n"
import { href } from "./router"
import { Mark } from "./shared"
import { componentLabels } from "./component-labels"

/* ─────────────────────────────────────────────────────────────
   Vetrina della hero: TUTTO quello che si vede qui è fatto con i
   componenti veri della libreria (src/components/ui), gli stessi
   che l'utente copia. Ogni pezzo ha un'etichetta che porta alla sua pagina.
───────────────────────────────────────────────────────────── */

const TXT = {
  en: {
    app: "Prompto Assistant",
    ask: "Build me a pricing section with three plans and a yearly toggle.",
    thought: "Picked Card, Badge and Toggle Group from the library, then checked contrast and keyboard focus for every plan.",
    answer: "Done! Here's your **pricing section**:\n\n- 3 plans built with `Card` and `Badge`\n- Monthly / yearly switch with `ToggleGroup`\n- Fully keyboard accessible, light and dark theme\n\nWant me to copy the AI prompt to rebuild it in **Vue**?",
    sugg: ["Make it in Vue 3", "Add a FAQ section", "Use my brand color"],
    placeholder: "Ask Prompto to build any interface…",
    web: "Web",
    revenue: "Components copied",
    vs: "vs last week",
    otp: "Verification code",
    otpSub: "Sent to ada@prompto.dev",
    rate: "How was it?",
    rateLabels: ["Bad", "Poor", "Okay", "Great", "Amazing"],
    tool: "Search UI",
    thoughtFor: "Thought for 3 seconds",
    caption: "Everything above is built with real Prompto UI components. Hover a label to open its docs.",
  },
  it: {
    app: "Assistente Prompto",
    ask: "Creami una sezione prezzi con tre piani e il cambio mensile/annuale.",
    thought: "Ho scelto Card, Badge e Toggle Group dalla libreria, poi ho controllato contrasto e focus da tastiera di ogni piano.",
    answer: "Fatto! Ecco la tua **sezione prezzi**:\n\n- 3 piani costruiti con `Card` e `Badge`\n- Cambio mensile / annuale con `ToggleGroup`\n- Accessibile da tastiera, tema chiaro e scuro\n\nVuoi che copi il prompt AI per rifarla in **Vue**?",
    sugg: ["Rifalla in Vue 3", "Aggiungi le FAQ", "Usa il mio colore"],
    placeholder: "Chiedi a Prompto di creare qualsiasi interfaccia…",
    web: "Web",
    revenue: "Componenti copiati",
    vs: "rispetto alla settimana scorsa",
    otp: "Codice di verifica",
    otpSub: "Inviato a ada@prompto.dev",
    rate: "Com'è andata?",
    rateLabels: ["Pessimo", "Scarso", "Nella media", "Ottimo", "Eccellente"],
    tool: "Cerca UI",
    thoughtFor: "Ha ragionato per 3 secondi",
    caption: "Tutto quello che vedi qui sopra è fatto con i componenti veri di Prompto UI. Passa sopra un'etichetta per aprirne la documentazione.",
  },
}

const MODELS: Model[] = [
  { id: "pro", name: "Prompto Pro", description: "Deep reasoning", badge: "capable", speed: 2, cost: 5, icon: <Sparkles /> },
  { id: "flash", name: "Prompto Flash", description: "Instant answers", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
]

/** Etichetta "‹NomeComponente /›" che porta alla documentazione + contorno al passaggio del mouse. */
function Tagged({ name, label, className, tagClassName, children }: { name: string; label: string; className?: string; tagClassName?: string; children: React.ReactNode }) {
  return (
    <div className={cn("group/tag relative", className)}>
      <a
        href={href("componenti", name)}
        className={cn(
          "absolute -top-3 left-4 z-20 rounded-full border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground shadow-xs transition-colors hover:border-brand/60 hover:text-brand group-hover/tag:border-brand/60 group-hover/tag:text-brand",
          tagClassName
        )}
      >
        &lt;{label} /&gt;
      </a>
      <div className="rounded-[18px] outline-2 outline-offset-4 outline-transparent transition-[outline-color] outline-dashed group-hover/tag:outline-brand/45">
        {children}
      </div>
    </div>
  )
}

/** Card laterali: leggermente inclinate, oscillano piano. */
function Side({ className, delay = 0, children }: { className?: string; delay?: number; children: React.ReactNode }) {
  return (
    <div className={cn("prompto-float absolute z-10 hidden w-[290px] xl:block", className)} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  )
}

export function HeroStage() {
  const { lang } = useI18n()
  const x = TXT[lang]
  const L = componentLabels(lang)
  const [model, setModel] = useState("pro")
  const [status, setStatus] = useState<PromptInputStatus>("idle")
  const [rating, setRating] = useState(5)

  return (
    <div className="relative mx-auto mt-16 w-full max-w-[1200px] px-4 pb-20 md:mt-20 md:pb-24">
      {/* alone viola dietro la finestra */}
      <div className="pointer-events-none absolute inset-x-[18%] top-0 -z-10 h-[420px] rounded-full bg-brand/25 blur-[100px] dark:bg-brand/30" />

      {/* ── lati: componenti veri che "escono" dalla finestra ── */}
      <Side className="top-10 left-4 -rotate-[5deg] 2xl:left-0" delay={0}>
        <Tagged name="stat-card" label="StatCard">
          <StatCard
            variant="brand"
            icon={<Euro />}
            label={x.revenue}
            value="12.480"
            delta={18.2}
            comparison={x.vs}
            labels={L.statCard}
            data={[12, 18, 15, 22, 20, 27, 25, 31, 29, 36, 34, 42]}
            className="shadow-[0_30px_80px_-30px] shadow-brand/50"
          />
        </Tagged>
      </Side>

      <Side className="top-[340px] left-10 rotate-[4deg] 2xl:left-6" delay={1.4}>
        <Tagged name="input-otp" label="InputOTP">
          <div className="rounded-2xl border bg-card p-5 shadow-[0_30px_80px_-30px] shadow-brand/40">
            <p className="font-medium">{x.otp}</p>
            <p className="mb-4 text-sm text-muted-foreground">{x.otpSub}</p>
            <InputOTP maxLength={6} defaultValue="482019" label={x.otp}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>
        </Tagged>
      </Side>

      <Side className="top-12 right-2 w-[330px] rotate-[4deg] 2xl:-right-2" delay={0.7}>
        <Tagged name="tool-call" label="ToolCall">
          <div className="rounded-2xl bg-card shadow-[0_30px_80px_-30px] shadow-brand/40">
            <ToolCall
              name="find_ui"
              title={x.tool}
              icon={<FileSearch />}
              status="completed"
              duration={420}
              labels={L.toolCall}
              input={{ query: "pricing", framework: "react" }}
              output={{ found: ["card", "badge", "toggle-group"] }}
            />
          </div>
        </Tagged>
      </Side>

      <Side className="top-[300px] right-10 -rotate-[4deg] 2xl:right-6" delay={2}>
        <Tagged name="rating" label="Rating">
          <div className="rounded-2xl border bg-card p-5 shadow-[0_30px_80px_-30px] shadow-brand/40">
            <p id="hero-rate" className="mb-3 font-medium">{x.rate}</p>
            <div className="flex items-center gap-3">
              <Rating aria-labelledby="hero-rate" size="lg" value={rating} onValueChange={setRating} labels={x.rateLabels} />
              <span className="text-sm text-muted-foreground">{rating > 0 ? x.rateLabels[Math.ceil(rating) - 1] : ""}</span>
            </div>
          </div>
        </Tagged>
      </Side>

      {/* ── finestra centrale: un'app AI fatta solo di componenti Prompto ── */}
      <div className="relative z-0 mx-auto max-w-[680px]">
        <div className="rounded-[26px] border bg-card/70 p-1.5 shadow-[0_50px_140px_-50px] shadow-brand/60 backdrop-blur-xl dark:bg-white/[0.04] dark:shadow-black">
          <div className="overflow-hidden rounded-[20px] border bg-background text-left">
            {/* barra */}
            <div className="flex h-12 items-center gap-3 border-b px-4">
              <div className="hidden gap-1.5 sm:flex">
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="size-2.5 rounded-full bg-foreground/15" />
                <span className="size-2.5 rounded-full bg-foreground/15" />
              </div>
              <span className="flex items-center gap-2 text-sm font-medium">
                <Mark className="h-3.5 w-[15px]" /> <span className="hidden sm:inline">{x.app}</span>
              </span>
              <div className="ml-auto">
                <Tagged name="model-selector" label="ModelSelector" tagClassName="hidden group-hover/tag:block -top-7 left-auto right-0">
                  <ModelSelector models={MODELS} value={model} onValueChange={setModel} variant="ghost" labels={L.modelSelector} />
                </Tagged>
              </div>
            </div>

            {/* conversazione */}
            <div className="flex flex-col gap-5 p-5 md:p-6">
              <Tagged name="chat-message" label="ChatMessage" tagClassName="hidden group-hover/tag:block left-auto right-2">
                <ChatMessage from="user" name="Ada" avatar={<span>AD</span>}>
                  <ChatMessageContent>{x.ask}</ChatMessageContent>
                </ChatMessage>
              </Tagged>

              <Tagged name="reasoning" label="Reasoning" tagClassName="hidden group-hover/tag:block left-auto right-2">
                <Reasoning duration={3} defaultOpen={false} labels={L.reasoning}>
                  <ReasoningTrigger />
                  <ReasoningContent>{x.thought}</ReasoningContent>
                </Reasoning>
              </Tagged>

              <Tagged name="chat-message" label="ChatMessage" tagClassName="hidden group-hover/tag:block left-auto right-2">
                <ChatMessage from="assistant" name="Prompto" avatar={<Mark className="h-3.5 w-[15px]" />}>
                  <ChatMessageContent markdown={x.answer} labels={L.chatMessage} />
                  <ChatMessageActions content={x.answer} onRegenerate={() => {}} labels={L.chatMessage} />
                </ChatMessage>
              </Tagged>

              <Tagged name="suggestions" label="Suggestions" tagClassName="hidden group-hover/tag:block left-auto right-2">
                <Suggestions showArrows={false} labels={L.suggestions}>
                  {x.sugg.map((s, i) => (
                    <Suggestion key={s} suggestion={s} icon={[<Code2 key="c" />, <LayoutTemplate key="l" />, <MousePointerClick key="m" />][i]} />
                  ))}
                </Suggestions>
              </Tagged>

              <Tagged name="prompt-input" label="PromptInput" tagClassName="hidden group-hover/tag:block left-auto right-2">
                <PromptInput
                  labels={L.promptInput}
                  status={status}
                  onSubmit={() => {
                    setStatus("generating")
                    window.setTimeout(() => setStatus("idle"), 2200)
                  }}
                  onStop={() => setStatus("idle")}
                >
                  <PromptInputTextarea placeholder={x.placeholder} />
                  <PromptInputToolbar>
                    <PromptInputTools>
                      <PromptInputAttachButton />
                      <PromptInputButton><Globe /> {x.web}</PromptInputButton>
                    </PromptInputTools>
                    <PromptInputSubmit />
                  </PromptInputToolbar>
                </PromptInput>
              </Tagged>
            </div>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 text-center text-sm text-balance text-muted-foreground">
        <span className="inline-block size-1.5 shrink-0 rounded-full bg-brand" />
        {x.caption}
      </p>
    </div>
  )
}
