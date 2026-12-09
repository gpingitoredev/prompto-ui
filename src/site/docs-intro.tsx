import { useEffect, useState } from "react"
import { ArrowRight, BookOpen, Boxes, Check, Code2, Copy, Layers, Palette, Plug, Sparkles, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolCall } from "@/components/ui/tool-call"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { href } from "./router"
import { CodeBlock, Mark } from "./shared"
import { useI18n } from "./i18n"
import { AiToolIcon } from "./ai-tool-icon"
import { BrandIcon, STACK_LOGOS } from "./brand-logos"

/* ───────────────── Testi ───────────────── */

const COPY = {
  it: {
    eyebrow: "Introduzione",
    title1: "Il codice è tuo.",
    title2: "E anche della tua AI.",
    desc: "Prompto UI non è una dipendenza da installare: ti dà il codice sorgente di ogni componente. Lo copi tu, lo installa la CLI, oppure lo chiedi al tuo agente AI e lui fa il resto.",
    stats: [["125+", "componenti"], ["16", "schermate pronte"], ["MIT", "gratis per sempre"], ["EN · IT", "tema chiaro e scuro"]],
    ctaStart: "Inizia in 2 minuti",
    ctaExplore: "Esplora i componenti",
    aiEyebrow: "Integrazione AI",
    aiTitle: "Chiedi un componente. Il tuo agente lo installa.",
    aiDesc: "Collega il server MCP di Prompto UI al tuo assistente: cerca nel catalogo, legge il codice e lo installa nel progetto, senza uscire dalla chat.",
    steps: [
      ["Collega il server MCP", "Una riga nel tuo client: Claude Code, Cursor, Codex, VS Code."],
      ["Chiedi in linguaggio naturale", "L'agente cerca i componenti giusti e prepara il comando."],
      ["Il componente è nel progetto", "Codice tuo, tipizzato e con le dipendenze, pronto da modificare."],
    ],
    ask: "Aggiungi un login con OTP e codice fiscale",
    agentReply: "Ho trovato 3 componenti adatti. Li installo nel progetto:",
    done: "Login aggiunto a app/login/page.tsx",
    you: "Tu",
    agent: "Agente",
    mcpGuide: "Guida completa al server MCP",
    waysEyebrow: "Come si usa",
    waysTitle: "Quattro modi. Scegli il tuo.",
    ways: [
      ["Copia il codice", "Incolli il file .tsx nel tuo progetto React + Tailwind e lo modifichi come vuoi."],
      ["Usa la CLI", "Un comando compatibile con shadcn: il componente arriva con le sue dipendenze."],
      ["Copia il prompt AI", "Lo incolli in Claude, ChatGPT o Cursor e lo ottieni nel tuo stack."],
      ["Collega l'agente", "Con il server MCP il tuo agente cerca e installa i componenti da solo."],
    ],
    principlesEyebrow: "I principi",
    principlesTitle: "Fatto per durare nel tuo progetto.",
    principles: [
      ["Codice aperto", "Vedi esattamente come è fatto ogni componente, riga per riga."],
      ["Componibile", "Ogni pezzo ha un'API semplice e coerente con gli altri."],
      ["Design curato", "Impostazioni di qualità già pronte, tema chiaro e scuro."],
      ["Pronto per l'AI", "Ogni componente ha un prompt per rigenerarlo in qualsiasi framework."],
      ["Accessibile", "Focus visibile, ruoli ARIA e tastiera curati in ogni componente."],
      ["Pensato per l'Italia", "Codice fiscale, partita IVA, IBAN, SPID e fattura elettronica."],
    ],
    endTitle: "Pronto a iniziare?",
    endDesc: "Configura il progetto una volta, poi aggiungi componenti quando ti servono.",
    install: "Installazione",
    prompts: "Usare i prompt AI",
  },
  en: {
    eyebrow: "Introduction",
    title1: "The code is yours.",
    title2: "And your AI's too.",
    desc: "Prompto UI isn't a dependency to install: it gives you the source code of every component. Copy it yourself, install it with the CLI, or ask your AI agent and let it do the rest.",
    stats: [["125+", "components"], ["16", "ready-made screens"], ["MIT", "free forever"], ["EN · IT", "light and dark"]],
    ctaStart: "Start in 2 minutes",
    ctaExplore: "Explore components",
    aiEyebrow: "AI integration",
    aiTitle: "Ask for a component. Your agent installs it.",
    aiDesc: "Connect the Prompto UI MCP server to your assistant: it searches the catalog, reads the code and installs it in your project without leaving the chat.",
    steps: [
      ["Connect the MCP server", "One line in your client: Claude Code, Cursor, Codex, VS Code."],
      ["Ask in plain language", "The agent finds the right components and prepares the command."],
      ["The component is in your project", "Your own typed code, with dependencies, ready to edit."],
    ],
    ask: "Add a login with OTP and an Italian tax code field",
    agentReply: "I found 3 matching components. Installing them in your project:",
    done: "Login added to app/login/page.tsx",
    you: "You",
    agent: "Agent",
    mcpGuide: "Full MCP server guide",
    waysEyebrow: "How to use it",
    waysTitle: "Four ways. Pick yours.",
    ways: [
      ["Copy the code", "Paste the .tsx file into your React + Tailwind project and make it your own."],
      ["Use the CLI", "One shadcn-compatible command: the component arrives with its dependencies."],
      ["Copy the AI prompt", "Paste it into Claude, ChatGPT or Cursor and get it in your stack."],
      ["Connect your agent", "With the MCP server your agent finds and installs components on its own."],
    ],
    principlesEyebrow: "Principles",
    principlesTitle: "Built to last in your project.",
    principles: [
      ["Open code", "See exactly how every component is built, line by line."],
      ["Composable", "Every piece has a simple API, consistent with the others."],
      ["Curated design", "Quality defaults out of the box, light and dark themes."],
      ["AI-ready", "Every component has a prompt to rebuild it in any framework."],
      ["Accessible", "Visible focus, ARIA roles and keyboard support in every component."],
      ["Made for Italy", "Tax code, VAT number, IBAN, SPID and e-invoicing built in."],
    ],
    endTitle: "Ready to start?",
    endDesc: "Set up your project once, then add components whenever you need them.",
    install: "Installation",
    prompts: "Using AI prompts",
  },
}

