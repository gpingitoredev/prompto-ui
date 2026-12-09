import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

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
        <AlertDescription>
          <p>La versione 2.4 è pronta. Riavvia l'app per installarla: ci vorrà meno di un minuto.</p>
          <div className="mt-1.5 flex gap-2">
            <Button size="sm" variant="brand">Riavvia ora</Button>
            <Button size="sm" variant="ghost">Più tardi</Button>
          </div>
        </AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTriangle />
        <AlertTitle>Spazio di archiviazione quasi esaurito</AlertTitle>
        <AlertDescription>Hai usato 9,2 GB su 10 GB. Libera spazio o passa al piano Pro.</AlertDescription>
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
