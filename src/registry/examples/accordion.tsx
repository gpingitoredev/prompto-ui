import { CreditCard, Package, RotateCcw } from "lucide-react"
import { Accordion, AccordionItem } from "@/components/ui/accordion"

export default function AccordionDemo() {
  return (
    <div className="grid w-full max-w-lg gap-10">
      <Accordion>
        <AccordionItem title="È davvero tutto gratis?" defaultOpen>
          <p>Sì. Ogni componente è open source con licenza MIT: puoi usarlo anche in progetti commerciali, senza attribuzione obbligatoria.</p>
        </AccordionItem>
        <AccordionItem title="Devo installare un pacchetto npm?">
          <p>No. Copi il codice nel tuo progetto (o usi la CLI) e diventa tuo: lo modifichi come vuoi, senza dipendenze nascoste.</p>
        </AccordionItem>
        <AccordionItem title="A cosa serve il prompt AI?">
          <p>Lo incolli in Claude, Cursor o v0 per ricreare il componente nel tuo framework, rispettando le tue convenzioni.</p>
        </AccordionItem>
      </Accordion>

      <Accordion variant="card" aria-label="Domande sull’ordine">
        <AccordionItem icon={<Package />} title="Quando arriva il mio ordine?" defaultOpen>
          <p>Gli ordini confermati entro le 14:00 partono in giornata. In Italia la consegna richiede 24–48 ore lavorative.</p>
        </AccordionItem>
        <AccordionItem icon={<RotateCcw />} title="Posso restituire un prodotto?">
          <p>Hai 30 giorni dalla consegna per il reso gratuito. Avvia la richiesta da “I miei ordini” e stampa l’etichetta.</p>
        </AccordionItem>
        <AccordionItem icon={<CreditCard />} title="Quali metodi di pagamento accettate?">
          <p>Carte di credito e debito, PayPal, Satispay e bonifico bancario per gli ordini aziendali sopra i 500 €.</p>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
