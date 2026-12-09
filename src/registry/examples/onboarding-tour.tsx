import { useRef, useState } from "react"
import { Bell, FolderKanban, Home, Inbox, Plus, Search, Settings, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { OnboardingTour, type TourStep } from "@/components/ui/onboarding-tour"

export default function OnboardingTourDemo() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState<string | null>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const newRef = useRef<HTMLButtonElement>(null)
  const bellRef = useRef<HTMLButtonElement>(null)

  const steps: TourStep[] = [
    {
      title: "Benvenuta in Atelier, Chiara",
      content: "In meno di un minuto ti mostriamo dove trovare tutto. Puoi usare le frecce ← → della tastiera.",
      media: (
        <div className="grid h-24 place-items-center bg-[radial-gradient(80%_120%_at_50%_0%,color-mix(in_oklch,var(--brand)_28%,transparent),transparent)] bg-muted/40">
          <Sparkles className="size-8 text-brand" />
        </div>
      ),
    },
    { target: searchRef, title: "Cerca ovunque", content: "Progetti, clienti e file in un unico campo. Premi ⌘K da qualsiasi pagina.", side: "bottom" },
    { target: navRef, title: "La tua navigazione", content: "Le sezioni principali sono sempre qui. Le puoi riordinare trascinandole.", side: "right" },
    { target: newRef, title: "Crea il primo progetto", content: "Parti da zero o da un modello: preventivo, sito web, campagna social.", side: "bottom" },
    { target: bellRef, title: "Resta aggiornata", content: "Approvazioni, commenti e scadenze arrivano qui. Configurale dalle impostazioni.", side: "left" },
  ]

  return (
    <div className="grid w-full max-w-2xl gap-3">
      <div className="overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="flex items-center gap-3 border-b border-border/70 px-4 py-3">
          <span className="grid size-7 place-items-center rounded-lg bg-brand font-display text-xs font-bold text-brand-foreground">A</span>
          <div ref={searchRef} className="flex h-8 flex-1 items-center gap-2 rounded-[9px] bg-muted/55 px-2.5 text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
            <Search className="size-3.5" /> Cerca…
            <kbd className="ml-auto font-mono text-[11px]">⌘K</kbd>
          </div>
          <button ref={bellRef} type="button" aria-label="Notifiche" className="relative grid size-8 place-items-center rounded-[9px] text-muted-foreground hover:bg-accent">
            <Bell className="size-4" />
            <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" />
          </button>
        </div>
        <div className="flex min-h-56">
          <nav ref={navRef} aria-label="Sezioni" className="hidden w-44 shrink-0 gap-0.5 border-r border-border/70 p-2 sm:grid sm:content-start">
            {[
              [Home, "Panoramica"],
              [FolderKanban, "Progetti"],
              [Inbox, "Richieste"],
              [Settings, "Impostazioni"],
            ].map(([Icon, label], i) => {
              const I = Icon as typeof Home
              return (
                <span key={label as string} className={`flex h-8 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium ${i === 0 ? "bg-accent text-foreground" : "text-muted-foreground"}`}>
                  <I className="size-4" /> {label as string}
                </span>
              )
            })}
          </nav>
          <div className="grid flex-1 content-start gap-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-[17px] font-semibold tracking-[-0.02em]">Panoramica</p>
                <p className="text-[13px] text-muted-foreground">Nessun progetto ancora</p>
              </div>
              <Button ref={newRef} size="sm" variant="brand">
                <Plus /> Nuovo progetto
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-muted/45 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => {
            setStep(0)
            setDone(null)
            setOpen(true)
          }}
        >
          <Sparkles /> Avvia il tour
        </Button>
        {done && <span role="status" className="text-[13px] text-muted-foreground">{done}</span>}
      </div>

      <OnboardingTour
        steps={steps}
        open={open}
        onOpenChange={setOpen}
        step={step}
        onStepChange={setStep}
        onComplete={() => setDone("Tour completato 🎉")}
        onSkip={(i) => setDone(`Tour saltato al passo ${i + 1}`)}
      />
    </div>
  )
}
