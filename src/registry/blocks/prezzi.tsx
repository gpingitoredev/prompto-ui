import * as React from "react"
import { Check, Minus, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Accordion, AccordionItem } from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type Billing = "mensile" | "annuale"

const plans = [
  {
    id: "gratis",
    name: "Gratis",
    description: "Per chi lavora da solo o vuole provare Orbita con calma.",
    monthly: 0,
    cta: "Inizia gratis",
    unit: "per sempre",
    features: [
      { label: "Fino a 3 progetti attivi", included: true },
      { label: "1 GB di spazio per i file", included: true },
      { label: "Bacheche, liste e calendario", included: true },
      { label: "Integrazioni con Google e Slack", included: true },
      { label: "Report e automazioni", included: false },
      { label: "Assistenza prioritaria", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Per freelance e piccoli team che vogliono andare veloci.",
    monthly: 12,
    cta: "Prova Pro per 14 giorni",
    unit: "per utente / mese",
    highlighted: true,
    features: [
      { label: "Progetti illimitati", included: true },
      { label: "100 GB di spazio per i file", included: true },
      { label: "Automazioni (5.000 al mese)", included: true },
      { label: "Report e dashboard personalizzate", included: true },
      { label: "Orbita AI incluso", included: true },
      { label: "Assistenza via chat in 24 ore", included: true },
    ],
  },
  {
    id: "team",
    name: "Team",
    description: "Per aziende che hanno bisogno di controllo e sicurezza.",
    monthly: 24,
    cta: "Parla con le vendite",
    unit: "per utente / mese",
    features: [
      { label: "Tutto ciò che c'è in Pro", included: true },
      { label: "Spazio illimitato", included: true },
      { label: "SSO con SAML e provisioning SCIM", included: true },
      { label: "Ruoli, permessi e registro attività", included: true },
      { label: "Dati ospitati in Unione Europea", included: true },
      { label: "Account manager dedicato", included: true },
    ],
  },
]

const faqs = [
  {
    q: "Posso cambiare piano in qualsiasi momento?",
    a: "Sì. Puoi passare a un piano superiore o inferiore quando vuoi dalle impostazioni di fatturazione. La differenza viene calcolata in proporzione ai giorni rimanenti del periodo.",
  },
  {
    q: "Come funziona la prova gratuita di Pro?",
    a: "Hai 14 giorni per provare tutte le funzioni del piano Pro senza inserire una carta di credito. Al termine puoi scegliere un piano a pagamento o tornare al piano Gratis senza perdere i tuoi dati.",
  },
  {
    q: "Emettete fattura elettronica?",
    a: "Certo. Inviamo la fattura elettronica tramite SDI a ogni rinnovo. Basta inserire partita IVA, codice destinatario o PEC nella sezione Fatturazione.",
  },
  {
    q: "Quali metodi di pagamento accettate?",
    a: "Accettiamo carte di credito e debito dei principali circuiti, addebito SEPA e, per il piano Team con fatturazione annuale, bonifico bancario.",
  },
  {
    q: "Ci sono sconti per non profit e scuole?",
    a: "Sì: associazioni non profit, scuole e università ottengono il 50% di sconto su tutti i piani. Scrivici da un indirizzo istituzionale per attivarlo.",
  },
]

function formatPrice(value: number) {
  const digits = Number.isInteger(value) ? 0 : 2
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)
}

function BillingToggle({ value, onChange }: { value: Billing; onChange: (v: Billing) => void }) {
  const options: { id: Billing; label: string }[] = [
    { id: "mensile", label: "Mensile" },
    { id: "annuale", label: "Annuale" },
  ]
  return (
    <div role="radiogroup" aria-label="Periodo di fatturazione" className="relative inline-grid grid-cols-2 rounded-full border bg-muted p-1 text-sm">
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-background shadow-sm transition-transform duration-300 ease-out dark:bg-input/60",
          value === "annuale" && "translate-x-full"
        )}
      />
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          tabIndex={value === o.id ? 0 : -1}
          onClick={() => onChange(o.id)}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault()
              const next = value === "mensile" ? "annuale" : "mensile"
              onChange(next)
              ;(e.currentTarget.parentElement?.querySelector(`[data-id="${next}"]`) as HTMLButtonElement | null)?.focus()
            }
          }}
          data-id={o.id}
          className={cn(
            "relative z-10 flex h-8 cursor-pointer items-center justify-center gap-2 rounded-full px-4 font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
            value === o.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
          {o.id === "annuale" && <span className="rounded-full bg-success/15 px-1.5 py-0.5 text-[10px] font-semibold text-success">−20%</span>}
        </button>
      ))}
    </div>
  )
}

