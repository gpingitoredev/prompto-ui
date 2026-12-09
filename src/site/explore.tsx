import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { ArrowUpRight, Check, Code2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { buildPrompt } from "./prompt"
import { ExampleOf, UI_CATEGORIES, components, sourceOf, type Meta } from "./registry"
import { href } from "./router"
import { useCopy } from "./shared"
import { useI18n } from "./i18n"
import { AiToolIcon } from "./ai-tool-icon"

/** Galleria con l'anteprima dal vivo di ogni componente, filtrabile per categoria e testo. */
export function Explore() {
  const { t: dict, cat: catLabel, meta } = useI18n()
  const t = dict.explore
  const [query, setQuery] = useState("")
  const [cat, setCat] = useState("*")

  const cats = useMemo(() => {
    const present = new Set(components.map((c) => c.category))
    return ["*", ...UI_CATEGORIES.filter((c) => present.has(c)), ...[...present].filter((c) => !UI_CATEGORIES.includes(c))]
  }, [])

  const list = components.filter((m) => {
    const q = query.trim().toLowerCase()
    const okCat = cat === "*" || m.category === cat
    const x = meta(m)
    const okQ = !q || x.title.toLowerCase().includes(q) || x.description.toLowerCase().includes(q) || m.name.includes(q)
    return okCat && okQ
  })

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">{t.eyebrow}</p>
        <h1 className="font-display text-3xl font-medium tracking-[-0.025em] md:text-4xl">{t.title}</h1>
        <p className="max-w-2xl text-base text-balance text-muted-foreground">{t.desc}</p>
      </div>

      <div className="sticky top-14 z-10 -mx-1 mt-8 flex flex-col gap-3 bg-background/85 px-1 py-3 backdrop-blur md:flex-row md:items-center">
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search}
            aria-label={t.search}
            className="h-9 w-full rounded-full border bg-background pr-3 pl-9 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t.categories}>
          {cats.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "h-8 cursor-pointer rounded-full border px-3 text-sm transition-colors",
                cat === c ? "border-foreground bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {c === "*" ? t.all : catLabel(c)}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground md:ml-auto">{t.count(list.length)}</p>
      </div>

      {list.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {list.map((m) => <ExploreCard key={m.name} m={m} />)}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground">
          {t.empty(query)}
        </div>
      )}
    </div>
  )
}

function ExploreCard({ m }: { m: Meta }) {
  const { t: dict, cat, meta, lang } = useI18n()
  const t = dict.explore
  const x = meta(m)
  const Example = ExampleOf(m.name)
  const copyCode = useCopy()
  const copyPrompt = useCopy()
  const code = sourceOf(m)

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-[0_24px_60px_-30px] hover:shadow-brand/50">
      <div className="prompto-dots relative flex h-72 items-center justify-center overflow-hidden border-b bg-background p-6">
        {Example ? (
          <FitPreview>
            <Example />
          </FitPreview>
        ) : (
          <p className="text-sm text-muted-foreground">{t.soon}</p>
        )}
        {m.new && (
          <span className="absolute top-3 left-3 rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium text-brand-foreground">{t.isNew}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <a href={href("componenti", m.name)} className="font-display text-lg font-medium tracking-tight hover:underline hover:underline-offset-4">
              {x.title}
            </a>
            <p className="text-xs text-muted-foreground">{cat(m.category)}</p>
          </div>
          <a href={href("componenti", m.name)} aria-label={t.open(x.title)}>
            <Button variant="ghost" size="icon-sm"><ArrowUpRight /></Button>
          </a>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">{x.description}</p>
        <div className="mt-auto flex gap-2 pt-2">
          <Button size="sm" variant="outline" className="flex-1" onClick={() => copyCode.copy(code)}>
            {copyCode.copied ? <Check /> : <Code2 />} {copyCode.copied ? t.copied : t.code}
          </Button>
          <Button size="sm" className="flex-1 bg-brand text-brand-foreground hover:bg-brand/90" onClick={() => copyPrompt.copy(buildPrompt(m, code, lang))}>
            {copyPrompt.copied ? <Check /> : <AiToolIcon />} {copyPrompt.copied ? t.copied : t.prompt}
          </Button>
        </div>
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
