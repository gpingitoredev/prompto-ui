import * as React from "react"
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Download,
  KeyRound,
  Laptop,
  Moon,
  Palette,
  Smartphone,
  Sun,
  Trash2,
  Upload,
  User,
  UserCog,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"

type SectionId = "profilo" | "account" | "aspetto" | "notifiche" | "fatturazione"

const sections: { id: SectionId; label: string; icon: typeof User; description: string }[] = [
  { id: "profilo", label: "Profilo", icon: User, description: "Come ti vedono gli altri membri del team." },
  { id: "account", label: "Account", icon: UserCog, description: "Email, password e sicurezza dell'accesso." },
  { id: "aspetto", label: "Aspetto", icon: Palette, description: "Personalizza tema e densità dell'interfaccia." },
  { id: "notifiche", label: "Notifiche", icon: Bell, description: "Scegli quando e come vuoi essere avvisato." },
  { id: "fatturazione", label: "Fatturazione", icon: CreditCard, description: "Piano, metodo di pagamento e fatture." },
]

/* ───────── Primitive di layout ───────── */

function SettingsSection({ title, description, children, footer }: { title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card text-card-foreground shadow-xs">
      <div className="grid gap-1 border-b px-5 py-4 sm:px-6">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="px-5 py-5 sm:px-6">{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-end gap-3 rounded-b-xl border-t bg-muted/40 px-5 py-3 sm:px-6">{footer}</div>}
    </section>
  )
}

function SwitchRow({ id, title, description, defaultChecked }: { id: string; title: string; description: string; defaultChecked?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4 first:pt-0 last:pb-0">
      <div className="grid gap-1">
        <Label htmlFor={id}>{title}</Label>
        <p id={`${id}-desc`} className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Switch id={id} defaultChecked={defaultChecked} aria-describedby={`${id}-desc`} className="mt-0.5" />
    </div>
  )
}

/* ───────── Sezioni ───────── */

function ProfileSection() {
  const [bio, setBio] = React.useState("Product designer a Bologna. Mi occupo di design system e accessibilità per il team Prodotto.")
  const [saved, setSaved] = React.useState(false)
  const max = 160

  return (
    <div className="grid gap-6">
      <SettingsSection
        title="Informazioni pubbliche"
        description="Queste informazioni saranno visibili a tutti i membri dello spazio di lavoro."
        footer={
          <>
            {saved && (
              <span className="mr-auto flex items-center gap-1.5 text-sm text-success animate-fade" role="status">
                <CheckCircle2 className="size-4" />
                Modifiche salvate
              </span>
            )}
            <Button variant="ghost" onClick={() => setSaved(false)}>
              Annulla
            </Button>
            <Button
              onClick={() => {
                setSaved(true)
                window.setTimeout(() => setSaved(false), 2500)
              }}
            >
              Salva modifiche
            </Button>
          </>
        }
      >
        <div className="grid gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar fallback="EM" className="size-16 [&>span]:bg-gradient-to-br [&>span]:from-chart-2/30 [&>span]:to-chart-1/30 [&>span]:text-lg [&>span]:font-semibold" />
            <div className="grid gap-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm">
                  <Upload />
                  Carica foto
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  Rimuovi
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">JPG, PNG o GIF. Dimensione massima 2 MB, consigliato 400×400 px.</p>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="set-nome">Nome</Label>
              <Input id="set-nome" defaultValue="Elena" autoComplete="given-name" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="set-cognome">Cognome</Label>
              <Input id="set-cognome" defaultValue="Marchetti" autoComplete="family-name" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="set-username">Nome utente</Label>
            <div className="flex">
              <span className="inline-flex shrink-0 items-center rounded-l-[10px] bg-muted px-3 text-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/40 dark:shadow-[inset_0_0_0_1px_var(--input)]">orbita.it/</span>
              <Input id="set-username" defaultValue="elena.marchetti" className="-ml-px rounded-l-none" />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="set-ruolo">Ruolo</Label>
              <Input id="set-ruolo" defaultValue="Senior Product Designer" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="set-fuso">Fuso orario</Label>
              <select
                id="set-fuso"
                defaultValue="rome"
                className="h-10 w-full cursor-pointer rounded-[10px] border-0 bg-muted/55 px-3 text-base shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] md:text-sm dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35 dark:focus-visible:bg-input/15 [&>option]:bg-popover [&>option]:text-popover-foreground"
              >
                <option value="london">(GMT+0) Londra</option>
                <option value="rome">(GMT+1) Roma, Milano</option>
                <option value="athens">(GMT+2) Atene</option>
              </select>
            </div>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="set-bio">Biografia</Label>
              <span className={cn("text-xs tabular-nums text-muted-foreground", bio.length > max && "text-destructive")} aria-live="polite">
                {bio.length}/{max}
              </span>
            </div>
            <Textarea id="set-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} aria-invalid={bio.length > max || undefined} />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Preferenze" description="Impostazioni personali che valgono solo per te.">
        <div className="divide-y">
          <SwitchRow id="pref-online" title="Mostra quando sono online" description="Gli altri vedranno un indicatore verde accanto al tuo nome." defaultChecked />
          <SwitchRow id="pref-mention" title="Consenti menzioni da ospiti" description="I collaboratori esterni potranno citarti nei commenti." />
          <SwitchRow id="pref-digest" title="Riepilogo del lunedì" description="Una panoramica delle attività della settimana, ogni lunedì alle 9:00." defaultChecked />
        </div>
      </SettingsSection>

      <DangerZone />
    </div>
  )
}

function DangerZone() {
  const [confirm, setConfirm] = React.useState("")
  const [armed, setArmed] = React.useState(false)
  return (
    <section className="rounded-xl border border-destructive/30 bg-card text-card-foreground shadow-xs">
      <div className="grid gap-1 border-b border-destructive/20 px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 font-semibold text-destructive">
          <AlertTriangle className="size-4" />
          Zona pericolo
        </h2>
        <p className="text-sm text-muted-foreground">Azioni irreversibili: procedi con attenzione.</p>
      </div>
      <div className="divide-y px-5 sm:px-6">
        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid gap-1">
            <p className="text-sm font-medium">Esporta i tuoi dati</p>
            <p className="text-sm text-muted-foreground">Ricevi via email un archivio ZIP con progetti, file e commenti.</p>
          </div>
          <Button variant="outline" className="shrink-0">
            <Download />
            Richiedi esportazione
          </Button>
        </div>
        <div className="grid gap-4 py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid gap-1">
              <p className="text-sm font-medium">Elimina account</p>
              <p className="text-sm text-muted-foreground">Il tuo account e tutti i dati personali verranno eliminati definitivamente dopo 30 giorni.</p>
            </div>
            {!armed && (
              <Button variant="destructive" className="shrink-0" onClick={() => setArmed(true)}>
                <Trash2 />
                Elimina account
              </Button>
            )}
          </div>
          {armed && (
            <div className="grid gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 animate-in">
              <Label htmlFor="danger-confirm" className="block leading-relaxed font-normal">
                Per confermare digita <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-medium">elena.marchetti</span>
              </Label>
              <Input id="danger-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" autoFocus className="bg-background" />
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setArmed(false)
                    setConfirm("")
                  }}
                >
                  Annulla
                </Button>
                <Button variant="destructive" disabled={confirm !== "elena.marchetti"}>
                  Elimina definitivamente
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function AccountSection() {
  return (
    <div className="grid gap-6">
      <SettingsSection title="Email" description="L'indirizzo usato per accedere e ricevere le comunicazioni." footer={<Button>Aggiorna email</Button>}>
        <div className="grid gap-2">
          <Label htmlFor="acc-email">Indirizzo email</Label>
          <Input id="acc-email" type="email" defaultValue="elena.marchetti@studiomarchetti.it" />
        </div>
      </SettingsSection>
      <SettingsSection title="Sicurezza" description="Proteggi il tuo account con un secondo fattore di autenticazione.">
        <div className="divide-y">
          <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg border">
                <KeyRound className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium">Password</p>
                <p className="text-sm text-muted-foreground">Ultima modifica 3 mesi fa</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              Cambia password
            </Button>
          </div>
          <SwitchRow id="acc-2fa" title="Verifica in due passaggi" description="Richiedi un codice dall'app di autenticazione a ogni nuovo accesso." defaultChecked />
        </div>
      </SettingsSection>
      <SettingsSection title="Sessioni attive" description="Dispositivi su cui hai effettuato l'accesso.">
        <ul className="divide-y">
          {[
            { icon: Laptop, name: "MacBook Pro · Safari", where: "Bologna, Italia", current: true },
            { icon: Smartphone, name: "iPhone 16 · App Orbita", where: "Bologna, Italia · 2 ore fa", current: false },
          ].map(({ icon: Icon, name, where, current }) => (
            <li key={name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <Icon className="size-5 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="text-sm text-muted-foreground">{where}</p>
              </div>
              {current ? (
                <Badge variant="success">Questo dispositivo</Badge>
              ) : (
                <Button variant="ghost" size="sm">
                  Disconnetti
                </Button>
              )}
            </li>
          ))}
        </ul>
      </SettingsSection>
    </div>
  )
}

function AppearanceSection() {
  const [theme, setTheme] = React.useState<"chiaro" | "scuro" | "sistema">("sistema")
  const options = [
    { id: "chiaro" as const, label: "Chiaro", icon: Sun },
    { id: "scuro" as const, label: "Scuro", icon: Moon },
    { id: "sistema" as const, label: "Sistema", icon: Laptop },
  ]
  return (
    <div className="grid gap-6">
      <SettingsSection title="Tema" description="Scegli l'aspetto di Orbita su questo dispositivo.">
        <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-3">
          {options.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={theme === id}
              onClick={() => setTheme(id)}
              className={cn(
                "group grid cursor-pointer gap-3 rounded-lg border p-2 text-left outline-none transition-all hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                theme === id && "border-primary ring-1 ring-primary"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid h-16 grid-cols-[1fr_2fr] gap-1 overflow-hidden rounded-md border p-1.5 sm:h-20",
                  id === "chiaro" && "border-neutral-200 bg-white",
                  id === "scuro" && "border-neutral-800 bg-neutral-950",
                  id === "sistema" && "border-neutral-300 bg-gradient-to-r from-white from-50% to-neutral-950 to-50%"
                )}
              >
                <span className={cn("rounded-sm", id === "scuro" ? "bg-neutral-800" : "bg-neutral-200")} />
                <span className="grid content-start gap-1">
                  <span className={cn("h-1.5 w-3/4 rounded-full", id === "chiaro" ? "bg-neutral-300" : "bg-neutral-700")} />
                  <span className={cn("h-1.5 w-1/2 rounded-full", id === "chiaro" ? "bg-neutral-200" : "bg-neutral-800")} />
                </span>
              </span>
              <span className="flex items-center gap-2 px-1 pb-1 text-sm font-medium">
                <Icon className="size-4 text-muted-foreground" />
                {label}
              </span>
            </button>
          ))}
        </div>
      </SettingsSection>
      <SettingsSection title="Interfaccia">
        <div className="divide-y">
          <SwitchRow id="app-compact" title="Modalità compatta" description="Riduce le spaziature per mostrare più elementi sullo schermo." />
          <SwitchRow id="app-motion" title="Riduci le animazioni" description="Disattiva le transizioni non essenziali." />
        </div>
      </SettingsSection>
    </div>
  )
}

function NotificationsSection() {
  return (
    <div className="grid gap-6">
      <SettingsSection title="Email" description="Ricevi un'email per gli eventi che ti riguardano.">
        <div className="divide-y">
          <SwitchRow id="not-assign" title="Nuove assegnazioni" description="Quando qualcuno ti assegna un'attività." defaultChecked />
          <SwitchRow id="not-mention" title="Menzioni e risposte" description="Quando vieni citato o qualcuno risponde a un tuo commento." defaultChecked />
          <SwitchRow id="not-deadline" title="Scadenze in arrivo" description="Un promemoria 24 ore prima della scadenza." defaultChecked />
          <SwitchRow id="not-product" title="Novità di prodotto" description="Nuove funzionalità e consigli, al massimo una volta al mese." />
        </div>
      </SettingsSection>
      <SettingsSection title="Push e desktop">
        <div className="divide-y">
          <SwitchRow id="not-push" title="Notifiche push sul telefono" description="Tramite l'app Orbita per iOS e Android." defaultChecked />
          <SwitchRow id="not-quiet" title="Non disturbare fuori orario" description="Silenzia le notifiche dalle 19:00 alle 8:00 e nel weekend." defaultChecked />
        </div>
      </SettingsSection>
    </div>
  )
}

function BillingSection() {
  return (
    <div className="grid gap-6">
      <Alert>
        <CheckCircle2 />
        <AlertTitle>Il tuo piano Pro si rinnova il 9 gennaio 2027</AlertTitle>
        <AlertDescription>Riceverai la fattura elettronica via SDI all'indirizzo PEC indicato.</AlertDescription>
      </Alert>
      <SettingsSection
        title="Piano attuale"
        footer={
          <>
            <Button variant="ghost">Annulla abbonamento</Button>
            <Button>Passa a Team</Button>
          </>
        }
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold">Pro</p>
              <Badge variant="secondary">Annuale</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">5 utenti · 100 GB di spazio</p>
          </div>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">
            576 € <span className="text-sm font-normal text-muted-foreground">/ anno</span>
          </p>
        </div>
        <div className="mt-5 grid gap-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Spazio utilizzato</span>
            <span className="tabular-nums">62,4 GB di 100 GB</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} aria-label="Spazio utilizzato">
            <div className="h-full w-[62%] rounded-full bg-primary" />
          </div>
        </div>
      </SettingsSection>
      <SettingsSection title="Fatture">
        <ul className="divide-y">
          {[
            ["FT-2026-0112", "9 gennaio 2026", "576,00 €"],
            ["FT-2025-0098", "9 gennaio 2025", "480,00 €"],
          ].map(([n, d, a]) => (
            <li key={n} className="flex items-center gap-4 py-3 text-sm first:pt-0 last:pb-0">
              <span className="font-mono text-xs">{n}</span>
              <span className="hidden text-muted-foreground sm:inline">{d}</span>
              <span className="ml-auto tabular-nums">{a}</span>
              <Button variant="ghost" size="icon-sm" aria-label={`Scarica fattura ${n}`}>
                <Download />
              </Button>
            </li>
          ))}
        </ul>
      </SettingsSection>
    </div>
  )
}

const content: Record<SectionId, () => React.ReactNode> = {
  profilo: () => <ProfileSection />,
  account: () => <AccountSection />,
  aspetto: () => <AppearanceSection />,
  notifiche: () => <NotificationsSection />,
  fatturazione: () => <BillingSection />,
}

export default function Impostazioni() {
  const [active, setActive] = React.useState<SectionId>("profilo")
  const current = sections.find((s) => s.id === active)!

  return (
    <div className="min-h-svh bg-muted/30 dark:bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Button variant="ghost" size="icon-sm" aria-label="Torna all'app">
            <ChevronLeft />
          </Button>
          <span className="text-sm font-medium">Impostazioni</span>
          <span className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
            <span className="hidden sm:inline">elena.marchetti@studiomarchetti.it</span>
            <Avatar fallback="EM" className="size-7 [&>span]:text-[10px]" />
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-[200px_1fr] md:gap-10 md:py-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Sezioni impostazioni" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:overflow-visible md:px-0">
          <ul className="flex gap-1 md:sticky md:top-24 md:flex-col">
            {sections.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setActive(id)}
                  aria-current={active === id ? "page" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    active === id
                      ? "bg-background font-medium text-foreground shadow-xs ring-1 ring-border md:bg-accent md:shadow-none md:ring-0 dark:bg-accent"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight">{current.label}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{current.description}</p>
          </div>
          <div key={active} className="animate-in">
            {content[active]()}
          </div>
        </main>
      </div>
    </div>
  )
}
