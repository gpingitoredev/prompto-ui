import * as React from "react"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2 self-center text-sm font-semibold tracking-tight">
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

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.63c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.39 0 1.78.74 2.99.72 1.24-.02 2.02-1.12 2.77-2.23.88-1.28 1.24-2.52 1.26-2.59-.03-.01-2.41-.93-2.44-3.68zM14.1 5.88c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28z" />
    </svg>
  )
}

export default function LoginSemplice() {
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden bg-muted/40 p-4 sm:p-6 md:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_45%,black,transparent)]"
      />
      <div className="relative flex w-full max-w-sm flex-col gap-6">
        <Logo />
        <Card className="gap-6 shadow-lg shadow-black/[0.03]">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Bentornato</CardTitle>
            <CardDescription>Accedi con il tuo account Google o Apple</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="w-full" type="button">
                <GoogleIcon />
                Google
              </Button>
              <Button variant="outline" className="w-full" type="button">
                <AppleIcon />
                Apple
              </Button>
            </div>
            <div className="relative text-center text-xs uppercase tracking-wide text-muted-foreground after:absolute after:inset-x-0 after:top-1/2 after:-z-0 after:border-t">
              <span className="relative z-10 bg-card px-2">oppure con l'email</span>
            </div>
            <form className="flex flex-col gap-5" onSubmit={onSubmit}>
              <div className="grid gap-2">
                <Label htmlFor="ls-email">Email</Label>
                <Input id="ls-email" type="email" placeholder="nome@azienda.it" autoComplete="email" required />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="ls-password">Password</Label>
                  <a href="#" className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
                    Password dimenticata?
                  </a>
                </div>
                <div className="relative">
                  <Input
                    id="ls-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Nascondi password" : "Mostra password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              <Label htmlFor="ls-remember" className="font-normal text-muted-foreground">
                <Checkbox id="ls-remember" defaultChecked />
                Ricordami su questo dispositivo
              </Label>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="animate-spin" />}
                {loading ? "Accesso in corso…" : "Accedi"}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground">
              Non hai un account?{" "}
              <a href="#" className="font-medium text-foreground underline underline-offset-4">
                Registrati gratis
              </a>
            </p>
          </CardContent>
        </Card>
        <p className="text-balance px-6 text-center text-xs leading-relaxed text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-foreground">
          Continuando accetti i <a href="#">Termini di servizio</a> e confermi di aver letto l'
          <a href="#">Informativa sulla privacy</a>.
        </p>
      </div>
    </div>
  )
}
