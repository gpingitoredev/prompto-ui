import { useState } from "react"
import { ArrowRight, Download, Plus, Sparkles, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-[88px_1fr] sm:items-center">
      <span className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{label}</span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

export default function ButtonDemo() {
  const [saving, setSaving] = useState(false)

  const save = () => {
    setSaving(true)
    window.setTimeout(() => setSaving(false), 1600)
  }

  return (
    <div className="grid w-full max-w-xl gap-5">
      <Row label="Varianti">
        <Button>Continua <ArrowRight /></Button>
        <Button variant="brand"><Sparkles /> Genera con AI</Button>
        <Button variant="secondary">Secondario</Button>
        <Button variant="outline">Contorno</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Scopri di più</Button>
      </Row>
      <Row label="Dimensioni">
        <Button size="sm" variant="outline">Piccolo</Button>
        <Button variant="outline">Medio</Button>
        <Button size="lg" variant="outline">Grande</Button>
        <Button size="icon-sm" variant="outline" aria-label="Scarica"><Download /></Button>
        <Button size="icon" aria-label="Aggiungi"><Plus /></Button>
      </Row>
      <Row label="Stati">
        <Button loading={saving} onClick={save} className="min-w-36">
          {saving ? "Salvataggio…" : "Salva modifiche"}
        </Button>
        <Button variant="destructive"><Trash2 /> Elimina</Button>
        <Button variant="outline" disabled>Non disponibile</Button>
      </Row>
    </div>
  )
}
