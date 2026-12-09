import { useState } from "react"
import { Code2, Eye, Maximize2, Monitor, Smartphone, Sparkles, Tablet, Terminal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { buildPrompt } from "./prompt"
import { BLOCK_CATEGORIES, BlockOf, blockList, byCategory, type Meta } from "./registry"
import { href } from "./router"
import { CodeBlock, useCopy } from "./shared"
import { sourceOf } from "./registry"

const frameSrc = (name: string) => `${location.pathname}${location.search}#/vista/${name}`

function BlockViewer({ m }: { m: Meta }) {
  const [view, setView] = useState<"preview" | "code">("preview")
  const [w, setW] = useState("100%")
  const code = sourceOf(m)
  const cp = useCopy()
  const pr = useCopy()
  const cl = useCopy()
  const cli = `npx shadcn@latest add ${SITE.registryUrl}/${m.name}.json`
  return (
    <section id={m.name} className="scroll-mt-20">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <a href={href("blocchi", "vista", m.name)} className="text-sm font-medium underline-offset-4 hover:underline">{m.title}</a>
        <span className="hidden text-sm text-muted-foreground lg:inline">— {m.description}</span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <div className="flex h-8 items-center rounded-md border p-0.5">
            <Button size="icon-sm" variant={view === "preview" ? "secondary" : "ghost"} className="size-6" aria-label="Anteprima" onClick={() => setView("preview")}><Eye /></Button>
            <Button size="icon-sm" variant={view === "code" ? "secondary" : "ghost"} className="size-6" aria-label="Codice" onClick={() => setView("code")}><Code2 /></Button>
          </div>
          <div className="hidden h-8 items-center rounded-md border p-0.5 md:flex">
            {[["100%", Monitor, "Desktop"], ["768px", Tablet, "Tablet"], ["390px", Smartphone, "Mobile"]].map(([v, Icon, l]) => {
              const I = Icon as typeof Monitor
              return <Button key={l as string} size="icon-sm" variant={w === v ? "secondary" : "ghost"} className="size-6" aria-label={l as string} onClick={() => { setW(v as string); setView("preview") }}><I /></Button>
            })}
          </div>
          <a href={href("blocchi", "vista", m.name)} target="_blank" rel="noreferrer"><Button size="icon-sm" variant="outline" aria-label="Apri a schermo intero"><Maximize2 /></Button></a>
          <Button size="sm" variant="outline" onClick={() => cl.copy(cli)}><Terminal /> {cl.copied ? "Copiato" : "CLI"}</Button>
          <Button size="sm" variant="outline" onClick={() => pr.copy(buildPrompt(m, code))}><Sparkles /> {pr.copied ? "Copiato" : "Prompt"}</Button>
          <Button size="sm" onClick={() => cp.copy(code)}>{cp.copied ? "Copiato!" : "Copia codice"}</Button>
        </div>
      </div>
      {view === "preview" ? (
        <div className="overflow-hidden rounded-xl border bg-muted/30">
          <iframe
            title={m.title}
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
  return (
    <div className="mx-auto max-w-[1400px] px-4 md:px-6">
      <section className="flex flex-col items-start gap-2 py-12 md:py-16">
        <Badge variant="secondary">Blocchi</Badge>
        <h1 className="text-4xl font-semibold tracking-tighter md:text-5xl">Schermate pronte, fatte bene</h1>
        <p className="max-w-2xl text-lg text-foreground/80">
          Dashboard, login, pagine marketing: blocchi completi costruiti con i componenti. Copia il codice o il prompt e personalizza.
        </p>
      </section>
      <nav className="sticky top-14 z-30 -mx-1 mb-8 flex gap-1 overflow-x-auto bg-background/90 px-1 py-2 backdrop-blur">
        <a href={href("blocchi")} className={cn("rounded-full px-3 py-1 text-sm font-medium", !active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>Tutti</a>
        {groups.map(([c, l]) => (
          <a key={c} href={href("blocchi", c.toLowerCase())} className={cn("rounded-full px-3 py-1 text-sm font-medium", active?.[0] === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
            {c} <span className="opacity-60">{l.length}</span>
          </a>
        ))}
      </nav>
      {blockList.length === 0 && <p className="py-20 text-center text-muted-foreground">I blocchi sono in arrivo.</p>}
      <div className="flex flex-col gap-16 pb-24">
        {shown.flatMap(([, list]) => list).map((m) => <BlockViewer key={m.name} m={m} />)}
      </div>
    </div>
  )
}

export function BlockFullView({ name }: { name: string }) {
  const Block = BlockOf(name)
  if (!Block) return <p className="p-10 text-muted-foreground">Blocco non trovato.</p>
  return <Block />
}
