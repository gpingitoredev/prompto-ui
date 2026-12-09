import { useState } from "react"
import { Check, Code2, Eye, Maximize2, Monitor, Smartphone, Tablet, Terminal } from "lucide-react"
import { AiToolIcon } from "./ai-tool-icon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { buildPrompt } from "./prompt"
import { BLOCK_CATEGORIES, BlockOf, blockList, byCategory, type Meta } from "./registry"
import { href } from "./router"
import { CodeBlock, useCopy } from "./shared"
import { sourceOf } from "./registry"
import { useI18n, type Lang } from "./i18n"

const TX: Record<Lang, Record<string, string>> = {
  en: { preview: "Preview", code: "Code", full: "Open full screen", copied: "Copied", copiedBang: "Copied!", copyCode: "Copy code", all: "All", soon: "Blocks are coming soon.", notFound: "Block not found.", badge: "Blocks", title: "Ready-made screens, done right", sub: "Dashboards, sign-in, marketing pages: complete blocks built with the components. Copy the code or the prompt and make it yours." },
  it: { preview: "Anteprima", code: "Codice", full: "Apri a schermo intero", copied: "Copiato", copiedBang: "Copiato!", copyCode: "Copia codice", all: "Tutti", soon: "I blocchi sono in arrivo.", notFound: "Blocco non trovato.", badge: "Blocchi", title: "Schermate pronte, fatte bene", sub: "Dashboard, login, pagine marketing: blocchi completi costruiti con i componenti. Copia il codice o il prompt e personalizza." },
}

const frameSrc = (name: string) => `${location.pathname}${location.search}#/blocchi/vista/${name}`

function BlockViewer({ m }: { m: Meta }) {
  const [view, setView] = useState<"preview" | "code">("preview")
  const [w, setW] = useState("100%")
  const code = sourceOf(m)
  const cp = useCopy()
  const pr = useCopy()
  const cl = useCopy()
  const cli = `npx shadcn@latest add ${SITE.registryUrl}/${m.name}.json`
  const { lang, meta } = useI18n()
  const x = TX[lang]
  const lm = meta(m)
  return (
    <section id={m.name} className="scroll-mt-20">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <a href={href("blocchi", "vista", m.name)} className="text-sm font-medium underline-offset-4 hover:underline">{lm.title}</a>
        <span className="hidden text-sm text-muted-foreground lg:inline">— {lm.description}</span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <div className="flex h-8 items-center rounded-md border p-0.5">
            <Button size="icon-sm" variant={view === "preview" ? "secondary" : "ghost"} className="size-6" aria-label={x.preview} onClick={() => setView("preview")}><Eye /></Button>
            <Button size="icon-sm" variant={view === "code" ? "secondary" : "ghost"} className="size-6" aria-label={x.code} onClick={() => setView("code")}><Code2 /></Button>
          </div>
          <div className="hidden h-8 items-center rounded-md border p-0.5 md:flex">
            {[["100%", Monitor, "Desktop"], ["768px", Tablet, "Tablet"], ["390px", Smartphone, "Mobile"]].map(([v, Icon, l]) => {
              const I = Icon as typeof Monitor
              return <Button key={l as string} size="icon-sm" variant={w === v ? "secondary" : "ghost"} className="size-6" aria-label={l as string} onClick={() => { setW(v as string); setView("preview") }}><I /></Button>
            })}
          </div>
          <a href={href("blocchi", "vista", m.name)} target="_blank" rel="noreferrer"><Button size="icon-sm" variant="outline" aria-label={x.full}><Maximize2 /></Button></a>
          <Button size="sm" variant="outline" onClick={() => cl.copy(cli)}><Terminal /> {cl.copied ? x.copied : "CLI"}</Button>
          <Button size="sm" variant="outline" onClick={() => pr.copy(buildPrompt(m, code, lang))}>{pr.copied ? <Check /> : <AiToolIcon />} {pr.copied ? x.copied : "Prompt"}</Button>
          <Button size="sm" onClick={() => cp.copy(code)}>{cp.copied ? x.copiedBang : x.copyCode}</Button>
        </div>
      </div>
      {view === "preview" ? (
        <div className="overflow-hidden rounded-xl border bg-muted/30">
          <iframe
            title={lm.title}
            src={frameSrc(m.name)}
            loading="lazy"
            className="mx-auto block h-[760px] bg-background transition-[width] duration-300"
            style={{ width: w }}
          />
        </div>
      ) : (
        <CodeBlock code={code} title={`components/${m.name}.tsx`} />
      )}
    </section>
  )
}

export function BlocksPage({ category }: { category?: string }) {
  const groups = byCategory(blockList, BLOCK_CATEGORIES)
  const active = category ? groups.find(([c]) => c.toLowerCase() === category) : undefined
  const shown = active ? [active] : groups
  const { lang, cat } = useI18n()
  const x = TX[lang]
  return (
    <div className="mx-auto max-w-[1400px] px-4 md:px-6">
      <section className="flex flex-col items-start gap-2 py-12 md:py-16">
        <Badge variant="secondary">{x.badge}</Badge>
        <h1 className="font-display text-4xl font-medium tracking-[-0.03em] md:text-6xl">{x.title}</h1>
        <p className="max-w-2xl text-lg text-foreground/80">
          {x.sub}
        </p>
      </section>
      <nav className="sticky top-14 z-30 -mx-1 mb-8 flex gap-1 overflow-x-auto bg-background/90 px-1 py-2 backdrop-blur">
        <a href={href("blocchi")} className={cn("rounded-full px-3 py-1 text-sm font-medium", !active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{x.all}</a>
        {groups.map(([c, l]) => (
          <a key={c} href={href("blocchi", c.toLowerCase())} className={cn("rounded-full px-3 py-1 text-sm font-medium", active?.[0] === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {cat(c)} <span className="opacity-60">{l.length}</span>
          </a>
        ))}
      </nav>
      {blockList.length === 0 && <p className="py-20 text-center text-muted-foreground">{x.soon}</p>}
      <div className="flex flex-col gap-16 pb-24">
        {shown.flatMap(([, list]) => list).map((m) => <BlockViewer key={m.name} m={m} />)}
      </div>
    </div>
  )
}

export function BlockFullView({ name }: { name: string }) {
  const Block = BlockOf(name)
  const { lang } = useI18n()
  if (!Block) return <p className="p-10 text-muted-foreground">{TX[lang].notFound}</p>
  return <Block />
}
