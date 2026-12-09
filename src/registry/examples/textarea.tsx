import { useState } from "react"
import { Paperclip } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const MAX = 280

export default function TextareaDemo() {
  const [testo, setTesto] = useState("Ciao! Vorrei capire se il piano Team include anche la fatturazione elettronica.")
  const restanti = MAX - testo.length
  const quasiPieno = restanti <= 40

  return (
    <div className="grid w-full min-w-0 max-w-md grid-cols-1 gap-8">
      <div className="grid min-w-0 grid-cols-1 gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="ta-msg">Messaggio al supporto</Label>
          <span
            id="ta-count"
            aria-live="polite"
            className={cn(
              "text-xs font-medium tabular-nums transition-colors duration-150",
              restanti < 0 ? "text-destructive" : quasiPieno ? "text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))]" : "text-muted-foreground"
            )}
          >
            {restanti} caratteri rimasti
          </span>
        </div>
        <Textarea
          id="ta-msg"
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
          placeholder="Descrivi il problema con qualche dettaglio…"
          aria-invalid={restanti < 0 || undefined}
          aria-describedby="ta-count ta-hint"
        />
        <div className="flex items-center justify-between gap-3">
          <p id="ta-hint" className="min-w-0 text-[13px] text-muted-foreground">
            Rispondiamo di solito entro 2 ore lavorative.
          </p>
          <div className="flex shrink-0 gap-2">
            <Button variant="ghost" size="icon" aria-label="Allega un file">
              <Paperclip />
            </Button>
            <Button variant="brand" disabled={restanti < 0 || testo.trim().length === 0}>
              Invia
            </Button>
          </div>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-2">
        <Label htmlFor="ta-bio">Biografia</Label>
        <Textarea id="ta-bio" aria-invalid defaultValue="Designer" aria-describedby="ta-bio-err" />
        <p id="ta-bio-err" className="text-[13px] font-medium text-destructive">
          Scrivi almeno 20 caratteri per presentarti.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-2">
        <Label htmlFor="ta-dis">Note interne</Label>
        <Textarea id="ta-dis" disabled placeholder="Solo gli amministratori possono scrivere qui." />
      </div>
    </div>
  )
}
