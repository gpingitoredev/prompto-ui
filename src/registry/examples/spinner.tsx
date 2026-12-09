import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function SpinnerDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-8">
      <div className="flex items-center gap-6 text-muted-foreground">
        <Spinner className="size-3" />
        <Spinner />
        <Spinner className="size-6" />
        <Spinner className="size-8 text-foreground" />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button disabled size="sm">
          <Spinner label="Salvataggio in corso" />
          Salvataggio…
        </Button>
        <Button variant="outline" disabled size="sm">
          <Spinner label="Caricamento" />
          Caricamento
        </Button>
        <Badge variant="secondary">
          <Spinner label="Sincronizzazione" />
          Sincronizzazione
        </Badge>
      </div>

      <div className="flex w-full items-center gap-3 rounded-xl bg-card p-4 text-sm shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <Spinner className="text-muted-foreground" label="Elaborazione del pagamento" />
        <div className="flex flex-1 flex-col">
          <span className="font-medium">Elaborazione del pagamento</span>
          <span className="text-muted-foreground">Non chiudere questa finestra.</span>
        </div>
        <span className="text-muted-foreground tabular-nums">149,00 €</span>
      </div>
    </div>
  )
}
