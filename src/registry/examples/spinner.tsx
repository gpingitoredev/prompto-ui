import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function SpinnerDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-8">
      <div className="flex items-end gap-6">
        {[
          ["size-3", "12"],
          ["size-4", "16"],
          ["size-6", "24"],
          ["size-8 text-brand", "32"],
        ].map(([cls, px]) => (
          <div key={px} className="flex flex-col items-center gap-2 text-muted-foreground">
            <Spinner className={cls} />
            <span className="font-mono text-[10px]">{px}px</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button disabled size="sm" variant="brand">
          <Spinner label="Salvataggio in corso" />
          Salvataggio…
        </Button>
        <Button variant="outline" disabled size="sm">
          <Spinner label="Caricamento" />
          Caricamento
        </Button>
        <Badge>
          <Spinner label="Sincronizzazione" />
          Sincronizzazione
        </Badge>
      </div>

      <div className={`${card} flex w-full items-center gap-3 p-4 text-sm`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
          <Spinner className="size-5" label="Elaborazione del pagamento" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">Elaborazione del pagamento</span>
          <span className="text-muted-foreground">Non chiudere questa finestra.</span>
        </div>
        <span className="font-display font-semibold tabular-nums">149,00 €</span>
      </div>
    </div>
  )
}
