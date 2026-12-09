import * as React from "react"
import { Check, Eye, EyeOff, Loader2, ShieldCheck, Sparkles, Users, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { AvatarGroup, Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const requirements = [
  { id: "len", label: "Almeno 8 caratteri", test: (v: string) => v.length >= 8 },
  { id: "upper", label: "Una lettera maiuscola", test: (v: string) => /[A-Z]/.test(v) },
  { id: "num", label: "Un numero", test: (v: string) => /\d/.test(v) },
  { id: "sym", label: "Un simbolo (es. ! ? @ #)", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
]

const strengthLabels = ["Troppo debole", "Debole", "Discreta", "Buona", "Ottima"]

const benefits = [
  { icon: Zap, title: "Operativo in 5 minuti", text: "Importa progetti da Trello, Asana o un file CSV con un clic." },
  { icon: Users, title: "Collaborazione senza attriti", text: "Invita fino a 5 colleghi gratis, per sempre." },
  { icon: ShieldCheck, title: "Dati al sicuro in Europa", text: "Server a Milano e Francoforte, conformità GDPR e ISO 27001." },
]

export default function Registrazione() {
  const [password, setPassword] = React.useState("")
  const [show, setShow] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const met = requirements.map((r) => r.test(password))
  const score = met.filter(Boolean).length
  const valid = score === requirements.length

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!valid) return
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4 sm:p-6 md:p-10 dark:bg-background">
      <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        {/* Colonna informativa */}
        <div className="order-2 flex flex-col gap-8 lg:order-1">
          <a href="#" className="hidden items-center gap-2 text-sm font-semibold tracking-tight lg:flex">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            Orbita
          </a>
          <div className="hidden lg:block">
            <h2 className="text-3xl font-semibold tracking-tight text-balance">Il modo più semplice per far avanzare i progetti del tuo team.</h2>
            <p className="mt-3 text-muted-foreground">Prova tutte le funzioni Pro gratis per 14 giorni. Nessuna carta di credito richiesta.</p>
          </div>
          <ul className="grid gap-6">
            {benefits.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-background shadow-xs dark:bg-input/30">
                  <Icon className="size-[18px]" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 border-t pt-6">
            <AvatarGroup>
              {["LC", "AF", "SM", "DG"].map((i) => (
                <Avatar key={i} fallback={i} className="size-8" />
              ))}
            </AvatarGroup>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Oltre 12.000 team</span> si sono uniti quest'anno
            </p>
          </div>
        </div>

        {/* Form */}
        <Card className="order-1 gap-0 py-0 lg:order-2">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-6 flex flex-col gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight">Crea il tuo account</h1>
              <p className="text-sm text-muted-foreground">
                Hai già un account?{" "}
                <a href="#" className="font-medium text-foreground underline underline-offset-4">
                  Accedi
                </a>
              </p>
            </div>
            <form className="grid gap-5" onSubmit={onSubmit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="reg-nome">Nome</Label>
                  <Input id="reg-nome" placeholder="Laura" autoComplete="given-name" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="reg-cognome">Cognome</Label>
                  <Input id="reg-cognome" placeholder="Conti" autoComplete="family-name" required />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reg-email">Email di lavoro</Label>
                <Input id="reg-email" type="email" placeholder="laura.conti@studioconti.it" autoComplete="email" required />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="reg-azienda">Azienda</Label>
                  <Input id="reg-azienda" placeholder="Studio Conti" autoComplete="organization" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="reg-team">Dimensione del team</Label>
                  <select
                    id="reg-team"
                    defaultValue="2-10"
                    className="h-10 w-full cursor-pointer rounded-[10px] border-0 bg-muted/55 px-3 text-base shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] md:text-sm dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35 dark:focus-visible:bg-input/15 [&>option]:bg-popover [&>option]:text-popover-foreground"
                  >
                    <option value="1">Solo io</option>
                    <option value="2-10">2–10 persone</option>
                    <option value="11-50">11–50 persone</option>
                    <option value="51+">Più di 50</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="reg-password">Password</Label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={show ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    aria-describedby="reg-password-req"
                    aria-invalid={password.length > 0 && !valid ? true : undefined}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? "Nascondi password" : "Mostra password"}
                    aria-pressed={show}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {/* Indicatore di robustezza */}
                <div className="mt-1 flex items-center gap-3">
                  <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
                    {requirements.map((r, i) => (
                      <span
                        key={r.id}
                        className={cn(
                          "h-1 rounded-full bg-muted transition-colors duration-300",
                          i < score && (score <= 1 ? "bg-destructive" : score <= 3 ? "bg-warning" : "bg-success")
                        )}
                      />
                    ))}
                  </div>
                  <span className="w-24 text-right text-xs text-muted-foreground" aria-live="polite">
                    {password ? strengthLabels[score] : " "}
                  </span>
                </div>
                <ul id="reg-password-req" className="mt-1 grid gap-x-4 gap-y-1.5 sm:grid-cols-2" aria-label="Requisiti della password">
                  {requirements.map((r, i) => (
                    <li
                      key={r.id}
                      className={cn("flex items-center gap-2 text-xs transition-colors", met[i] ? "text-foreground" : "text-muted-foreground")}
                    >
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded-full border transition-all duration-200",
                          met[i] ? "border-success bg-success text-white" : "border-input"
                        )}
                      >
                        <Check className={cn("size-2.5 transition-transform duration-200", met[i] ? "scale-100" : "scale-0")} strokeWidth={3.5} />
                      </span>
                      {r.label}
                      <span className="sr-only">{met[i] ? "(soddisfatto)" : "(non soddisfatto)"}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Label htmlFor="reg-terms" className="items-start leading-snug font-normal text-muted-foreground">
                <Checkbox id="reg-terms" required className="mt-px" />
                <span>
                  Accetto i{" "}
                  <a href="#" className="text-foreground underline underline-offset-4">
                    Termini di servizio
                  </a>{" "}
                  e l'
                  <a href="#" className="text-foreground underline underline-offset-4">
                    Informativa sulla privacy
                  </a>
                  .
                </span>
              </Label>
              <Label htmlFor="reg-news" className="items-start leading-snug font-normal text-muted-foreground">
                <Checkbox id="reg-news" className="mt-px" />
                Voglio ricevere consigli sul prodotto e novità (massimo una email al mese).
              </Label>
              <Button type="submit" size="lg" className="w-full" disabled={!valid || loading}>
                {loading && <Loader2 className="animate-spin" />}
                {loading ? "Creazione account…" : "Crea account gratuito"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
