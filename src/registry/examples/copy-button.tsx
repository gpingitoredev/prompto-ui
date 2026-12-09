import { CopyButton } from "@/components/ui/copy-button"

export default function CopyButtonDemo() {
  const command = "npx shadcn@latest add https://prompto.dev/r/copy-button.json"
  return (
    <div className="grid w-full max-w-lg gap-6">
      <div className="flex items-center gap-2 rounded-xl bg-muted/55 py-1.5 pr-1.5 pl-4 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]">
        <code className="min-w-0 flex-1 truncate font-mono text-[13px]">
          <span className="text-muted-foreground select-none">$ </span>
          {command}
        </code>
        <CopyButton value={command} variant="ghost" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <CopyButton value="PROMPTO-24-XQ7F">Copia codice</CopyButton>
        <CopyButton value="https://prompto.app/invito/a9f3" variant="default">Copia link di invito</CopyButton>
        <CopyButton value="#7B61FF" variant="secondary" tooltip="Copia colore" />
      </div>

      <div className="flex items-center justify-between rounded-xl bg-card px-4 py-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="grid gap-0.5">
          <span className="text-xs text-muted-foreground">Chiave API pubblica</span>
          <span className="font-mono text-sm">pk_live_51Hx…Q2vA</span>
        </div>
        <CopyButton value="pk_live_51HxExampleKeyQ2vA" tooltip="Copia chiave" />
      </div>
    </div>
  )
}
