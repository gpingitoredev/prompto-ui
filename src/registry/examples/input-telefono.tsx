import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputTelefono } from "@/components/ui/input-telefono"

export default function InputTelefonoDemo() {
  const [e164, setE164] = useState("")

  return (
    <div className="grid w-full max-w-sm gap-7">
      <div className="grid gap-2">
        <Label htmlFor="tel-cellulare">Cellulare</Label>
        <InputTelefono id="tel-cellulare" onValueChange={(v) => setE164(v)} />
        <p className="text-xs text-muted-foreground">
          {e164 ? (
            <>
              Salvato nel formato E.164:{" "}
              <span className="rounded-md bg-brand/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-brand">{e164}</span>
            </>
          ) : (
            "Incolla un numero con +33, +49… e il paese cambia da solo."
          )}
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="tel-ufficio">Telefono dell'ufficio · fisso</Label>
        <InputTelefono id="tel-ufficio" defaultValue="+390212345678" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="tel-estero">Referente in Francia</Label>
        <InputTelefono id="tel-estero" defaultValue="+33612345678" />
      </div>
    </div>
  )
}
