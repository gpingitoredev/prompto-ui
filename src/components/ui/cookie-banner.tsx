import * as React from "react"
import { ArrowLeft, ChartColumn, Cookie, Megaphone, ShieldCheck, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

/* ───────────────────────── Consenso ───────────────────────── */

export type CookieCategoria = "necessari" | "statistiche" | "marketing"

export type CookieConsent = {
  necessari: true
  statistiche: boolean
  marketing: boolean
  /** Data della scelta in formato ISO */
  data: string
  /** Come è stata espressa la scelta */
  azione: "accetta-tutti" | "rifiuta-tutti" | "personalizzato" | "chiuso"
}

const DEFAULT_KEY = "prompto-consenso-cookie"

/** Legge il consenso salvato (null se assente o scaduto) */
export function getCookieConsent(storageKey = DEFAULT_KEY, maxAgeDays = 180): CookieConsent | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return null
    const c = JSON.parse(raw) as CookieConsent
    const age = (Date.now() - new Date(c.data).getTime()) / 86_400_000
    return age > maxAgeDays ? null : c
  } catch {
    return null
  }
}

/** Cancella la scelta salvata: il banner verrà mostrato di nuovo */
export function resetCookieConsent(storageKey = DEFAULT_KEY) {
  try {
    window.localStorage.removeItem(storageKey)
  } catch {
    /* storage non disponibile */
  }
}

const CATEGORIE: { id: CookieCategoria; title: string; description: string; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    id: "necessari",
    title: "Necessari",
    description: "Indispensabili per il funzionamento del sito: sessione, carrello, sicurezza e memorizzazione di questa scelta.",
    icon: ShieldCheck,
  },
  {
    id: "statistiche",
    title: "Statistiche",
    description: "Ci aiutano a capire in forma aggregata come viene usato il sito, per migliorarlo.",
    icon: ChartColumn,
  },
  {
    id: "marketing",
    title: "Marketing",
    description: "Permettono a noi e ai nostri partner di mostrarti annunci in linea con i tuoi interessi.",
    icon: Megaphone,
  },
]

const keyframes = `@keyframes prompto-cookie-view{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}@keyframes prompto-cookie-back{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}`

/* ───────────────────────── Componente ───────────────────────── */

export interface CookieBannerProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Controlla la visibilità. Se omesso il banner compare solo se non c'è un consenso valido salvato */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Chiamata a ogni scelta (anche alla chiusura con la X, che equivale a rifiutare) */
  onConsent?: (consent: CookieConsent) => void
  /** Chiave di localStorage; null per non salvare nulla */
  storageKey?: string | null
  /** Dopo quanti giorni richiedere di nuovo il consenso (Garante: non prima di 6 mesi) */
  maxAgeDays?: number
  /** Link all'informativa estesa */
  privacyHref?: string
  position?: "bottom" | "bottom-left" | "bottom-right"
  /** Posiziona il banner nel contenitore genitore (absolute) invece che nella finestra (fixed) */
  contained?: boolean
  title?: React.ReactNode
  description?: React.ReactNode
}

