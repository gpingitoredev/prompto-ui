import { useState } from "react"
import { Building2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { InputPartitaIva, type PartitaIvaInfo } from "@/components/ui/input-partita-iva"

export default function InputPartitaIvaDemo() {
  const [info, setInfo] = useState<PartitaIvaInfo | null>(null)

  return (
    <div className="grid w-full max-w-sm gap-7">
      <div className="grid gap-2">
        <Label htmlFor="piva-azienda">Partita IVA</Label>
        <InputPartitaIva id="piva-azienda" onValueChange={(_, i) => setInfo(i)} />
        {info?.valid ? (
          <div className="flex items-center gap-3 rounded-xl bg-card px-3.5 py-2.5 text-xs shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Building2 className="size-3.5" />
            </span>
            <span className="grid gap-0.5">
              <span className="text-muted-foreground">Codice per la fattura elettronica</span>
              <span className="font-mono text-[13px] font-semibold tracking-wider">{info.vat}</span>
            </span>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Puoi incollare anche il formato <span className="font-mono text-foreground">IT01234567897</span>
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="piva-valida">Precompilata</Label>
        <InputPartitaIva id="piva-valida" defaultValue="IT00743110157" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="piva-senza">Senza prefisso, con errore</Label>
        <InputPartitaIva id="piva-senza" showPrefix={false} defaultValue="01234567890" />
      </div>
    </div>
  )
}
