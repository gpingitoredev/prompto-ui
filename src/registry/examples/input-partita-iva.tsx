import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputPartitaIva, type PartitaIvaInfo } from "@/components/ui/input-partita-iva"

export default function InputPartitaIvaDemo() {
  const [info, setInfo] = useState<PartitaIvaInfo | null>(null)

  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="grid gap-2">
        <Label htmlFor="piva-azienda">Partita IVA</Label>
        <InputPartitaIva id="piva-azienda" onValueChange={(_, i) => setInfo(i)} />
        <p className="text-xs text-muted-foreground">
          {info?.valid ? (
            <>
              Per la fattura elettronica: <span className="font-mono text-foreground">{info.vat}</span>
            </>
          ) : (
            <>
              Puoi incollare anche il formato <span className="font-mono text-foreground">IT01234567897</span>
            </>
          )}
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="piva-valida">Precompilata</Label>
        <InputPartitaIva id="piva-valida" defaultValue="IT00743110157" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="piva-senza">Senza prefisso IT</Label>
        <InputPartitaIva id="piva-senza" showPrefix={false} defaultValue="01234567890" />
      </div>
    </div>
  )
}
