import { CloudSun, Database, Globe, Mail } from "lucide-react"
import { ToolCall } from "@/components/ui/tool-call"

export default function ToolCallDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <p className="px-1 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">Prompto</span> sta pianificando la tua visita a Firenze · 4 strumenti
      </p>
      <ToolCall
        name="cerca_web"
        title="Ricerca sul web"
        icon={<Globe />}
        status="completed"
        duration={1240}
        defaultOpen
        input={{ query: "orari Galleria degli Uffizi dicembre 2026", lingua: "it", risultati: 3 }}
        output={{ risultati: [{ titolo: "Orari e biglietti", url: "https://www.uffizi.it/orari" }], totale: 3, cache: false }}
      />
      <ToolCall name="meteo_previsioni" title="Previsioni meteo" icon={<CloudSun />} status="running" input={{ città: "Firenze", giorni: 3 }} />
      <ToolCall
        name="interroga_database"
        title="Prenotazioni"
        icon={<Database />}
        status="error"
        duration={5020}
        defaultOpen
        input={{ tabella: "ordini", filtro: "stato = 'aperto'" }}
        error="Timeout: il database non ha risposto entro 5 secondi."
      />
      <ToolCall name="invia_email" title="Conferma via email" icon={<Mail />} status="pending" />
    </div>
  )
}
