import { ArrowUpRight, FolderOpen, Plus, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

export default function EmptyDemo() {
  return (
    <Empty className="w-full max-w-xl border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpen />
        </EmptyMedia>
        <EmptyTitle>Nessun progetto</EmptyTitle>
        <EmptyDescription>
          Non hai ancora creato nessun progetto. Inizia creando il tuo primo progetto o importandone uno esistente.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm">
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
  )
}
