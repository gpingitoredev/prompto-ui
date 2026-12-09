import { ArrowRight, Check, Code2, Copy, Heart, Sparkles, Terminal, Wand2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { href } from "./router"
import { HomeExamples } from "./home-examples"
import { components, blockList } from "./registry"
import { SITE } from "./config"
import { GithubIcon, Mark, useCopy } from "./shared"
import { useT } from "./i18n"
import { HeroStage } from "./hero-showcase"
import { Intro, useIntroActive } from "./intro"
import { BrandIcon, STACK_LOGOS } from "./brand-logos"
import { LogoTicker } from "./logo-ticker"

const INSTALL = `npx shadcn@latest add ${SITE.registryUrl}/button.json`

export function Home() {
  return (
    <div className="flex flex-col">
      <Intro />
      <Hero />
      <ThreeWays />
      <Showcase />
      <PromptSection />
      <OpenSource />
    </div>
  )
}

/* ─────────────── Hero: bianca in tema chiaro, notte viola in tema scuro ─────────────── */
function Hero() {
  const t = useT().home
  const introActive = useIntroActive()
  // Entrata a cascata quando l'intro si apre (o subito, se l'intro non c'è).
  const enter = (i: number): React.CSSProperties => ({
    opacity: introActive ? 0 : 1,
    transform: introActive ? "translateY(28px)" : "none",
    filter: introActive ? "blur(8px)" : "none",
    transition: "opacity 900ms cubic-bezier(.16,1,.3,1), transform 900ms cubic-bezier(.16,1,.3,1), filter 900ms cubic-bezier(.16,1,.3,1)",
    transitionDelay: `${120 + i * 90}ms`,
  })
  return (
    <section className="prompto-hero relative isolate overflow-hidden border-b">
      <div className="prompto-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pt-20 text-center md:pt-24">
        <a
          href={href("docs", "esplora")}
          style={enter(0)}
          className="group mb-8 inline-flex max-w-full items-center gap-2 rounded-full border text-[13px] sm:text-sm bg-background/60 py-1 pr-3 pl-1 text-foreground/80 shadow-xs backdrop-blur transition-colors hover:bg-background dark:border-white/10 dark:bg-white/5 dark:shadow-none dark:hover:bg-white/10"
        >
          <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-brand-foreground">{t.badgeNew}</span>
          <span className="truncate">{t.badge}</span>
          <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </a>

        <h1 style={enter(1)} className="font-display text-[44px] leading-[1.02] font-medium tracking-[-0.035em] text-balance md:text-7xl lg:text-[84px]">
          <span className="text-silver">{t.h1a}</span>
          <br />
          <span className="text-silver">{t.h1b}</span>
          <span className="text-brand">{t.h1c}</span>
          <span className="text-silver">.</span>
        </h1>

        <p style={enter(2)} className="mt-6 max-w-2xl text-base text-balance text-muted-foreground md:text-lg">{t.sub}</p>

        <div style={enter(2)} className="mt-5">
          <LogoTicker label={t.connects} />
        </div>

        <div style={enter(3)} className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <a href={href("docs", "esplora")}>
            <Button size="lg" className="h-11 rounded-full bg-brand px-6 text-brand-foreground shadow-[0_8px_30px_-6px] shadow-brand/60 hover:bg-brand/90">
              {t.ctaPrimary} <ArrowRight />
            </Button>
          </a>
          <a href={href("docs", "installazione")}>
            <Button size="lg" variant="ghost" className="h-11 rounded-full px-6 dark:hover:bg-white/10">
              {t.ctaSecondary}
            </Button>
          </a>
        </div>

        <div style={enter(4)} className="flex w-full justify-center"><InstallPill label={t.copyInstall} /></div>

        <p style={enter(4)} className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {[
            [String(components.length), t.statComponents],
            [String(blockList.length), t.statBlocks],
            ["0 €", t.statFree],
          ].map(([n, l], i) => (
            <span key={l} className="flex items-center gap-3">
              {i > 0 && <span className="size-1 rounded-full bg-foreground/20" />}
              <span><strong className="font-display font-semibold text-foreground">{n}</strong> {l}</span>
            </span>
          ))}
        </p>
      </div>
      <div style={enter(5)} className="mx-auto mt-14 flex max-w-6xl flex-col items-center gap-6 px-4">
        <p className="text-xs font-medium text-muted-foreground">{t.worksWith}</p>
        <ul className="flex max-w-[720px] flex-wrap items-center justify-center gap-x-9 gap-y-4 sm:gap-x-10">
          {STACK_LOGOS.map((logo) => (
            <li key={logo.id}>
              <span className="group/logo flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-foreground/55 transition-colors duration-200 hover:text-foreground">
                <BrandIcon
                  logo={logo}
                  colored
                  className="size-[22px] opacity-80 grayscale-[35%] transition-[opacity,filter,transform] duration-200 group-hover/logo:opacity-100 group-hover/logo:grayscale-0 motion-safe:group-hover/logo:-translate-y-0.5"
                />
                {logo.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div style={enter(6)}>
        <HeroStage />
      </div>
    </section>
  )
}

function InstallPill({ label }: { label: string }) {
  const { copied, copy } = useCopy()
  return (
    <button
      onClick={() => copy(INSTALL)}
      className="mt-6 flex w-full max-w-[min(100%,calc(100vw-2rem))] min-w-0 cursor-pointer items-center gap-3 rounded-xl border sm:w-auto bg-background/70 px-4 py-2.5 font-mono text-xs text-muted-foreground shadow-xs backdrop-blur transition-colors hover:border-foreground/20 sm:text-[13px] dark:border-white/10 dark:bg-black/40 dark:shadow-none dark:hover:border-white/20"
      aria-label={label}
    >
      <span className="text-brand">$</span>
      <span className="truncate">{INSTALL}</span>
      {copied ? <Check className="size-4 shrink-0 text-success" /> : <Copy className="size-4 shrink-0 opacity-50" />}
    </button>
  )
}


/* ─────────────── Tre modi ─────────────── */
function SectionTitle({ eyebrow, title, desc, center }: { eyebrow: string; title: React.ReactNode; desc?: string; center?: boolean }) {
  return (
    <div className={cn("flex max-w-2xl flex-col gap-3", center && "mx-auto items-center text-center")}>
      <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">{eyebrow}</p>
      <h2 className="font-display text-3xl leading-tight font-medium tracking-[-0.025em] text-balance md:text-5xl">{title}</h2>
      {desc && <p className="text-base text-balance text-muted-foreground md:text-lg">{desc}</p>}
    </div>
  )
}

function ThreeWays() {
  const t = useT().home
  const visuals = [
    <div key="code" className="font-mono text-[11px] leading-5 text-muted-foreground">
      <p><span className="text-brand">export function</span> <span className="text-foreground">Button</span>() {"{"}</p>
      <p className="pl-4">return &lt;<span className="text-foreground">button</span> …/&gt;</p>
      <p>{"}"}</p>
    </div>,
    <div key="prompt" className="flex flex-col gap-1.5 text-[11px]">
      <span className="w-fit rounded-md bg-brand/12 px-2 py-1 text-brand">{t.wayPromptA}</span>
      <span className="w-fit rounded-md bg-muted px-2 py-1 text-muted-foreground">{t.wayPromptB}</span>
    </div>,
    <div key="cli" className="font-mono text-[11px] leading-5 text-muted-foreground">
      <p><span className="text-brand">$</span> npx shadcn add …/button</p>
      <p className="text-success">✓ components/ui/button.tsx</p>
    </div>,
  ]
  const icons = [Code2, Sparkles, Terminal]
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-24 md:py-32">
      <SectionTitle
        eyebrow={t.howEyebrow}
        title={<>{t.howTitle1}<br className="hidden md:block" /> {t.howTitle2}</>}
        desc={t.howDesc}
      />
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {t.ways.map((w, i) => {
          const Icon = icons[i]
          return (
            <div key={w.title} className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-6 transition-shadow hover:shadow-[0_20px_60px_-25px] hover:shadow-brand/40">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-foreground text-background">
                  <Icon className="size-5" />
                </span>
                <span className="font-display text-sm text-muted-foreground/60">0{i + 1}</span>
              </div>
              <h3 className="mt-6 font-display text-xl font-medium tracking-tight">{w.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{w.desc}</p>
              <div className="prompto-dots mt-6 rounded-xl border bg-background/60 p-4">{visuals[i]}</div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ─────────────── Vetrina ─────────────── */
function Showcase() {
  const t = useT().home
  return (
    <section className="border-y bg-muted/30">
      <div className="mx-auto max-w-[1400px] px-4 py-24 md:px-6 md:py-32">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle eyebrow={t.showEyebrow} title={t.showTitle} desc={t.showDesc} />
          <a href={href("docs", "esplora")} className="shrink-0">
            <Button variant="outline" className="rounded-full">{t.showCta} <ArrowRight /></Button>
          </a>
        </div>
        <HomeExamples />
      </div>
    </section>
  )
}

/* ─────────────── Il prompt ─────────────── */
function PromptSection() {
  const t = useT().home
  const s = t.promptSample
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-24 md:grid-cols-2 md:py-32">
      <div>
        <SectionTitle eyebrow={t.promptEyebrow} title={t.promptTitle} desc={t.promptDesc} />
        <ul className="mt-8 flex flex-col gap-3 text-sm">
          {t.promptBullets.map((b) => (
            <li key={b} className="flex items-center gap-3">
              <span className="flex size-5 items-center justify-center rounded-full bg-brand/15 text-brand"><Check className="size-3" /></span>
              {b}
            </li>
          ))}
        </ul>
      </div>
      <div className="dark relative overflow-hidden rounded-3xl border border-white/10 p-1.5 text-foreground prompto-night shadow-2xl shadow-brand/20">
        <div className="rounded-[20px] border border-white/10 bg-black/50 backdrop-blur">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-white/80">
              <Wand2 className="size-4 text-brand" /> {t.promptCard}
            </div>
            <span className="rounded-md bg-brand px-2 py-1 text-[11px] font-medium text-white">{t.copied}</span>
          </div>
          <pre className="overflow-hidden p-5 font-mono text-[12px] leading-6 whitespace-pre-wrap text-white/70">
            {s.intro}<span className="text-white">Button</span>.{"\n\n"}
            <span className="text-brand">{s.variants}</span>{"\n"}default · secondary · outline · ghost · destructive · link{"\n\n"}
            <span className="text-brand">{s.sizes}</span>{"\n"}sm · default · lg · icon{"\n\n"}
            <span className="text-brand">{s.a11y}</span>{"\n"}{s.a11yLine}{"\n\n"}
            <span className="text-brand">{s.stack}</span>{"\n"}<span className="text-white">Vue 3 + UnoCSS</span>{s.yourChoice}
          </pre>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Open source ─────────────── */
function OpenSource() {
  const t = useT().home
  return (
    <section className="px-4 pb-24">
      <div className="dark relative isolate mx-auto max-w-6xl overflow-hidden rounded-[32px] border border-white/10 px-6 py-20 text-center text-foreground prompto-night md:py-28">
        <div className="prompto-grid pointer-events-none absolute inset-0 -z-10" />
        <Mark className="mx-auto h-12 w-[52px] text-white" />
        <h2 className="mx-auto mt-8 max-w-3xl font-display text-4xl leading-tight font-medium tracking-[-0.03em] text-balance md:text-6xl">
          <span className="text-silver">{t.ossTitle1}</span>
          <br />
          <span className="text-silver">{t.ossTitle2}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-balance text-white/60">{t.ossDesc}</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href={SITE.repo} target="_blank" rel="noreferrer">
            <Button size="lg" className="h-11 rounded-full bg-white px-6 text-black hover:bg-white/90">
              <GithubIcon className="size-4" /> {t.ossStar}
            </Button>
          </a>
          <a href={SITE.sponsor} target="_blank" rel="noreferrer">
            <Button size="lg" variant="ghost" className="h-11 rounded-full px-6 text-white hover:bg-white/10 hover:text-white">
              <Heart className="fill-current text-brand" /> {t.ossSponsor}
            </Button>
          </a>
        </div>
      </div>
    </section>
  )
}
