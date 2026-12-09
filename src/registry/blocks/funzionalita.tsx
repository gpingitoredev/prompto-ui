import * as React from "react"
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  FileText,
  GitBranch,
  Lock,
  Mail,
  MessageSquare,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

function BentoCard({
  className,
  illustration,
  icon: Icon,
  title,
  description,
}: {
  className?: string
  illustration: React.ReactNode
  icon: typeof Zap
  title: string
  description: string
}) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs transition-shadow duration-300 hover:shadow-md",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="relative flex min-h-48 flex-1 items-center justify-center overflow-hidden bg-muted/40 p-6 [mask-image:linear-gradient(to_bottom,black_80%,transparent)] dark:bg-muted/20"
      >
        <div className="absolute inset-0 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] opacity-70" />
        <div className="relative w-full transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">{illustration}</div>
      </div>
      <div className="flex flex-col gap-2 p-6">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Icon className="size-4 text-muted-foreground" />
          {title}
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </article>
  )
}

/* ───────── Mini illustrazioni in markup ───────── */

function AutomationIllustration() {
  const step = "flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-xs shadow-xs dark:bg-card"
  return (
    <div className="mx-auto grid max-w-md gap-0">
      <div className={step}>
        <span className="flex size-7 items-center justify-center rounded-md bg-chart-1/15 text-chart-1">
          <Mail className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Quando</p>
          <p className="truncate font-medium">Arriva una email da un cliente</p>
        </div>
      </div>
      <div className="ml-6 h-5 w-px bg-border" />
      <div className={step}>
        <span className="flex size-7 items-center justify-center rounded-md bg-chart-2/15 text-chart-2">
          <GitBranch className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Se</p>
          <p className="truncate font-medium">L'oggetto contiene “preventivo”</p>
        </div>
      </div>
      <div className="ml-6 h-5 w-px bg-border" />
      <div className={cn(step, "ring-2 ring-primary/15")}>
        <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Zap className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Allora</p>
          <p className="truncate font-medium">Crea un'attività e assegnala a Sara</p>
        </div>
        <Check className="size-4 text-success" />
      </div>
    </div>
  )
}

