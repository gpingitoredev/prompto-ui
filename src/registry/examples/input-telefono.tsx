import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputTelefono } from "@/components/ui/input-telefono"

export default function InputTelefonoDemo() {
  const [e164, setE164] = useState("")

  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="grid gap-2">
        <Label htmlFor="tel-cellulare">Cellulare</Label>
        <InputTelefono id="tel-cellulare" onValueChange={(v) => setE164(v)} />
        <p className="text-xs text-muted-foreground">
          {e164 ? (
            <>
              Salvato come <span className="font-mono text-foreground">{e164}</span>
            </>
          ) : (
            "Incolla un numero con +33, +49… per cambiare paese in automatico"
          )}
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="tel-ufficio">Telefono dell'ufficio</Label>
        <InputTelefono id="tel-ufficio" defaultValue="+390212345678" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="tel-estero">Contatto in Francia</Label>
        <InputTelefono id="tel-estero" defaultValue="+33612345678" />
      </div>
    </div>
  )
}
