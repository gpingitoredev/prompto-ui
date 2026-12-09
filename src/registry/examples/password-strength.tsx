import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { PasswordStrength } from "@/components/ui/password-strength"

export default function PasswordStrengthDemo() {
  return (
    <form className="grid w-full max-w-sm gap-5 rounded-xl border bg-card p-6 shadow-sm" onSubmit={(e) => e.preventDefault()}>
      <div className="grid gap-1">
        <h3 className="font-medium">Crea una nuova password</h3>
        <p className="text-sm text-muted-foreground">Usa una frase lunga e difficile da indovinare.</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="ps-new">Nuova password</Label>
        <PasswordStrength id="ps-new" defaultValue="Prompto2026" placeholder="••••••••" />
      </div>
      <Button type="submit" className="w-full">Aggiorna password</Button>
    </form>
  )
}
