import { useState } from "react"
import { ArrowLeft, ArrowRight, PartyPopper } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Stepper } from "@/components/ui/stepper"
import { cn } from "@/lib/utils"

const steps = [
  { title: "Spazio di lavoro", description: "Nome e indirizzo" },
  { title: "Invita il team", description: "Aggiungi colleghi" },
  { title: "Preferenze", description: "Piano e notifiche" },
]

const plans = [
  { id: "free", name: "Gratuito", note: "Fino a 3 membri" },
  { id: "team", name: "Team", note: "€12 / membro al mese" },
]

export default function StepperDemo() {
  const [current, setCurrent] = useState(0)
  const [name, setName] = useState("Studio Aurora")
  const [plan, setPlan] = useState("team")
  const done = current === steps.length
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "il-tuo-spazio"

  return (
    <div className="flex w-full max-w-2xl flex-col gap-10">
      <div className="rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] sm:p-8">
        <div className="mb-8">
          <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">Configura il tuo spazio</h3>
          <p className="mt-1 text-sm text-muted-foreground">Bastano tre passaggi per iniziare a collaborare.</p>
        </div>

        <Stepper steps={steps} current={current} onStepClick={setCurrent} aria-label="Configurazione dello spazio" />

        <div className="mt-8 min-h-40">
          {current === 0 && (
            <div key="s0" className="grid gap-4 motion-safe:animate-in">
              <div className="grid gap-2">
                <Label htmlFor="stp-name">Nome dello spazio</Label>
                <Input id="stp-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="stp-url">Indirizzo</Label>
                <div className="flex h-10 items-center overflow-hidden rounded-[10px] text-sm bg-muted/55 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]">
                  <span className="border-r border-border px-3 text-muted-foreground">prompto.app/</span>
                  <input id="stp-url" readOnly value={slug} className="h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-[13px] outline-none" />
                </div>
              </div>
            </div>
          )}
          {current === 1 && (
            <div key="s1" className="grid gap-2 motion-safe:animate-in">
              <Label htmlFor="stp-emails">Email dei colleghi</Label>
              <Input id="stp-emails" placeholder="giulia@aurora.it, marco@aurora.it" />
              <p className="text-xs text-muted-foreground">Separa gli indirizzi con una virgola. Puoi farlo anche più tardi.</p>
            </div>
          )}
          {current === 2 && (
            <div key="s2" className="grid gap-3 motion-safe:animate-in" role="radiogroup" aria-label="Piano">
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={plan === p.id}
                  onClick={() => setPlan(p.id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-left outline-none transition-[background-color,box-shadow,transform] duration-150 motion-safe:active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-brand/25",
                    plan === p.id
                      ? "bg-brand/[0.06] shadow-[inset_0_0_0_1.5px_var(--brand),0_4px_14px_-6px_var(--brand)] dark:bg-brand/10"
                      : "shadow-[inset_0_0_0_1px_var(--border)] hover:bg-accent/60"
                  )}
                >
                  <span className="text-sm font-semibold">{p.name}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">{p.note}</span>
                </button>
              ))}
            </div>
          )}
          {done && (
            <div key="done" className="flex flex-col items-center gap-3 py-4 text-center motion-safe:animate-in">
              <div className="flex size-12 items-center justify-center rounded-full bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent),0_8px_24px_-8px_var(--brand)]">
                <PartyPopper className="size-5" />
              </div>
              <p className="font-display text-lg font-semibold tracking-[-0.02em]">{name} è pronto!</p>
              <p className="text-sm text-muted-foreground">Ti abbiamo inviato un'email con i prossimi passi.</p>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t pt-6">
          <Button variant="ghost" onClick={() => setCurrent((c) => Math.max(c - 1, 0))} disabled={current === 0}>
            <ArrowLeft /> Indietro
          </Button>
          {done ? (
            <Button variant="outline" onClick={() => setCurrent(0)}>Ricomincia</Button>
          ) : (
            <Button onClick={() => setCurrent((c) => c + 1)}>
              {current === steps.length - 1 ? "Completa" : "Avanti"} <ArrowRight />
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <Stepper
          orientation="vertical"
          size="sm"
          current={2}
          steps={[
            { title: "Pagamento ricevuto", description: "12 marzo, 09:41" },
            { title: "Verifica documenti", description: "Il codice fiscale non corrisponde", status: "error" },
            { title: "Attivazione account", description: "In attesa della verifica" },
          ]}
        />
        <Stepper
          orientation="vertical"
          size="sm"
          current={1}
          steps={[
            { title: "Crea il progetto", description: "Completato da Giulia" },
            {
              title: "Collega il dominio",
              description: "Aggiungi un record CNAME",
              content: <code className="rounded-md bg-muted/60 px-2 py-1 font-mono text-xs ring-1 ring-border ring-inset">cname.prompto.app</code>,
            },
            { title: "Pubblica", description: "Online in pochi secondi" },
          ]}
        />
      </div>
    </div>
  )
}
