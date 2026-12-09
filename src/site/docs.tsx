import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Sparkles, Terminal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { buildPrompt } from "./prompt"
import { ExampleOf, UI_CATEGORIES, byCategory, components, exampleSourceOf, sourceOf, utilsSource, type Meta } from "./registry"
import { href } from "./router"
import { CodeBlock, useCopy } from "./shared"

const GUIDES = [
  { slug: "", title: "Introduzione" },
  { slug: "installazione", title: "Installazione" },
  { slug: "tema", title: "Tema e colori" },
  { slug: "prompt-ai", title: "Usare i prompt AI" },
]

function Sidebar({ path }: { path: string }) {
  const link = (to: string, label: string, isNew?: boolean) => (
    <a
      key={to}
      href={href(to)}
      className={cn(
        "flex h-8 items-center gap-2 rounded-md px-2 text-sm transition-colors",
        path === to ? "bg-accent font-medium text-accent-foreground" : "text-foreground/80 hover:bg-accent/60"
      )}
    >
      {label}
      {isNew && <span className="size-1.5 rounded-full bg-success" title="Nuovo" />}
    </a>
  )
  return (
    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-60 shrink-0 overflow-y-auto overscroll-contain py-6 pr-2 md:block">
      <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">Inizia</p>
      {GUIDES.map((g) => link(g.slug ? `docs/${g.slug}` : "docs", g.title))}
      {byCategory(components, UI_CATEGORIES).map(([cat, list]) => (
        <div key={cat} className="pt-5">
          <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">{cat}</p>
          {list.map((m) => link(`componenti/${m.name}`, m.title, m.new))}
        </div>
      ))}
    </aside>
  )
}

export function DocsLayout({ route }: { route: string[] }) {
  const path = route.join("/")
  const [section, slug] = route
  let page: React.ReactNode
  if (section === "componenti" && slug) {
    const m = components.find((c) => c.name === slug)
    page = m ? <ComponentPage m={m} /> : <NotFound />
  } else if (section === "componenti") page = <ComponentsIndex />
  else if (!slug) page = <Intro />
  else if (slug === "installazione") page = <Install />
  else if (slug === "tema") page = <Theme />
  else if (slug === "prompt-ai") page = <PromptGuide />
  else page = <NotFound />

  return (
    <div className="mx-auto flex max-w-[1400px] gap-10 px-4 md:px-6">
      <Sidebar path={path} />
      <main className="min-w-0 flex-1 py-8 md:py-10">{page}</main>
    </div>
  )
}

function PageHeader({ title, desc, eyebrow }: { title: string; desc?: string; eyebrow?: string }) {
  return (
    <div className="flex flex-col gap-2">
      {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {desc && <p className="text-base text-balance text-muted-foreground">{desc}</p>}
    </div>
  )
}

const H2 = ({ children, id }: { children: React.ReactNode; id?: string }) => (
  <h2 id={id} className="mt-12 mb-4 scroll-mt-20 text-xl font-semibold tracking-tight">{children}</h2>
)
const P = ({ children }: { children: React.ReactNode }) => <p className="leading-7 text-foreground/85 [&:not(:first-child)]:mt-4">{children}</p>
const C = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>
)

