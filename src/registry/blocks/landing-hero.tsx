import * as React from "react"
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  Circle,
  FolderKanban,
  Inbox,
  LayoutGrid,
  Menu,
  Play,
  Plus,
  Search,
  Settings,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarGroup } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const nav = ["Prodotto", "Soluzioni", "Prezzi", "Clienti", "Risorse"]

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true">
          <path d="M5 12a7 7 0 0 1 14 0" />
          <path d="M9 12a3 3 0 0 1 6 0" />
          <circle cx="12" cy="17" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </span>
      Orbita
    </a>
  )
}

function Navbar() {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/70 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <div className="flex items-center gap-10">
          <Logo />
          <nav aria-label="Principale" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item}>
                  <a href="#" className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost" size="sm">
            Accedi
          </Button>
          <Button size="sm">Inizia gratis</Button>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={open ? "Chiudi menu" : "Apri menu"}
          aria-expanded={open}
          aria-controls="hero-mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav id="hero-mobile-nav" aria-label="Principale" className="animate-in border-b bg-background px-4 pb-6 md:hidden">
          <ul className="grid gap-1 py-2">
            {nav.map((item) => (
              <li key={item}>
                <a href="#" className="block rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent">
                  {item}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-2 grid gap-2">
            <Button variant="outline">Accedi</Button>
            <Button>Inizia gratis</Button>
          </div>
        </nav>
      )}
    </header>
  )
}

const tasks = [
  { title: "Rivedere il brief della campagna autunnale", tag: "Marketing", done: true, who: "LC" },
  { title: "Preparare i mockup della nuova home", tag: "Design", done: false, who: "AF" },
  { title: "Integrare i pagamenti con Satispay", tag: "Sviluppo", done: false, who: "MR" },
  { title: "Inviare il report trimestrale ai soci", tag: "Finanza", done: false, who: "SM" },
]

const sidebarItems = [
  { icon: Inbox, label: "In arrivo", count: "4" },
  { icon: LayoutGrid, label: "Panoramica", count: "" },
  { icon: FolderKanban, label: "Progetti", count: "" },
  { icon: CalendarDays, label: "Calendario", count: "" },
  { icon: BarChart3, label: "Report", count: "" },
]

const bars = [38, 52, 44, 68, 59, 81, 74, 92, 70, 88, 96, 84]

