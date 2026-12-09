import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputCodiceFiscale, type CodiceFiscaleInfo } from "@/components/ui/input-codice-fiscale"

export default function InputCodiceFiscaleDemo() {
  const [info, setInfo] = useState<CodiceFiscaleInfo | null>(null)

  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="grid gap-2">
        <Label htmlFor="cf-titolare">Codice fiscale del titolare</Label>
        <InputCodiceFiscale id="cf-titolare" showDetails onValueChange={(_, i) => setInfo(i)} />
        {!info?.valid && (
          <p className="text-xs text-muted-foreground">
            Prova con <span className="font-mono text-foreground">RSSMRA85T10A562S</span>
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cf-omocodia">Codice omocodico</Label>
        <InputCodiceFiscale id="cf-omocodia" defaultValue="BNCLRA92M55H5LMP" showDetails />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cf-errore">Con errore di battitura</Label>
        <InputCodiceFiscale id="cf-errore" defaultValue="RSSMRA85T10A562T" showStructure={false} />
      </div>
    </div>
  )
}
