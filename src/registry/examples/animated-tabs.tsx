import { BarChart3, Bell, Check, CreditCard, Users } from "lucide-react"
import { AnimatedTabs, AnimatedTabsContent, AnimatedTabsList, AnimatedTabsTrigger } from "@/components/ui/animated-tabs"

const plans = [
  { id: "mensile", label: "Mensile", price: "19", note: "al mese, fatturato mensilmente" },
  { id: "annuale", label: "Annuale", price: "15", note: "al mese, fatturato 180 € all'anno" },
  { id: "team", label: "Team", price: "49", note: "al mese, fino a 10 persone" },
]

const card =
  "rounded-2xl bg-card p-5 text-sm shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

const members = [
  { name: "Giulia Bianchi", role: "Design", initials: "GB" },
  { name: "Marco Rossi", role: "Sviluppo", initials: "MR" },
  { name: "Sara Conti", role: "Prodotto", initials: "SC" },
]

export default function AnimatedTabsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-12">
      <AnimatedTabs defaultValue="annuale" className="items-center gap-5">
        <AnimatedTabsList aria-label="Periodo di fatturazione">
          {plans.map((p) => (
            <AnimatedTabsTrigger key={p.id} value={p.id}>
              {p.label}
              {p.id === "annuale" && (
                <span className="rounded-full bg-brand/12 px-1.5 py-0.5 text-[10px] font-bold text-brand ring-1 ring-inset ring-brand/20">−20%</span>
              )}
            </AnimatedTabsTrigger>
          ))}
        </AnimatedTabsList>
        {plans.map((p) => (
          <AnimatedTabsContent key={p.id} value={p.id} className="flex flex-col items-center gap-2 text-center">
            <p className="flex items-start gap-1 font-display font-semibold tracking-[-0.04em] tabular-nums">
              <span className="mt-2 text-xl text-muted-foreground">€</span>
              <span className="text-6xl leading-none">{p.price}</span>
            </p>
            <p className="text-sm text-muted-foreground">{p.note}</p>
            <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px] text-foreground/80">
              {["Componenti illimitati", "Aggiornamenti inclusi", "Supporto prioritario"].map((f) => (
                <li key={f} className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-brand" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </AnimatedTabsContent>
        ))}
      </AnimatedTabs>

      <AnimatedTabs defaultValue="panoramica" variant="underline" className="gap-4">
        <AnimatedTabsList aria-label="Sezioni del progetto">
          <AnimatedTabsTrigger value="panoramica"><BarChart3 />Panoramica</AnimatedTabsTrigger>
          <AnimatedTabsTrigger value="membri"><Users />Membri</AnimatedTabsTrigger>
          <AnimatedTabsTrigger value="fatturazione"><CreditCard />Fatturazione</AnimatedTabsTrigger>
          <AnimatedTabsTrigger value="notifiche" disabled><Bell />Notifiche</AnimatedTabsTrigger>
        </AnimatedTabsList>
        <AnimatedTabsContent value="panoramica" className={card}>
          <p className="font-display text-base font-semibold tracking-[-0.02em]">Sito vetrina — Caffè Aurora</p>
          <p className="mt-1 text-muted-foreground">Ultimo rilascio 3 giorni fa.</p>
          <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            {[
              ["Componenti", "12"],
              ["Visite / mese", "8.4k"],
              ["Conversione", "3,2%"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted/50 px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--border)]">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-display text-lg font-semibold tracking-[-0.02em] tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </AnimatedTabsContent>
        <AnimatedTabsContent value="membri" className={card}>
          <p className="font-display text-base font-semibold tracking-[-0.02em]">4 membri</p>
          <ul className="mt-3 divide-y divide-border">
            {members.map((m) => (
              <li key={m.name} className="flex items-center gap-3 py-2.5">
                <span className="grid size-8 place-items-center rounded-full bg-brand/10 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20">{m.initials}</span>
                <span className="flex-1 font-medium">{m.name}</span>
                <span className="text-muted-foreground">{m.role}</span>
              </li>
            ))}
          </ul>
        </AnimatedTabsContent>
        <AnimatedTabsContent value="fatturazione" className={card}>
          <div className="flex items-center justify-between">
            <p className="font-display text-base font-semibold tracking-[-0.02em]">Piano Team</p>
            <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success ring-1 ring-inset ring-success/20">Attivo</span>
          </div>
          <p className="mt-1 text-muted-foreground">Prossimo rinnovo il 12 gennaio 2027 · Visa che termina con 4242.</p>
        </AnimatedTabsContent>
      </AnimatedTabs>
    </div>
  )
}
