import { Accordion, AccordionItem } from "@/components/ui/accordion"

export default function AccordionDemo() {
  return (
    <Accordion className="max-w-lg">
      <AccordionItem title="È davvero tutto gratis?" defaultOpen>
        <p className="text-muted-foreground">Sì. Ogni componente è open source con licenza MIT: puoi usarlo anche in progetti commerciali.</p>
      </AccordionItem>
      <AccordionItem title="Devo installare un pacchetto npm?">
        <p className="text-muted-foreground">No. Copi il codice nel tuo progetto (o usi la CLI) e diventa tuo: lo modifichi come vuoi.</p>
      </AccordionItem>
      <AccordionItem title="A cosa serve il prompt AI?">
        <p className="text-muted-foreground">Lo incolli in Claude, Cursor o v0 per ricreare il componente nel tuo framework, con le tue convenzioni.</p>
      </AccordionItem>
    </Accordion>
  )
}