function AiIllustration() {
  return (
    <div className="mx-auto flex max-w-xs flex-col gap-2.5 text-xs">
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">Riassumi l'avanzamento del progetto Q4</div>
      <div className="flex gap-2">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-chart-4 to-chart-1 text-white">
          <Sparkles className="size-3" />
        </span>
        <div className="rounded-2xl rounded-tl-sm border bg-background px-3 py-2 shadow-xs dark:bg-card">
          <p>Il progetto è al <strong>78%</strong>. Due attività sono in ritardo:</p>
          <ul className="mt-1.5 grid gap-1 text-muted-foreground">
            <li>• Mockup home (2 giorni)</li>
            <li>• Integrazione pagamenti</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function IntegrationsIllustration() {
  const items = [Calendar, Mail, MessageSquare, FileText, Bell, Workflow]
  return (
    <div className="relative mx-auto flex size-44 items-center justify-center">
      <div className="absolute inset-0 rounded-full border border-dashed" />
      <div className="absolute inset-7 rounded-full border" />
      <span className="relative z-10 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
          <path d="M5 12a7 7 0 0 1 14 0" />
          <path d="M9 12a3 3 0 0 1 6 0" />
          <circle cx="12" cy="17" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {items.map((Icon, i) => {
        const angle = (i / items.length) * Math.PI * 2 - Math.PI / 2
        return (
          <span
            key={i}
            className="absolute flex size-9 items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-xs dark:bg-card"
            style={{ left: `calc(50% + ${Math.cos(angle) * 88}px - 18px)`, top: `calc(50% + ${Math.sin(angle) * 88}px - 18px)` }}
          >
            <Icon className="size-4" />
          </span>
        )
      })}
    </div>
  )
}

function ReportIllustration() {
  const points = [20, 34, 28, 46, 40, 58, 52, 72, 66, 84]
  const w = 240
  const h = 100
  const path = points.map((p, i) => `${(i / (points.length - 1)) * w},${h - p}`).join(" L")
  return (
    <div className="mx-auto max-w-xs rounded-xl border bg-background p-4 shadow-xs dark:bg-card">
      <div className="flex items-baseline justify-between">
        <p className="text-xs text-muted-foreground">Attività completate</p>
        <span className="text-[10px] font-medium text-success">+24%</span>
      </div>
      <p className="mt-0.5 text-lg font-semibold tabular-nums">1.284</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 h-20 w-full overflow-visible text-primary" preserveAspectRatio="none">
        <defs>
          <linearGradient id="bento-report-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M${path} L${w},${h} L0,${h} Z`} fill="url(#bento-report-fill)" />
        <path d={`M${path}`} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

function SecurityIllustration() {
  return (
    <div className="mx-auto flex max-w-xs flex-col items-center gap-4">
      <span className="relative flex size-16 items-center justify-center rounded-2xl border bg-background shadow-sm dark:bg-card">
        <ShieldCheck className="size-7" />
        <span className="absolute -right-1.5 -bottom-1.5 flex size-6 items-center justify-center rounded-full bg-success text-white ring-4 ring-muted/40">
          <Lock className="size-3" />
        </span>
      </span>
      <div className="flex flex-wrap justify-center gap-1.5">
        {["GDPR", "ISO 27001", "SOC 2", "SSO"].map((t) => (
          <Badge key={t} variant="outline" className="bg-background dark:bg-card">
            <Check className="text-success" />
            {t}
          </Badge>
        ))}
      </div>
    </div>
  )
}

function CollaborationIllustration() {
  return (
    <div className="relative mx-auto max-w-sm">
      <div className="rounded-xl border bg-background p-4 text-xs shadow-xs dark:bg-card">
        <p className="font-medium">Brief campagna “Autunno a Torino”</p>
        <div className="mt-3 grid gap-2">
          <div className="h-2 w-full rounded-full bg-muted" />
          <div className="relative h-2 w-4/5 rounded-full bg-muted">
            <span className="absolute inset-y-0 left-1/3 w-1/3 rounded-full bg-chart-2/40" />
          </div>
          <div className="h-2 w-3/5 rounded-full bg-muted" />
        </div>
      </div>
      <div className="absolute top-8 left-[58%] flex items-start gap-0.5">
        <MousePointer2 className="size-4 fill-chart-2 text-chart-2" />
        <span className="mt-3 rounded-md bg-chart-2 px-1.5 py-0.5 text-[10px] font-medium text-white">Sara</span>
      </div>
      <div className="absolute -bottom-3 left-[18%] flex items-start gap-0.5">
        <MousePointer2 className="size-4 fill-chart-1 text-chart-1" />
        <span className="mt-3 rounded-md bg-chart-1 px-1.5 py-0.5 text-[10px] font-medium text-white">Luca</span>
      </div>
    </div>
  )
}

function CommentsIllustration() {
  return (
    <div className="mx-auto grid max-w-sm gap-2.5 text-xs">
      {[
        { i: "AF", n: "Alessandro", t: "Ho caricato la versione finale del logo", time: "2 min fa" },
        { i: "SM", n: "Silvia", t: "Perfetto, la mando in stampa domattina.", time: "ora" },
      ].map((c) => (
        <div key={c.n} className="flex gap-2.5 rounded-xl border bg-background p-3 shadow-xs dark:bg-card">
          <Avatar fallback={c.i} className="size-7 [&_span]:text-[10px]" />
          <div className="min-w-0">
            <p>
              <span className="font-medium">{c.n}</span> <span className="text-muted-foreground">· {c.time}</span>
            </p>
            <p className="mt-0.5 text-muted-foreground">{c.t}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Funzionalita() {
  return (
    <div className="min-h-svh bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <Badge variant="outline" className="rounded-full px-3 py-1">
              Funzionalità
            </Badge>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Tutto quello che serve al tuo team, in un solo posto.</h1>
            <p className="mt-4 text-base text-balance text-muted-foreground sm:text-lg">
              Dalle automazioni ai report, Orbita sostituisce cinque strumenti diversi e ti restituisce ore di lavoro ogni settimana.
            </p>
          </div>
          <Button variant="outline" className="w-fit shrink-0">
            Tutte le funzionalità
            <ArrowRight />
          </Button>
        </div>

        <div className="mt-12 grid gap-4 sm:mt-16 md:grid-cols-2 lg:grid-cols-6">
          <BentoCard
            className="md:col-span-2 lg:col-span-4"
            icon={Workflow}
            title="Automazioni senza codice"
            description="Collega eventi, condizioni e azioni con un editor visuale. Le attività ripetitive si fanno da sole, tu ti concentri sul resto."
            illustration={<AutomationIllustration />}
          />
          <BentoCard
            className="lg:col-span-2"
            icon={Sparkles}
            title="Orbita AI"
            description="Chiedi un riepilogo, una bozza o le priorità del giorno: l'assistente conosce i tuoi progetti."
            illustration={<AiIllustration />}
          />
          <BentoCard
            className="lg:col-span-2"
            icon={Zap}
            title="Oltre 120 integrazioni"
            description="Calendario, email, chat e documenti restano sincronizzati in tempo reale."
            illustration={<IntegrationsIllustration />}
          />
          <BentoCard
            className="lg:col-span-2"
            icon={FileText}
            title="Report che si leggono"
            description="Dashboard chiare, condivisibili con un link ed esportabili in PDF."
            illustration={<ReportIllustration />}
          />
          <BentoCard
            className="lg:col-span-2"
            icon={ShieldCheck}
            title="Sicurezza di livello enterprise"
            description="Crittografia, SSO e dati ospitati in Unione Europea."
            illustration={<SecurityIllustration />}
          />
          <BentoCard
            className="md:col-span-2 lg:col-span-3"
            icon={MousePointer2}
            title="Collaborazione in tempo reale"
            description="Scrivi e modifica documenti insieme ai colleghi, vedendo chi sta lavorando e dove."
            illustration={<CollaborationIllustration />}
          />
          <BentoCard
            className="md:col-span-2 lg:col-span-3"
            icon={MessageSquare}
            title="Conversazioni nel contesto"
            description="Commenti, menzioni e approvazioni accanto al lavoro, non sepolti nelle email."
            illustration={<CommentsIllustration />}
          />
        </div>
      </div>
    </div>
  )
}
