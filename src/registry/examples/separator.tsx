import { Separator } from "@/components/ui/separator"

const stats = [
  ["128", "Componenti"],
  ["24", "Blocchi"],
  ["2", "Lingue"],
]

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-sm">
      <div className="flex flex-col gap-1.5">
        <h4 className="font-display text-[17px] leading-none font-semibold tracking-[-0.02em]">Prompto UI</h4>
        <p className="text-sm text-muted-foreground">Componenti open source per React e Tailwind CSS.</p>
      </div>

      <Separator className="my-5" />

      <nav aria-label="Collegamenti" className="flex h-5 items-center gap-4 text-sm font-medium">
        {["Documentazione", "Componenti", "Blocchi"].map((l, i) => (
          <span key={l} className="contents">
            {i > 0 && <Separator orientation="vertical" decorative />}
            <a href="#" className="rounded text-foreground/80 outline-none transition-colors hover:text-brand focus-visible:ring-4 focus-visible:ring-brand/25">
              {l}
            </a>
          </span>
        ))}
      </nav>

      <div className="mt-7 flex h-14 items-center rounded-2xl bg-muted/50 px-2 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
        {stats.map(([n, l], i) => (
          <span key={l} className="contents">
            {i > 0 && <Separator orientation="vertical" decorative fade className="h-8 self-center" />}
            <div className="grid min-w-0 flex-1 text-center">
              <span className="font-display text-lg leading-tight font-semibold tabular-nums">{n}</span>
              <span className="text-[11px] text-muted-foreground">{l}</span>
            </div>
          </span>
        ))}
      </div>

      <Separator label="oppure" fade decorative className="mt-7" />
    </div>
  )
}
