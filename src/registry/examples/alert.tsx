import { AlertCircle, CheckCircle2, Info } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AlertDemo() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <Alert variant="success">
        <CheckCircle2 />
        <AlertTitle>Pagamento riuscito! Il tuo ordine è in preparazione.</AlertTitle>
      </Alert>
      <Alert>
        <Info />
        <AlertTitle>Aggiornamento disponibile</AlertTitle>
        <AlertDescription>Una nuova versione è pronta. Riavvia l'app per installarla.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Impossibile elaborare il pagamento.</AlertTitle>
        <AlertDescription>
          <p>Controlla i dati di fatturazione e riprova.</p>
          <ul className="list-inside list-disc text-sm">
            <li>Verifica i dati della carta</li>
            <li>Assicurati di avere fondi sufficienti</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  )
}
