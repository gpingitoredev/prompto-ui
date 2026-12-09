import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Terminal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { buildPrompt } from "./prompt"
import { ExampleOf, UI_CATEGORIES, byCategory, components, exampleSourceOf, sourceOf, utilsSource, type Meta } from "./registry"
import { href } from "./router"
import { CodeBlock, useCopy } from "./shared"
import { Explore } from "./explore"
import { useI18n, useT } from "./i18n"
import { AiToolIcon } from "./ai-tool-icon"

const GUIDES = [
  { slug: "", key: "intro" },
  { slug: "esplora", key: "explore" },
  { slug: "installazione", key: "install" },
  { slug: "tema", key: "theme" },
  { slug: "prompt-ai", key: "prompts" },
] as const

function Sidebar({ path }: { path: string }) {
  const { t, cat, meta } = useI18n()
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
      {isNew && <span className="size-1.5 rounded-full bg-brand" title={t.explore.isNew} />}
    </a>
  )
  return (
    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-60 shrink-0 overflow-y-auto overscroll-contain py-6 pr-2 md:block">
      <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">{t.docs.gettingStarted}</p>
      {GUIDES.map((g) => link(g.slug ? `docs/${g.slug}` : "docs", t.docs.guides[g.key]))}
      {byCategory(components, UI_CATEGORIES).map(([c, list]) => (
        <div key={c} className="pt-5">
          <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">{cat(c)}</p>
          {list.map((m) => link(`componenti/${m.name}`, meta(m).title, m.new))}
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
  else if (slug === "esplora") page = <Explore />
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
      <h1 className="font-display text-3xl font-medium tracking-[-0.025em] md:text-4xl">{title}</h1>
      {desc && <p className="text-base text-balance text-muted-foreground">{desc}</p>}
    </div>
  )
}

const H2 = ({ children, id }: { children: React.ReactNode; id?: string }) => (
  <h2 id={id} className="mt-12 mb-4 scroll-mt-20 font-display text-xl font-medium tracking-tight">{children}</h2>
)
const P = ({ children }: { children: React.ReactNode }) => <p className="leading-7 text-foreground/85 [&:not(:first-child)]:mt-4">{children}</p>
const C = ({ children }: { children: React.ReactNode }) => (
  <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{children}</code>
)

function ComponentPage({ m }: { m: Meta }) {
  const { t: dict, meta, lang } = useI18n()
  const t = dict.docs
  const x = meta(m)
  const [view, setView] = useState("anteprima")
  useEffect(() => setView("anteprima"), [m.name])
  const Example = ExampleOf(m.name)
  const code = sourceOf(m)
  const prompt = buildPrompt(m, code, lang)
  const cli = `npx shadcn@latest add ${SITE.registryUrl}/${m.name}.json`
  const copyCode = useCopy()
  const copyPrompt = useCopy()

  const idx = components.findIndex((c) => c.name === m.name)
  const prev = components[idx - 1]
  const next = components[idx + 1]

  return (
    <div className="flex max-w-4xl flex-col">
      <div className="flex items-start justify-between gap-4">
        <PageHeader title={x.title} desc={x.description} />
        <div className="hidden gap-1 sm:flex">
          {prev && <a href={href("componenti", prev.name)}><Button variant="secondary" size="icon-sm" aria-label={t.prev(meta(prev).title)}><ArrowLeft /></Button></a>}
          {next && <a href={href("componenti", next.name)}><Button variant="secondary" size="icon-sm" aria-label={t.next(meta(next).title)}><ArrowRight /></Button></a>}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => copyCode.copy(code)}>{copyCode.copied ? t.codeCopied : t.copyCode}</Button>
        <Button size="sm" className="bg-brand text-brand-foreground hover:bg-brand/90" onClick={() => copyPrompt.copy(prompt)}>
          {copyPrompt.copied ? <Check /> : <AiToolIcon />} {copyPrompt.copied ? t.promptCopied : t.copyPrompt}
        </Button>
        {m.dependencies?.map((d) => <Badge key={d} variant="secondary" className="self-center font-mono">{d}</Badge>)}
      </div>

      <Tabs value={view} onValueChange={setView} defaultValue="anteprima" className="mt-8 gap-4">
        <TabsList className="h-auto justify-start gap-4 rounded-none bg-transparent p-0">
          {[["anteprima", t.tabs.preview], ["codice", t.tabs.code], ["prompt", t.tabs.prompt]].map(([v, l]) => (
            <TabsTrigger
              key={v}
              value={v}
              className="flex-none rounded-none border-0 border-b-2 border-transparent px-0 pb-2 text-base text-muted-foreground shadow-none data-[state=active]:border-brand data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:data-[state=active]:border-brand dark:data-[state=active]:bg-transparent"
            >
              {l}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {view === "anteprima" && (
        <div className="prompto-dots flex min-h-[380px] items-center justify-center rounded-2xl border p-6 md:p-10">
          {Example ? <Example /> : <p className="text-sm text-muted-foreground">{t.noExample}</p>}
        </div>
      )}
      {view === "codice" && <CodeBlock code={exampleSourceOf(m.name)} />}
      {view === "prompt" && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{t.promptHint}</p>
          <CodeBlock code={prompt} lang="text" />
        </div>
      )}

      <H2>{t.installation}</H2>
      <div className="flex flex-col gap-6 border-l pl-6">
        <div>
          <p className="mb-3 flex items-center gap-2 font-medium"><Terminal className="size-4" /> {t.withCli}</p>
          <CodeBlock code={cli} lang="bash" />
        </div>
        <div>
          <p className="mb-1 font-medium">{t.manually}</p>
          <p className="mb-3 text-sm text-muted-foreground">
            {t.manualA}<C>components/ui/{m.name}.tsx</C>{t.manualB}<C>cn()</C>{t.manualC}
            <a className="underline underline-offset-4" href={href("docs", "installazione")}>{t.guides.install}</a>.
          </p>
          <CodeBlock code={code} title={`components/ui/${m.name}.tsx`} />
        </div>
      </div>

      <H2>{t.features}</H2>
      <ul className="ml-6 list-disc space-y-2 text-foreground/85">
        {x.spec.map((s) => <li key={s}>{s}</li>)}
      </ul>

      <div className="mt-14 flex justify-between border-t pt-6">
        {prev ? <a href={href("componenti", prev.name)}><Button variant="secondary" size="sm"><ArrowLeft /> {meta(prev).title}</Button></a> : <span />}
        {next && <a href={href("componenti", next.name)}><Button variant="secondary" size="sm">{meta(next).title} <ArrowRight /></Button></a>}
      </div>
    </div>
  )
}

function ComponentsIndex() {
  const { t, cat, meta } = useI18n()
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t.docs.indexTitle} desc={t.docs.indexDesc} />
      {byCategory(components, UI_CATEGORIES).map(([c, list]) => (
        <div key={c}>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">{cat(c)}</h2>
          <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((m) => (
              <a key={m.name} href={href("componenti", m.name)} className="flex items-center gap-2 py-1.5 text-lg font-medium underline-offset-4 hover:underline">
                {meta(m).title}
                {m.new && <Badge className="bg-brand text-brand-foreground no-underline">{t.explore.isNew}</Badge>}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Intro() {
  const t = useT().docs
  const i = t.intro
  return (
    <div className="max-w-3xl">
      <PageHeader title={t.guides.intro} desc={i.desc} />
      <div className="mt-8">
        <P>{i.p1a}<strong>{i.p1b}</strong>{i.p1c}</P>
        <H2>{i.principles}</H2>
        <ul className="ml-6 list-disc space-y-2 text-foreground/85">
          {i.list.map(([a, b]) => <li key={a}><strong>{a}</strong> — {b}</li>)}
        </ul>
        <H2>{i.threeWays}</H2>
        <div className="grid gap-4 sm:grid-cols-3">
          {i.ways.map(([a, b]) => (
            <div key={a} className="rounded-xl border p-4">
              <p className="font-medium">{a}</p>
              <p className="mt-1 text-sm text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex gap-2">
          <a href={href("docs", "installazione")}><Button>{i.ctaInstall} <ArrowRight /></Button></a>
          <a href={href("docs", "esplora")}><Button variant="outline">{i.ctaBrowse}</Button></a>
        </div>
      </div>
    </div>
  )
}

function Install() {
  const t = useT().docs
  const s = t.install
  return (
    <div className="max-w-3xl">
      <PageHeader title={t.guides.install} desc={s.desc} />
      <H2>{s.s1}</H2>
      <P>{s.s1p}</P>
      <div className="mt-4"><CodeBlock code="npm create vite@latest my-app -- --template react-ts" lang="bash" /></div>
      <H2>{s.s2}</H2>
      <P>{s.s2p}</P>
      <div className="mt-4"><CodeBlock code={`npx shadcn@latest init\nnpx shadcn@latest add ${SITE.registryUrl}/button.json`} lang="bash" /></div>
      <H2>{s.s3}</H2>
      <P>{s.s3a}</P>
      <div className="mt-4"><CodeBlock code="npm install clsx tailwind-merge lucide-react" lang="bash" /></div>
      <P>{s.s3b}</P>
      <div className="mt-4"><CodeBlock code={utilsSource} title="lib/utils.ts" /></div>
      <P>{s.s3c}<a className="underline underline-offset-4" href={href("docs", "tema")}>{t.guides.theme}</a>{s.s3d}</P>
    </div>
  )
}

const TOKENS = ["background", "foreground", "card", "primary", "secondary", "muted", "accent", "brand", "destructive", "success", "border", "ring", "chart-1", "chart-2", "chart-3", "chart-4"]

function Theme() {
  const t = useT().docs
  const s = t.theme
  return (
    <div className="max-w-3xl">
      <PageHeader title={t.guides.theme} desc={s.desc} />
      <H2>{s.palette}</H2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TOKENS.map((tk) => (
          <div key={tk} className="flex flex-col gap-1.5">
            <div className="h-14 rounded-lg border" style={{ background: `var(--${tk})` }} />
            <code className="font-mono text-xs text-muted-foreground">--{tk}</code>
          </div>
        ))}
      </div>
      <H2>{s.convention}</H2>
      <P>{s.conv}</P>
      <div className="mt-4">
        <CodeBlock
          title="index.css"
          lang="text"
          code={`:root {\n  --radius: 0.75rem;\n  --background: oklch(0.995 0.002 285);\n  --foreground: oklch(0.16 0.012 285);\n  --primary: oklch(0.17 0.014 285);\n  --primary-foreground: oklch(0.985 0.002 285);\n  --brand: oklch(0.6 0.22 287);\n  ${s.more}\n}\n\n.dark {\n  --background: oklch(0.13 0.008 285);\n  --foreground: oklch(0.975 0.003 285);\n  /* … */\n}`}
        />
      </div>
    </div>
  )
}

function PromptGuide() {
  const t = useT().docs
  const s = t.prompts
  return (
    <div className="max-w-3xl">
      <PageHeader title={t.guides.prompts} desc={s.desc} />
      <H2>{s.how}</H2>
      <ol className="ml-6 list-decimal space-y-2 text-foreground/85">
        {s.steps.map((st) => <li key={st}>{st}</li>)}
      </ol>
      <H2>{s.what}</H2>
      <P>{s.whatP}</P>
    </div>
  )
}

function NotFound() {
  const t = useT().docs
  return <PageHeader title={t.notFoundTitle} desc={t.notFoundDesc} />
}