const CLIENTS = [
  { id: "claude-code", label: "Claude Code", file: "terminal", code: "claude mcp add prompto-ui -- node /path/to/prompto-ui/mcp/server.mjs" },
  { id: "cursor", label: "Cursor", file: ".cursor/mcp.json", code: `{\n  "mcpServers": {\n    "prompto-ui": {\n      "command": "node",\n      "args": ["/path/to/prompto-ui/mcp/server.mjs"]\n    }\n  }\n}` },
  { id: "codex", label: "Codex", file: "~/.codex/config.toml", code: `[mcp_servers.prompto-ui]\ncommand = "node"\nargs = ["/path/to/prompto-ui/mcp/server.mjs"]` },
] as const

const logo = (id: string) => STACK_LOGOS.find((l) => l.id === id)!

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-medium tracking-[0.18em] text-brand uppercase">{children}</p>
)

/* ───────────────── Demo agente ───────────────── */

const STEP_MS = 5200

function AgentDemo() {
  const { lang } = useI18n()
  const c = COPY[lang]
  const [step, setStep] = useState(0)
  const [client, setClient] = useState(0)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setTimeout(() => setStep((s) => (s + 1) % 3), STEP_MS)
    return () => clearTimeout(id)
  }, [step, auto])

  const pick = (i: number) => {
    setAuto(false)
    setStep(i)
  }

  const toolLabels = lang === "en" ? { status: { pending: "Pending", running: "Running", completed: "Completed", error: "Error" }, input: "Input", output: "Output" } : undefined

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch">
      <style>{`
        @keyframes prompto-step { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes prompto-rise { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
        .prompto-rise { animation: prompto-rise .45s cubic-bezier(.2,.7,.2,1) both }
        @media (prefers-reduced-motion: reduce) { .prompto-rise, .prompto-step-bar { animation: none !important } }
      `}</style>

      <ol className="flex flex-col gap-2">
        {c.steps.map(([title, desc], i) => {
          const active = step === i
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => pick(i)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "group relative flex w-full gap-4 overflow-hidden rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "border-brand/40 bg-brand/[0.06]" : "border-transparent hover:bg-accent/60"
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-colors",
                    active ? "border-brand bg-brand text-brand-foreground" : step > i ? "border-brand/40 text-brand" : "text-muted-foreground"
                  )}
                >
                  {step > i ? <Check className="size-3.5" /> : `0${i + 1}`}
                </span>
                <span className="flex flex-col gap-1">
                  <span className={cn("font-medium", !active && "text-foreground/80")}>{title}</span>
                  <span className="text-sm text-muted-foreground">{desc}</span>
                </span>
                {active && auto && (
                  <span
                    key={step}
                    className="prompto-step-bar absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand/60"
                    style={{ animation: `prompto-step ${STEP_MS}ms linear both` }}
                  />
                )}
              </button>
            </li>
          )
        })}
        <a
          href={`${SITE.repo}/tree/main/mcp#readme`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 self-start px-4 text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          <BookOpen className="size-4" /> {c.mcpGuide} <ArrowRight className="size-3.5" />
        </a>
      </ol>

      {/* Finestra */}
      <div className="relative min-h-[380px] overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-30px_rgb(80_60_200/0.35)]">
        <div className="flex h-11 items-center gap-2 border-b px-4">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="ml-3 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Plug className="size-3.5 text-brand" /> prompto-ui · MCP
          </span>
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
            <span className="size-1.5 rounded-full bg-success" /> {lang === "en" ? "connected" : "connesso"}
          </span>
        </div>

        <div key={step} className="p-4 sm:p-5">
          {step === 0 && (
            <div className="prompto-rise flex flex-col gap-3">
              <div role="tablist" className="flex flex-wrap gap-1.5">
                {CLIENTS.map((cl, i) => (
                  <button
                    key={cl.id}
                    role="tab"
                    aria-selected={client === i}
                    onClick={() => {
                      setAuto(false)
                      setClient(i)
                    }}
                    className={cn(
                      "flex h-8 items-center gap-2 rounded-full border px-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      client === i ? "border-foreground/15 bg-foreground/[0.06] font-medium" : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <BrandIcon logo={logo(cl.id)} colored className="size-4" />
                    {cl.label}
                  </button>
                ))}
              </div>
              <CodeBlock code={CLIENTS[client].code} lang={client === 0 ? "bash" : "text"} title={CLIENTS[client].file} />
              <p className="text-xs text-muted-foreground">
                {lang === "en" ? "Also works with Claude Desktop, VS Code and Windsurf." : "Funziona anche con Claude Desktop, VS Code e Windsurf."}
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-4">
              <div className="prompto-rise flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">{c.ask}</div>
              </div>
              <div className="prompto-rise flex gap-3" style={{ animationDelay: ".35s" }}>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <Mark className="size-3.5" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <p className="text-sm text-foreground/85">{c.agentReply}</p>
                  <div className="prompto-rise" style={{ animationDelay: ".7s" }}>
                    <ToolCall
                      name="search_components"
                      status="completed"
                      duration={182}
                      labels={toolLabels}
                      input={{ query: lang === "en" ? "login otp tax code" : "login otp codice fiscale" }}
                      output={["login-semplice", "input-otp", "input-codice-fiscale"]}
                    />
                  </div>
                  <div className="prompto-rise" style={{ animationDelay: "1.1s" }}>
                    <ToolCall
                      name="get_install_command"
                      status="completed"
                      defaultOpen
                      duration={64}
                      labels={toolLabels}
                      input={{ names: ["login-semplice", "input-otp", "input-codice-fiscale"] }}
                      output="npx shadcn add @prompto/login-semplice @prompto/input-otp @prompto/input-codice-fiscale"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <div className="prompto-rise overflow-hidden rounded-xl border bg-[#0c0c12] font-mono text-[12.5px] leading-6 text-white/80">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2 text-[11px] text-white/45">
                  <Terminal className="size-3.5" /> zsh
                </div>
                <div className="overflow-x-auto px-4 py-3 whitespace-pre">
                  <span className="text-[#a596ff]">$</span> npx shadcn add @prompto/login-semplice @prompto/input-otp …{"\n"}
                  {["components/ui/input-otp.tsx", "components/ui/input-codice-fiscale.tsx", "components/blocks/login-semplice.tsx"].map((f, i) => (
                    <span key={f} className="prompto-rise block" style={{ animationDelay: `${0.3 + i * 0.25}s` }}>
                      <span className="text-[#4ade80]">✔</span> {lang === "en" ? "Created" : "Creato"} {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="prompto-rise flex items-center gap-3 rounded-xl border border-success/25 bg-success/[0.07] px-4 py-3" style={{ animationDelay: "1.15s" }}>
                <span className="flex size-7 items-center justify-center rounded-full bg-success text-white">
                  <Check className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{c.done}</p>
                  <p className="text-xs text-muted-foreground">
                    {lang === "en" ? "3 files · 0 new dependencies · typed with TypeScript" : "3 file · 0 nuove dipendenze · tipizzato in TypeScript"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ───────────────── Pagina ───────────────── */

const WAY_ICONS = [Copy, Terminal, Sparkles, Plug]
const WAY_SNIPPETS = [
  "components/ui/button.tsx",
  "npx shadcn add @prompto/button",
  null,
  "search_components · get_install_command",
]
const PRINCIPLE_ICONS = [Code2, Layers, Palette, Sparkles, Check, Boxes]

export function Intro() {
  const { lang } = useI18n()
  const c = COPY[lang]

  return (
    <div className="flex max-w-5xl flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border bg-card px-6 py-10 sm:px-10 sm:py-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -right-32 size-[460px] rounded-full opacity-60 blur-3xl"
          style={{ background: "radial-gradient(closest-side, color-mix(in oklch, var(--brand) 32%, transparent), transparent)" }}
        />
        <div aria-hidden className="prompto-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom_left,black,transparent_60%)] opacity-60" />
        <div className="relative flex flex-col gap-5">
          <span className="inline-flex items-center gap-2 self-start rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Mark className="size-3 text-brand" /> {c.eyebrow}
          </span>
          <h1 className="font-display text-4xl font-medium tracking-[-0.03em] text-balance sm:text-5xl">
            {c.title1}
            <br />
            <span className="text-brand">{c.title2}</span>
          </h1>
          <p className="max-w-2xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg">{c.desc}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a href={href("docs", "installazione")}>
              <Button variant="brand">
                {c.ctaStart} <ArrowRight />
              </Button>
            </a>
            <a href={href("docs", "esplora")}>
              <Button variant="outline" className="bg-background/70">{c.ctaExplore}</Button>
            </a>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-4">
            {c.stats.map(([v, l]) => (
              <div key={l} className="flex flex-col gap-0.5 bg-background/85 px-4 py-3 backdrop-blur">
                <dt className="order-2 text-xs text-muted-foreground">{l}</dt>
                <dd className="font-display text-xl font-medium tracking-tight">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* AI */}
      <section className="mt-16 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Eyebrow>{c.aiEyebrow}</Eyebrow>
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-balance sm:text-3xl">{c.aiTitle}</h2>
          <p className="max-w-2xl leading-7 text-muted-foreground">{c.aiDesc}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-muted-foreground">
            {["claude-code", "codex", "cursor", "v0", "lovable"].map((id) => (
              <span key={id} className="flex items-center gap-1.5 text-sm">
                <BrandIcon logo={logo(id)} colored className="size-4" /> {logo(id).name}
              </span>
            ))}
          </div>
        </div>
        <AgentDemo />
      </section>

      {/* Modi */}
      <section className="mt-16 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Eyebrow>{c.waysEyebrow}</Eyebrow>
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] sm:text-3xl">{c.waysTitle}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {c.ways.map(([title, desc], i) => {
            const Icon = WAY_ICONS[i]
            const snippet = WAY_SNIPPETS[i]
            return (
              <div key={title} className="group flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-brand/30">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    {i === 2 ? <AiToolIcon className="size-4" /> : <Icon className="size-4" />}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <p className="font-display text-lg font-medium tracking-tight">{title}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{desc}</p>
                </div>
                <div className="mt-auto truncate rounded-lg border bg-muted/40 px-3 py-2 font-mono text-xs text-foreground/75">
                  {snippet ?? (lang === "en" ? "Claude · ChatGPT · Cursor · v0 · Lovable" : "Claude · ChatGPT · Cursor · v0 · Lovable")}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Principi */}
      <section className="mt-16 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Eyebrow>{c.principlesEyebrow}</Eyebrow>
          <h2 className="font-display text-2xl font-medium tracking-[-0.02em] sm:text-3xl">{c.principlesTitle}</h2>
        </div>
        <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {c.principles.map(([title, desc], i) => {
            const Icon = PRINCIPLE_ICONS[i]
            return (
              <div key={title} className="flex flex-col gap-2 bg-card p-5">
                <Icon className="size-4 text-brand" />
                <p className="mt-1 font-medium">{title}</p>
                <p className="text-sm leading-6 text-muted-foreground">{desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Fine */}
      <section className="relative mt-16 overflow-hidden rounded-3xl bg-[#0b0a12] px-6 py-10 text-white ring-1 ring-white/10 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-48 left-1/2 size-[520px] -translate-x-1/2 rounded-full blur-3xl"
          style={{ background: "radial-gradient(closest-side, rgb(123 97 255 / 0.45), transparent)" }}
        />
        <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-display text-2xl font-medium tracking-[-0.02em]">{c.endTitle}</p>
            <p className="max-w-md text-sm leading-6 text-white/65">{c.endDesc}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={href("docs", "installazione")}>
              <Button className="bg-white text-[#0b0a12] hover:bg-white/90">
                {c.install} <ArrowRight />
              </Button>
            </a>
            <a href={href("docs", "prompt-ai")}>
              <Button variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <AiToolIcon className="size-4" /> {c.prompts}
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