/** Finta applicazione costruita solo con markup e token del tema. */
function ProductMockup() {
  return (
    <div className="relative mx-auto mt-16 max-w-5xl sm:mt-20">
      <div aria-hidden="true" className="absolute -inset-x-10 -top-10 bottom-0 -z-10 rounded-[3rem] bg-gradient-to-b from-primary/10 to-transparent blur-3xl" />
      <div className="rounded-2xl border bg-muted/50 p-1.5 shadow-2xl shadow-black/10 ring-1 ring-black/[0.02] sm:p-2 dark:shadow-black/40">
        <div role="img" aria-label="Anteprima dell'app Orbita: elenco attività e grafico di avanzamento" className="overflow-hidden rounded-xl border bg-background">
          {/* Barra della finestra */}
          <div className="flex h-10 items-center gap-3 border-b px-4">
            <div className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
              <span className="size-2.5 rounded-full bg-border" />
            </div>
            <div className="mx-auto flex h-6 w-full max-w-xs items-center gap-2 rounded-md bg-muted px-2.5 text-[11px] text-muted-foreground">
              <Search className="size-3" />
              app.orbita.it/progetti
            </div>
            <div className="w-10" />
          </div>
          <div className="flex h-[22rem] sm:h-[26rem]">
            {/* Sidebar */}
            <aside className="hidden w-52 shrink-0 flex-col gap-1 border-r bg-muted/30 p-3 text-xs md:flex">
              <div className="mb-3 flex items-center gap-2 px-2 py-1 font-medium">
                <span className="size-5 rounded bg-gradient-to-br from-chart-1 to-chart-2" />
                Studio Conti
              </div>
              {sidebarItems.map(({ icon: Icon, label, count }, i) => (
                <div
                  key={label}
                  className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground", i === 2 && "bg-background font-medium text-foreground shadow-xs dark:bg-accent")}
                >
                  <Icon className="size-3.5" />
                  {label}
                  {count && <span className="ml-auto rounded bg-primary px-1.5 text-[10px] text-primary-foreground">{count}</span>}
                </div>
              ))}
              <div className="mt-auto flex items-center gap-2 px-2 py-1.5 text-muted-foreground">
                <Settings className="size-3.5" />
                Impostazioni
              </div>
            </aside>
            {/* Contenuto */}
            <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">Progetti / Q4</p>
                  <p className="truncate text-sm font-semibold">Lancio sito e‑commerce</p>
                </div>
                <div className="flex items-center gap-2">
                  <AvatarGroup className="hidden sm:flex">
                    {["LC", "AF", "MR"].map((i) => (
                      <Avatar key={i} fallback={i} className="size-6 [&_span]:text-[9px]" />
                    ))}
                  </AvatarGroup>
                  <span className="flex size-7 items-center justify-center rounded-md border text-muted-foreground">
                    <Bell className="size-3.5" />
                  </span>
                  <span className="flex h-7 items-center gap-1 rounded-md bg-primary px-2.5 text-[11px] font-medium text-primary-foreground">
                    <Plus className="size-3" />
                    Nuova
                  </span>
                </div>
              </div>
              <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div className="flex min-h-0 min-w-0 flex-col rounded-lg border">
                  <div className="flex items-center justify-between border-b px-3 py-2 text-[11px] text-muted-foreground">
                    <span>Attività · 4</span>
                    <span>Scadenza</span>
                  </div>
                  <ul className="divide-y">
                    {tasks.map((t, i) => (
                      <li key={t.title} className="flex items-center gap-2.5 px-3 py-2.5 text-xs">
                        {t.done ? <CheckCircle2 className="size-4 shrink-0 text-success" /> : <Circle className="size-4 shrink-0 text-muted-foreground/60" />}
                        <span className={cn("min-w-0 flex-1 truncate", t.done && "text-muted-foreground line-through")}>{t.title}</span>
                        <span className="hidden rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">{t.tag}</span>
                        <span className="w-10 shrink-0 text-right text-[10px] text-muted-foreground tabular-nums">{12 + i * 3} nov</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="hidden flex-col rounded-lg border p-3 lg:flex">
                  <p className="text-[11px] text-muted-foreground">Avanzamento settimanale</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">
                    78% <span className="text-xs font-medium text-success">+12%</span>
                  </p>
                  <div className="mt-auto flex h-28 items-end gap-1.5">
                    {bars.map((h, i) => (
                      <span key={i} className={cn("flex-1 rounded-sm", i === bars.length - 2 ? "bg-primary" : "bg-primary/15")} style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Loghi clienti generici disegnati in SVG (aziende fittizie). */
const logos: { name: string; mark: React.ReactNode }[] = [
  { name: "Levante", mark: <path d="M2 14 8 4l6 10H2Z" /> },
  { name: "Quadra", mark: <rect x="2" y="3" width="12" height="12" rx="3" /> },
  { name: "Nordica", mark: <circle cx="8" cy="9" r="6" /> },
  { name: "Ferrovia", mark: <path d="M2 4h12v3H2zM2 11h12v3H2z" /> },
  { name: "Altavia", mark: <path d="M8 2 15 9 8 16 1 9Z" /> },
  { name: "Brezza", mark: <path d="M2 9a6 6 0 0 1 12 0H2Z" /> },
]

function ClientLogos() {
  return (
    <div className="mx-auto mt-20 max-w-5xl sm:mt-24">
      <p className="text-center text-sm text-muted-foreground">Scelto da oltre 12.000 team in tutta Europa</p>
      <ul className="mt-8 grid grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {logos.map((l) => (
          <li key={l.name} className="flex items-center justify-center gap-2 text-muted-foreground/80 transition-colors hover:text-foreground">
            <svg viewBox="0 0 16 18" className="size-5" fill="currentColor" aria-hidden="true">
              {l.mark}
            </svg>
            <span className="text-lg font-semibold tracking-tight">{l.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function LandingHero() {
  return (
    <div className="relative min-h-svh overflow-x-clip bg-background">
      {/* Sfondo: griglia sfumata */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[42rem] [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
      />
      <Navbar />
      <main className="relative px-4 pt-16 pb-24 sm:px-6 sm:pt-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <a href="#" className="group inline-flex items-center gap-2 rounded-full border bg-background/80 py-1 pr-3 pl-1 text-xs shadow-xs backdrop-blur transition-colors hover:bg-accent dark:bg-input/30">
            <Badge className="rounded-full">Novità</Badge>
            <span className="text-muted-foreground group-hover:text-foreground">Orbita AI ora scrive i tuoi report settimanali</span>
            <ArrowRight className="size-3 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </a>
          <h1 className="mt-8 text-4xl font-semibold tracking-tighter text-balance sm:text-5xl md:text-6xl lg:text-7xl">
            Progetti chiari, team allineati, scadenze rispettate.
          </h1>
          <p className="mt-6 max-w-xl text-base text-balance text-muted-foreground sm:text-lg">
            Orbita riunisce attività, documenti e conversazioni in un unico spazio di lavoro. Meno riunioni, meno email, più lavoro fatto bene.
          </p>
          <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Button size="lg" className="w-full sm:w-auto">
              Inizia gratis
              <ArrowRight />
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              <Play className="fill-current" />
              Guarda la demo (2 min)
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Gratis fino a 5 persone · Nessuna carta di credito richiesta</p>
        </div>
        <ProductMockup />
        <ClientLogos />
      </main>
    </div>
  )
}
