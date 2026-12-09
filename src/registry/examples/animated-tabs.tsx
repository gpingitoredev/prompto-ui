import { BarChart3, Bell, CreditCard, Users } from "lucide-react"
import { AnimatedTabs, AnimatedTabsContent, AnimatedTabsList, AnimatedTabsTrigger } from "@/components/ui/animated-tabs"

const plans = [
  { id: "mensile", label: "Mensile", price: "19 €", note: "al mese, fatturato mensilmente" },
  { id: "annuale", label: "Annuale", price: "15 €", note: "al mese, fatturato 180 € all'anno" },
  { id: "team", label: "Team", price: "49 €", note: "al mese, fino a 10 persone" },
]

export default function AnimatedTabsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-12">
      <AnimatedTabs defaultValue="annuale" className="items-center">
        <AnimatedTabsList aria-label="Periodo di fatturazione">
          {plans.map((p) => (
            <AnimatedTabsTrigger key={p.id} value={p.id}>
              {p.label}
              {p.id === "annuale" && (
                <span className="rounded-full bg-brand/12 px-1.5 py-0.5 text-[10px] font-semibold text-brand">−20%</span>
              )}
            </AnimatedTabsTrigger>
          ))}
        </AnimatedTabsList>
        {plans.map((p) => (
          <AnimatedTabsContent key={p.id} value={p.id} className="flex flex-col items-center gap-1 pt-2 text-center">
            <p className="font-display text-5xl font-medium tracking-[-0.04em] tabular-nums">{p.price}</p>
            <p className="text-sm text-muted-foreground">{p.note}</p>
          </AnimatedTabsContent>
        ))}
      </AnimatedTabs>

      <AnimatedTabs defaultValue="panoramica" variant="underline">
        <AnimatedTabsList aria-label="Sezioni del progetto">
          <AnimatedTabsTrigger value="panoramica"><BarChart3 />Panoramica</AnimatedTabsTrigger>
          <AnimatedTabsTrigger value="membri"><Users />Membri</AnimatedTabsTrigger>
          <AnimatedTabsTrigger value="fatturazione"><CreditCard />Fatturazione</AnimatedTabsTrigger>
          <AnimatedTabsTrigger value="notifiche" disabled><Bell />Notifiche</AnimatedTabsTrigger>
        </AnimatedTabsList>
        <AnimatedTabsContent value="panoramica" className="rounded-xl border bg-card p-5 text-sm shadow-xs">
          <p className="font-medium">Sito vetrina — Caffè Aurora</p>
          <p className="mt-1 text-muted-foreground">12 componenti in uso, ultimo rilascio 3 giorni fa.</p>
        </AnimatedTabsContent>
        <AnimatedTabsContent value="membri" className="rounded-xl border bg-card p-5 text-sm shadow-xs">
          <p className="font-medium">4 membri</p>
          <p className="mt-1 text-muted-foreground">Giulia Bianchi, Marco Rossi, Sara Conti e Luca Ferri.</p>
        </AnimatedTabsContent>
        <AnimatedTabsContent value="fatturazione" className="rounded-xl border bg-card p-5 text-sm shadow-xs">
          <p className="font-medium">Piano Team</p>
          <p className="mt-1 text-muted-foreground">Prossimo rinnovo il 12 gennaio 2027 · Visa che termina con 4242.</p>
        </AnimatedTabsContent>
      </AnimatedTabs>
    </div>
  )
}
