import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputCodiceFiscale, isValidCodiceFiscale } from "@/components/ui/input-codice-fiscale"

const ESEMPIO = "RSSMRA85T10A562S"

export default function InputCodiceFiscaleDemo() {
  const [cf, setCf] = useState("")

  return (
    <div className="grid w-full max-w-sm gap-7">
      <div className="grid gap-2">
        <Label htmlFor="cf-titolare">Codice fiscale del titolare</Label>
        <InputCodiceFiscale
          id="cf-titolare"
          showDetails
          value={cf}
          onValueChange={setCf}
        />
        {!isValidCodiceFiscale(cf) && (
          <p className="text-xs text-muted-foreground">
            Nessun codice sotto mano?{" "}
            <button
              type="button"
              onClick={() => setCf(ESEMPIO)}
              className="cursor-pointer rounded font-mono font-medium text-brand underline decoration-brand/30 underline-offset-4 outline-none transition-colors hover:decoration-brand focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              Usa {ESEMPIO}
            </button>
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