function ComponentPage({ m }: { m: Meta }) {
  const [view, setView] = useState("anteprima")
  useEffect(() => setView("anteprima"), [m.name])
  const Example = ExampleOf(m.name)
  const code = sourceOf(m)
  const prompt = buildPrompt(m, code)
  const cli = `npx shadcn@latest add ${SITE.registryUrl}/${m.name}.json`
  const copyCode = useCopy()
  const copyPrompt = useCopy()

  const idx = components.findIndex((c) => c.name === m.name)
  const prev = components[idx - 1]
  const next = components[idx + 1]

  return (
    <div className="flex max-w-4xl flex-col">
      <div className="flex items-start justify-between gap-4">
        <PageHeader title={m.title} desc={m.description} />
        <div className="hidden gap-1 sm:flex">
          {prev && <a href={href("componenti", prev.name)}><Button variant="secondary" size="icon-sm" aria-label={`Precedente: ${prev.title}`}><ArrowLeft /></Button></a>}
          {next && <a href={href("componenti", next.name)}><Button variant="secondary" size="icon-sm" aria-label={`Successivo: ${next.title}`}><ArrowRight /></Button></a>}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => copyCode.copy(code)}>{copyCode.copied ? "Copiato!" : "Copia codice"}</Button>
        <Button size="sm" variant="outline" onClick={() => copyPrompt.copy(prompt)}>
          <Sparkles /> {copyPrompt.copied ? "Prompt copiato!" : "Copia prompt AI"}
        </Button>
        {m.dependencies?.map((d) => <Badge key={d} variant="secondary" className="self-center font-mono">{d}</Badge>)}
      </div>

      <Tabs value={view} onValueChange={setView} defaultValue="anteprima" className="mt-8 gap-4">
        <TabsList className="h-auto justify-start gap-4 rounded-none bg-transparent p-0">
          {[["anteprima", "Anteprima"], ["codice", "Codice esempio"], ["prompt", "Prompt AI"]].map(([v, l]) => (
            <TabsTrigger
              key={v}
              value={v}
              className="flex-none rounded-none border-0 border-b-2 border-transparent px-0 pb-2 text-base text-muted-foreground shadow-none data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:data-[state=active]:border-foreground dark:data-[state=active]:bg-transparent"
            >
              {l}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {view === "anteprima" && (
        <div className="flex min-h-[380px] items-center justify-center rounded-xl border p-6 md:p-10">
          {Example ? <Example /> : <p className="text-sm text-muted-foreground">Nessun esempio.</p>}
        </div>
      )}
      {view === "codice" && <CodeBlock code={exampleSourceOf(m.name)} />}
      {view === "prompt" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            Incolla questo prompt in Claude, ChatGPT, Cursor, v0 o Lovable: l'AI ricrea il componente adattandolo al tuo stack.
          </p>
          <CodeBlock code={prompt} lang="text" />
        </div>
      )}

      <H2>Installazione</H2>
      <div className="flex flex-col gap-6 border-l pl-6">
        <div>
          <p className="mb-3 flex items-center gap-2 font-medium"><Terminal className="size-4" /> Con la CLI</p>
          <CodeBlock code={cli} lang="bash" />
        </div>
        <div>
          <p className="mb-1 font-medium">Oppure manualmente</p>
          <p className="mb-3 text-sm text-muted-foreground">
            Copia il codice in <C>components/ui/{m.name}.tsx</C>. Serve la funzione <C>cn()</C>: vedi <a className="underline underline-offset-4" href={href("docs", "installazione")}>Installazione</a>.
          </p>
          <CodeBlock code={code} title={`components/ui/${m.name}.tsx`} />
        </div>
      </div>

      <H2>Caratteristiche</H2>
      <ul className="ml-6 list-disc space-y-2 text-foreground/85">
        {m.spec.map((s) => <li key={s}>{s}</li>)}
      </ul>

      <div className="mt-14 flex justify-between border-t pt-6">
        {prev ? <a href={href("componenti", prev.name)}><Button variant="secondary" size="sm"><ArrowLeft /> {prev.title}</Button></a> : <span />}
        {next && <a href={href("componenti", next.name)}><Button variant="secondary" size="sm">{next.title} <ArrowRight /></Button></a>}
      </div>
    </div>
  )
}

function ComponentsIndex() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Componenti" desc="Tutti i componenti, pronti da copiare. Ognuno ha anteprima, codice e prompt AI." />
      {byCategory(components, UI_CATEGORIES).map(([cat, list]) => (
        <div key={cat}>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">{cat}</h2>
          <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m) => (
              <a key={m.name} href={href("componenti", m.name)} className="flex items-center gap-2 py-1.5 text-lg font-medium underline-offset-4 hover:underline">
                {m.title}
                {m.new && <Badge variant="success" className="no-underline">Nuovo</Badge>}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Intro() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Introduzione" desc="Kopia UI non è una libreria di componenti classica. È il modo in cui costruisci la tua." />
      <div className="mt-8">
        <P>
          Le librerie tradizionali si installano come dipendenza: comodo finché non devi cambiare qualcosa. Qui funziona al contrario:
          ti diamo il <strong>codice sorgente</strong> di ogni componente. Lo copi nel progetto e diventa tuo — lo modifichi, lo estendi, lo adatti.
        </P>
        <H2>I principi</H2>
        <ul className="ml-6 list-disc space-y-2 text-foreground/85">
          <li><strong>Codice aperto</strong> — vedi esattamente come è fatto ogni componente.</li>
          <li><strong>Componibile</strong> — ogni pezzo ha un'API semplice e coerente con gli altri.</li>
          <li><strong>Distribuzione</strong> — copia-incolla, CLI compatibile con shadcn, oppure prompt AI.</li>
          <li><strong>Design curato</strong> — impostazioni di qualità già pronte, tema chiaro e scuro.</li>
          <li><strong>Pronto per l'AI</strong> — ogni componente ha un prompt per rigenerarlo in qualsiasi framework.</li>
        </ul>
        <H2>Tre modi per usarlo</H2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["Copia il codice", "Incolli il file .tsx nel tuo progetto React + Tailwind."],
            ["Usa la CLI", "Un comando e il componente è nel progetto, con le dipendenze."],
            ["Copia il prompt", "Lo incolli nel tuo assistente AI e lo ottieni nel tuo stack."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border p-4">
              <p className="font-medium">{t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex gap-2">
          <a href={href("docs", "installazione")}><Button>Installazione <ArrowRight /></Button></a>
          <a href={href("componenti")}><Button variant="outline">Sfoglia i componenti</Button></a>
        </div>
      </div>
    </div>
  )
}

function Install() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Installazione" desc="Configura il progetto per usare i componenti. Bastano pochi minuti." />
      <H2>1. Crea un progetto con Tailwind CSS v4</H2>
      <P>Funziona con Vite, Next.js, Remix, Astro o qualsiasi progetto React. Ad esempio con Vite:</P>
      <div className="mt-4"><CodeBlock code="npm create vite@latest mio-progetto -- --template react-ts" lang="bash" /></div>
      <H2>2. Inizializza con la CLI (consigliato)</H2>
      <P>La CLI di shadcn configura alias, Tailwind e la funzione <C>cn()</C>. Il nostro registry è compatibile:</P>
      <div className="mt-4"><CodeBlock code={`npx shadcn@latest init\nnpx shadcn@latest add ${SITE.registryUrl}/button.json`} lang="bash" /></div>
      <H2>3. Oppure manualmente</H2>
      <P>Installa le dipendenze:</P>
      <div className="mt-4"><CodeBlock code="npm install clsx tailwind-merge lucide-react" lang="bash" /></div>
      <P>Aggiungi la funzione di utilità:</P>
      <div className="mt-4"><CodeBlock code={utilsSource} title="lib/utils.ts" /></div>
      <P>Configura l'alias <C>@/</C> verso la cartella <C>src</C> e copia le variabili del tema (vedi <a className="underline underline-offset-4" href={href("docs", "tema")}>Tema e colori</a>).</P>
    </div>
  )
}

const TOKENS = ["background", "foreground", "card", "primary", "secondary", "muted", "accent", "destructive", "success", "border", "ring", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]

function Theme() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Tema e colori" desc="Variabili CSS semplici: cambi un valore e cambia tutto il sito. Chiaro e scuro inclusi." />
      <H2>Palette</H2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TOKENS.map((t) => (
          <div key={t} className="flex flex-col gap-1.5">
            <div className="h-14 rounded-lg border" style={{ background: `var(--${t})` }} />
            <code className="font-mono text-xs text-muted-foreground">--{t}</code>
          </div>
        ))}
      </div>
      <H2>Convenzione</H2>
      <P>
        Ogni colore ha una coppia sfondo / testo: <C>--primary</C> e <C>--primary-foreground</C>. Usali come classi Tailwind:
        <C>bg-primary text-primary-foreground</C>. Per il tema scuro basta la classe <C>dark</C> su <C>&lt;html&gt;</C>.
      </P>
      <div className="mt-4">
        <CodeBlock
          title="index.css"
          lang="text"
          code={`:root {\n  --radius: 0.625rem;\n  --background: oklch(1 0 0);\n  --foreground: oklch(0.145 0 0);\n  --primary: oklch(0.205 0 0);\n  --primary-foreground: oklch(0.985 0 0);\n  /* …tutte le variabili nel file src/index.css del repository */\n}\n\n.dark {\n  --background: oklch(0.145 0 0);\n  --foreground: oklch(0.985 0 0);\n  /* … */\n}`}
        />
      </div>
    </div>
  )
}

function PromptGuide() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Usare i prompt AI" desc="Ogni componente e blocco ha un prompt pronto. Ecco come ottenere il massimo." />
      <H2>Come funziona</H2>
      <ol className="ml-6 list-decimal space-y-2 text-foreground/85">
        <li>Apri un componente e clicca <strong>Copia prompt AI</strong>.</li>
        <li>Incollalo in Claude, ChatGPT, Cursor, v0 o Lovable.</li>
        <li>Aggiungi il contesto: «uso Vue 3 + UnoCSS», «adattalo al mio tema verde», «aggiungi una variante small».</li>
      </ol>
      <H2>Cosa contiene</H2>
      <P>Descrizione, requisiti funzionali, convenzioni di stile, regole di accessibilità e il codice di riferimento completo: l'AI ha tutto per rifarlo fedelmente.</P>
    </div>
  )
}

function NotFound() {
  return <PageHeader title="Pagina non trovata" desc="Questa pagina non esiste (ancora)." />
}
