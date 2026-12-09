import { useState } from "react"
import { Check, KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PasswordStrength, getPasswordStrength } from "@/components/ui/password-strength"
import { cn } from "@/lib/utils"

export default function PasswordStrengthDemo() {
  const [password, setPassword] = useState("Prompto2026")
  const [conferma, setConferma] = useState("")
  const coincide = conferma.length > 0 && conferma === password
  const errata = conferma.length > 0 && !password.startsWith(conferma)
  const pronta = getPasswordStrength(password) >= 3 && coincide

  return (
    <form
      className="grid w-full max-w-sm gap-6 rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="flex items-start gap-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
          <KeyRound className="size-[18px]" aria-hidden="true" />
        </span>
        <div className="grid gap-1">
          <h3 className="font-display text-[17px] font-semibold leading-tight tracking-[-0.02em]">Crea una nuova password</h3>
          <p className="text-[13px] text-muted-foreground">Meglio una frase lunga che una parola complicata.</p>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ps-new">Nuova password</Label>
        <PasswordStrength id="ps-new" value={password} onValueChange={setPassword} placeholder="Almeno 8 caratteri" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ps-confirm">Conferma password</Label>
        <div className="relative">
          <Input
            id="ps-confirm"
            type="password"
            autoComplete="new-password"
            value={conferma}
            onChange={(e) => setConferma(e.target.value)}
            aria-invalid={errata || undefined}
            aria-describedby="ps-confirm-msg"
            className={cn("pr-10", conferma && "tracking-[0.12em]")}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 right-3 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-success text-white shadow-[0_2px_6px_-2px_var(--success)] transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.3,1.4,0.6,1)] motion-reduce:transition-none dark:text-background",
              coincide ? "scale-100 opacity-100" : "scale-50 opacity-0"
            )}
          >
            <Check className="size-3" strokeWidth={3.5} />
          </span>
        </div>
        <p id="ps-confirm-msg" aria-live="polite" className={cn("min-h-4 text-xs", errata ? "font-medium text-destructive" : "text-muted-foreground")}>
          {errata ? "Le password non coincidono." : coincide ? "Le password coincidono." : "Ripeti la password per conferma."}
        </p>
      </div>

      <Button type="submit" variant="brand" className="w-full" disabled={!pronta}>
        Aggiorna password
      </Button>
    </form>
  )
}
