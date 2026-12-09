import { ArrowUpRight, FolderOpen, Plus, SearchX, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-[1.3fr_1fr]">
      <Empty className="border bg-card/40">
        <EmptyHeader>
          <EmptyMedia variant="stack">
            <FolderOpen />
          </EmptyMedia>
          <EmptyTitle>Nessun progetto</EmptyTitle>
          <EmptyDescription>
            Non hai ancora creato nessun progetto. Inizia dal primo o importane uno esistente.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" variant="brand">
              <Plus />
              Crea progetto
            </Button>
            <Button size="sm" variant="outline">
              <Upload />
              Importa
            </Button>
          </div>
          <Button variant="link" size="sm" className="text-muted-foreground">
            Scopri di più <ArrowUpRight />
          </Button>
        </EmptyContent>
      </Empty>

      <Empty className="rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] md:p-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchX />
          </EmptyMedia>
          <EmptyTitle>Nessun risultato</EmptyTitle>
          <EmptyDescription>
            Nessun cliente corrisponde a «Aurora Milano». Prova con un altro nome o <a href="#">azzera i filtri</a>.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" variant="outline">Cancella ricerca</Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
