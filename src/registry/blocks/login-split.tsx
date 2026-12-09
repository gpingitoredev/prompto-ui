import * as React from "react"
import { ArrowRight, Loader2, Mail, Star } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function Logo({ className }: { className?: string }) {
  return (
    <a href="#" className={className ?? "flex items-center gap-2 text-sm font-semibold tracking-tight"}>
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

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  )
}

/** Pannello visivo: sempre scuro (eccezione voluta ai token) per un contrasto costante in tema chiaro e scuro. */
function VisualPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-neutral-950 text-white lg:flex lg:flex-col">
      {/* Bagliori di colore costruiti con gradienti radiali */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-90"
        style={{
          backgroundImage: [
            "radial-gradient(60% 50% at 85% 10%, oklch(0.55 0.2 275 / 0.55), transparent 70%)",
            "radial-gradient(50% 45% at 10% 90%, oklch(0.65 0.17 200 / 0.4), transparent 70%)",
            "radial-gradient(40% 35% at 60% 60%, oklch(0.6 0.22 330 / 0.25), transparent 70%)",
          ].join(","),
        }}
      />
      {/* Griglia sottile in SVG con dissolvenza */}
      <svg aria-hidden="true" className="absolute inset-0 size-full [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]">
        <defs>
          <pattern id="login-split-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0v32" fill="none" stroke="white" strokeOpacity="0.07" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#login-split-grid)" />
      </svg>
      {/* Anelli concentrici */}
      <svg aria-hidden="true" viewBox="0 0 400 400" className="absolute -top-24 -right-24 size-[28rem] text-white/10">
        {[60, 100, 140, 180].map((r) => (
          <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" />
        ))}
        <circle cx="340" cy="200" r="5" fill="white" fillOpacity="0.7" />
        <circle cx="200" cy="60" r="3.5" fill="white" fillOpacity="0.5" />
      </svg>

      <div className="relative flex flex-1 flex-col justify-between p-10 xl:p-14">
        <div className="flex items-center gap-2 text-sm text-white/70">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Tutti i sistemi operativi
        </div>

        <figure className="max-w-lg">
          <div className="flex gap-0.5 text-amber-300" aria-label="Valutazione 5 su 5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-4 fill-current" aria-hidden="true" />
            ))}
          </div>
          <blockquote className="mt-6 text-2xl leading-snug font-medium tracking-tight text-balance xl:text-3xl">
            “Con Orbita abbiamo dimezzato i tempi di chiusura dei progetti. Il team ora lavora su un'unica fonte di verità, e si vede.”
          </blockquote>
          <figcaption className="mt-8 flex items-center gap-4">
            <Avatar fallback="GR" className="size-11 bg-white/10 ring-1 ring-white/20 [&>span]:bg-transparent [&>span]:text-sm [&>span]:text-white" />
            <div>
              <div className="font-medium">Giulia Romano</div>
              <div className="text-sm text-white/60">Head of Operations, Ferro &amp; Vetro</div>
            </div>
          </figcaption>
        </figure>

        <dl className="grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
          {[
            ["12.000+", "team attivi"],
            ["99,98%", "uptime nel 2026"],
            ["4,9/5", "su 2.300 recensioni"],
          ].map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd className="text-xl font-semibold tracking-tight tabular-nums">{v}</dd>
              <dd className="mt-1 text-xs text-white/60">{l}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

export default function LoginSplit() {
  const [loading, setLoading] = React.useState(false)
  const [mode, setMode] = React.useState<"password" | "link">("password")

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex items-center justify-between">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Nuovo qui?{" "}
            <a href="#" className="font-medium text-foreground underline-offset-4 hover:underline">
              Crea un account
            </a>
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">Accedi al tuo spazio di lavoro</h1>
              <p className="text-sm text-balance text-muted-foreground">
                Inserisci le tue credenziali per continuare da dove avevi lasciato.
              </p>
            </div>

            <form className="mt-8 flex flex-col gap-5" onSubmit={onSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="lsp-email">Email di lavoro</Label>
                <Input id="lsp-email" type="email" placeholder="marco.bianchi@azienda.it" autoComplete="email" required />
              </div>
              {mode === "password" && (
                <div className="grid gap-2 animate-fade">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="lsp-password">Password</Label>
                    <a href="#" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                      Password dimenticata?
                    </a>
                  </div>
                  <Input id="lsp-password" type="password" autoComplete="current-password" required />
                </div>
              )}
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : null}
                {mode === "password" ? "Accedi" : "Inviami il link di accesso"}
                {!loading && <ArrowRight />}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              oppure
              <span className="h-px flex-1 bg-border" />
            </div>

            <div className="grid gap-3">
              <Button variant="outline" size="lg" className="w-full">
                <GoogleIcon />
                Continua con Google
              </Button>
              <Button variant="outline" size="lg" className="w-full" onClick={() => setMode((m) => (m === "password" ? "link" : "password"))}>
                <Mail />
                {mode === "password" ? "Accedi con un link via email" : "Accedi con la password"}
              </Button>
            </div>

            <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
              Proteggiamo il tuo account con crittografia end-to-end e accesso SSO per le aziende. Leggi la nostra{" "}
              <a href="#" className="underline underline-offset-4 hover:text-foreground">
                Informativa sulla privacy
              </a>
              .
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">© 2026 Orbita S.r.l. · P.IVA 01234567890</p>
      </div>
      <VisualPanel />
    </div>
  )
}