export default function Prezzi() {
  const [billing, setBilling] = React.useState<Billing>("annuale")

  return (
    <div className="min-h-svh bg-background px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Badge variant="outline" className="rounded-full px-3 py-1">
            Prezzi
          </Badge>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Un piano per ogni fase del tuo team</h1>
          <p className="mt-4 text-base text-balance text-muted-foreground sm:text-lg">
            Inizia gratis e passa a un piano superiore quando ne hai bisogno. Prezzi IVA esclusa, disdici quando vuoi.
          </p>
          <div className="mt-10">
            <BillingToggle value={billing} onChange={setBilling} />
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan) => {
            const price = billing === "annuale" ? plan.monthly * 0.8 : plan.monthly
            return (
              <section
                key={plan.id}
                aria-labelledby={`plan-${plan.id}`}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-card p-6 text-card-foreground shadow-xs sm:p-8",
                  plan.highlighted && "border-primary shadow-xl shadow-black/[0.06] ring-1 ring-primary lg:-my-4 lg:py-12 dark:shadow-black/30"
                )}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 rounded-full bg-card">
                    <Badge className="rounded-full px-3 py-1 shadow-sm">
                      <Sparkles />
                      Il più scelto
                    </Badge>
                  </span>
                )}
                <h2 id={`plan-${plan.id}`} className="text-lg font-semibold">
                  {plan.name}
                </h2>
                <p className="mt-2 min-h-10 text-sm text-muted-foreground">{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span key={billing} className="animate-in text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                    {formatPrice(price)}
                  </span>
                  <span className="text-sm text-muted-foreground">{plan.unit}</span>
                </div>
                <p className="mt-1 h-5 text-xs text-muted-foreground">
                  {plan.monthly > 0 &&
                    (billing === "annuale"
                      ? `${formatPrice(price * 12)} fatturati ogni anno · risparmi ${formatPrice(plan.monthly * 12 * 0.2)}`
                      : "Fatturazione mensile, disdici quando vuoi")}
                </p>
                <Button size="lg" variant={plan.highlighted ? "default" : "outline"} className="mt-6 w-full">
                  {plan.cta}
                </Button>
                <ul className="mt-8 grid gap-3 border-t pt-8 text-sm">
                  {plan.features.map((f) => (
                    <li key={f.label} className={cn("flex items-start gap-3", !f.included && "text-muted-foreground")}>
                      {f.included ? (
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-2.5" strokeWidth={3.5} />
                        </span>
                      ) : (
                        <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-muted">
                          <Minus className="size-2.5" strokeWidth={3} />
                        </span>
                      )}
                      <span>
                        {f.label}
                        <span className="sr-only">{f.included ? " (incluso)" : " (non incluso)"}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          Più di 250 persone?{" "}
          <a href="#" className="font-medium text-foreground underline underline-offset-4">
            Scopri il piano Enterprise
          </a>
        </p>

        <div className="mx-auto mt-24 grid max-w-5xl gap-10 border-t pt-16 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Domande frequenti</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Non trovi la risposta che cerchi? Scrivi al nostro{" "}
              <a href="#" className="font-medium text-foreground underline underline-offset-4">
                team di supporto
              </a>
              , rispondiamo in giornata.
            </p>
          </div>
          <Accordion>
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} title={f.q} defaultOpen={i === 0}>
                <p className="leading-relaxed text-muted-foreground">{f.a}</p>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  )
}
