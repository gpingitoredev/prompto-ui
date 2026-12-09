import { CopyButton } from "@/components/ui/copy-button"

const surface =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function CopyButtonDemo() {
  const command = "npx shadcn@latest add https://prompto.dev/r/copy-button.json"
  return (
    <div className="grid w-full min-w-0 max-w-lg grid-cols-1 gap-5">
      <div className="flex min-w-0 items-center gap-2 rounded-xl bg-muted/55 py-1.5 pr-1.5 pl-4 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]">
        <code className="min-w-0 flex-1 truncate font-mono text-[13px]">
          <span className="text-brand select-none">$ </span>
          {command}
        </code>
        <CopyButton value={command} variant="ghost" tooltip="Copia comando" />
      </div>

      <div className={`${surface} divide-y divide-border/70`}>
        {[
          ["IBAN", "IT60 X054 2811 1010 0000 0123 456", "IT60X0542811101000000123456"],
          ["Partita IVA", "IT 01234567890", "01234567890"],
          ["Chiave API pubblica", "pk_live_51Hx…Q2vA", "pk_live_51HxExampleKeyQ2vA"],
        ].map(([label, shown, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-4 py-3">
            <div className="grid min-w-0 gap-0.5">
              <span className="text-xs font-medium text-muted-foreground">{label}</span>
              <span className="truncate font-mono text-sm tabular-nums">{shown}</span>
            </div>
            <CopyButton value={value} tooltip={`Copia ${label.toLowerCase()}`} />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <CopyButton value="PROMPTO-24-XQ7F">Copia codice</CopyButton>
        <CopyButton value="https://prompto.app/invito/a9f3" variant="brand" copiedLabel="Link copiato!">Copia link di invito</CopyButton>
        <CopyButton value="#7B61FF" variant="secondary" tooltip="Copia colore" />
      </div>
    </div>
  )
}