export function CookieBanner({
  open,
  onOpenChange,
  onConsent,
  storageKey = DEFAULT_KEY,
  maxAgeDays = 180,
  privacyHref = "/privacy#cookie",
  position = "bottom",
  contained = false,
  title = "Rispettiamo la tua privacy",
  description,
  className,
  ...props
}: CookieBannerProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const [mounted, setMounted] = React.useState(false)
  const [visible, setVisible] = React.useState(false)
  const [view, setView] = React.useState<"main" | "preferenze">("main")
  const [prefs, setPrefs] = React.useState({ statistiche: false, marketing: false })
  const titleId = React.useId()
  const descId = React.useId()
  const prefsTitleRef = React.useRef<HTMLHeadingElement>(null)
  const navigated = React.useRef(false)
  const isOpen = open ?? internalOpen

  // Primo avvio: mostra il banner solo se manca un consenso valido
  React.useEffect(() => {
    if (open !== undefined) return
    const saved = storageKey ? getCookieConsent(storageKey, maxAgeDays) : null
    if (saved) setPrefs({ statistiche: saved.statistiche, marketing: saved.marketing })
    else setInternalOpen(true)
  }, [open, storageKey, maxAgeDays])

  // Montaggio/smontaggio con animazione d'entrata e d'uscita
  React.useEffect(() => {
    if (isOpen) {
      setMounted(true)
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)))
      return () => cancelAnimationFrame(raf)
    }
    setVisible(false)
    const t = window.setTimeout(() => {
      setMounted(false)
      navigated.current = false
      setView("main")
    }, 250)
    return () => window.clearTimeout(t)
  }, [isOpen])

  React.useEffect(() => {
    if (view === "preferenze") prefsTitleRef.current?.focus()
  }, [view])

  const setOpen = (v: boolean) => {
    if (open === undefined) setInternalOpen(v)
    onOpenChange?.(v)
  }

  const decide = (azione: CookieConsent["azione"], scelta: { statistiche: boolean; marketing: boolean }) => {
    const consent: CookieConsent = { necessari: true, ...scelta, data: new Date().toISOString(), azione }
    setPrefs(scelta)
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(consent))
      } catch {
        /* storage non disponibile */
      }
    }
    onConsent?.(consent)
    setOpen(false)
  }

  const acceptAll = () => decide("accetta-tutti", { statistiche: true, marketing: true })
  const rejectAll = () => decide("rifiuta-tutti", { statistiche: false, marketing: false })

  if (!mounted) return null

  const placement = {
    bottom: "inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6 mx-auto max-w-3xl",
    "bottom-left": "inset-x-3 bottom-3 sm:right-auto sm:bottom-6 sm:left-6 sm:w-[26rem]",
    "bottom-right": "inset-x-3 bottom-3 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[26rem]",
  }[position]
  const compact = position !== "bottom"

  // Stesso stile per "Rifiuta" e "Accetta": pari evidenza come richiesto dal Garante
  const choice = "h-9 flex-1 sm:flex-none sm:min-w-28"

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={descId}
      data-slot="cookie-banner"
      data-state={visible ? "open" : "closed"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && view === "preferenze") {
          e.stopPropagation()
          setView("main")
        }
      }}
      className={cn(
        contained ? "absolute" : "fixed",
        "@container z-50",
        placement,
        "overflow-hidden rounded-2xl bg-popover/95 text-popover-foreground backdrop-blur-xl supports-[not(backdrop-filter:blur(0))]:bg-popover",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
        "transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        "data-[state=closed]:translate-y-4 data-[state=closed]:opacity-0 motion-reduce:data-[state=closed]:translate-y-0",
        className
      )}
      {...props}
    >
      <style href="prompto-cookie-banner" precedence="prompto">
        {keyframes}
      </style>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-16 size-48 rounded-full bg-brand/10 blur-3xl dark:bg-brand/15"
      />
      <button
        type="button"
        onClick={() => decide("chiuso", { statistiche: false, marketing: false })}
        aria-label="Chiudi: continua senza accettare"
        title="Chiudi: continua senza accettare"
        className="absolute top-3 right-3 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25"
      >
        <X className="size-4" aria-hidden="true" />
      </button>

      {view === "main" ? (
        <div
          className={cn(
            "relative flex gap-4 p-5",
            compact ? "flex-col" : "flex-col @[52rem]:flex-row @[52rem]:items-end @[52rem]:gap-6",
            navigated.current && "motion-safe:animate-[prompto-cookie-back_200ms_cubic-bezier(0.2,0.8,0.2,1)]"
          )}
        >
          <div className="flex flex-1 gap-3.5 pr-8">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--brand)_16%,transparent),color-mix(in_oklch,var(--brand)_6%,transparent))] text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent),inset_0_1px_0_rgb(255_255_255/0.4)] dark:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,transparent)]">
              <Cookie className="size-[18px]" />
            </span>
            <div className="grid gap-1.5">
              <h2 id={titleId} className="font-display text-[15px] font-semibold tracking-[-0.02em]">{title}</h2>
              <p id={descId} className="text-sm leading-relaxed text-muted-foreground">
                {description ?? (
                  <>
                    Usiamo cookie tecnici necessari al funzionamento del sito e, solo con il tuo consenso, cookie di statistica e marketing.
                    Puoi cambiare idea in qualsiasi momento.
                  </>
                )}{" "}
                <a href={privacyHref} className="font-medium text-foreground underline decoration-brand/40 underline-offset-4 transition-colors duration-150 hover:text-brand hover:decoration-brand rounded-sm outline-none focus-visible:ring-4 focus-visible:ring-brand/25">
                  Informativa sui cookie
                </a>
              </p>
            </div>
          </div>
          <div className={cn("flex flex-wrap items-center gap-2", compact ? "" : "sm:justify-end @[52rem]:flex-nowrap @[52rem]:shrink-0")}>
            <Button
              variant="ghost"
              className="h-9 w-full sm:w-auto"
              onClick={() => {
                navigated.current = true
                setView("preferenze")
              }}
            >
              Personalizza
            </Button>
            <Button className={choice} onClick={rejectAll}>Rifiuta</Button>
            <Button className={choice} onClick={acceptAll}>Accetta tutti</Button>
          </div>
        </div>
      ) : (
        <div className="relative grid gap-4 p-5 motion-safe:animate-[prompto-cookie-view_220ms_cubic-bezier(0.2,0.8,0.2,1)]">
          <div className="flex items-center gap-2 pr-8">
            <button
              type="button"
              onClick={() => setView("main")}
              aria-label="Torna indietro"
              className="-ml-1.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <h2 id={titleId} ref={prefsTitleRef} tabIndex={-1} className="font-display text-[15px] font-semibold tracking-[-0.02em] outline-none">
              Preferenze cookie
            </h2>
          </div>
          <p id={descId} className="-mt-2 text-sm text-muted-foreground">
            Scegli quali categorie attivare. I cookie necessari non possono essere disattivati.
          </p>
          <ul className="grid divide-y divide-border/70 overflow-hidden rounded-xl bg-muted/30 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
            {CATEGORIE.map((c) => {
              const always = c.id === "necessari"
              const checked = always ? true : prefs[c.id as "statistiche" | "marketing"]
              const sid = `${titleId}-${c.id}`
              return (
                <li
                  key={c.id}
                  data-active={checked || undefined}
                  className="group/cat flex items-start gap-3 p-3.5 transition-colors duration-200 data-active:bg-brand/[0.035] dark:data-active:bg-brand/[0.06]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] transition-colors duration-200 group-data-active/cat:text-brand dark:bg-input/30"
                  >
                    <c.icon className="size-3.5" />
                  </span>
                  <div className="grid flex-1 gap-1">
                    <label htmlFor={sid} className="flex items-center gap-2 text-sm font-semibold">
                      {c.title}
                      {always && (
                        <span className="rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] ring-1 ring-success/20 ring-inset dark:text-success">Sempre attivi</span>
                      )}
                    </label>
                    <p id={`${sid}-desc`} className="text-xs leading-relaxed text-muted-foreground">{c.description}</p>
                  </div>
                  <Switch
                    id={sid}
                    aria-describedby={`${sid}-desc`}
                    checked={checked}
                    disabled={always}
                    onCheckedChange={(v) => setPrefs((p) => ({ ...p, [c.id]: v }))}
                    className="mt-1 data-[state=checked]:bg-brand disabled:opacity-60"
                  />
                </li>
              )
            })}
          </ul>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button variant="outline" className="h-9 sm:mr-auto" onClick={() => decide("personalizzato", prefs)}>
              Salva le mie scelte
            </Button>
            <div className="flex gap-2">
              <Button className={choice} onClick={rejectAll}>Rifiuta tutti</Button>
              <Button className={choice} onClick={acceptAll}>Accetta tutti</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
