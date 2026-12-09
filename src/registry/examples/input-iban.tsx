import { Label } from "@/components/ui/label"
import { InputIban } from "@/components/ui/input-iban"

export default function InputIbanDemo() {
  return (
    <div className="grid w-full max-w-md gap-8">
      <div className="grid gap-2">
        <Label htmlFor="iban-accredito">IBAN per l'accredito</Label>
        <InputIban id="iban-accredito" />
        <p className="text-xs text-muted-foreground">
          Accettiamo conti di tutti i paesi dell'area SEPA. Prova con{" "}
          <span className="font-mono text-foreground">IT60X0542811101000000123456</span>
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="iban-italiano">IBAN italiano valido</Label>
        <InputIban id="iban-italiano" defaultValue="IT60X0542811101000000123456" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="iban-estero">IBAN tedesco, senza pulsante incolla</Label>
        <InputIban id="iban-estero" defaultValue="DE89370400440532013000" showPaste={false} />
      </div>
    </div>
  )
}
