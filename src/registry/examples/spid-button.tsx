import { useEffect, useState } from "react"
import { CieButton, SpidButton, type SpidButtonSize } from "@/components/ui/spid-button"

const sizes: SpidButtonSize[] = ["s", "m", "l", "xl"]

export default function SpidButtonDemo() {
  const [loading, setLoading] = useState<string | null>(null)
  const [size, setSize] = useState<SpidButtonSize>("m")

  useEffect(() => {
    if (!loading) return
    const t = window.setTimeout(() => setLoading(null), 2200)
    return () => window.clearTimeout(t)
  }, [loading])

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-6">
      <div className="grid w-full max-w-sm gap-5 rounded-2xl bg-card p-6 text-center shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="grid gap-1">
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">Accedi ai servizi online</p>
          <p className="text-sm text-muted-foreground">Comune di Bologna · Area personale del cittadino</p>
        </div>
        <div className="grid justify-items-center gap-3">
          <SpidButton size={size} loadingProvider={loading} onProviderSelect={(p) => setLoading(p.id)} />
          <CieButton size={size} />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          SPID e CIE sono le identità digitali per accedere ai servizi della Pubblica Amministrazione.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div role="radiogroup" aria-label="Dimensione" className="flex gap-1 rounded-full bg-muted/60 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              onClick={() => setSize(s)}
              className="h-7 min-w-9 cursor-pointer rounded-full px-2.5 text-xs font-semibold text-muted-foreground uppercase outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:aria-checked:bg-input/60"
            >
              {s}
            </button>
          ))}
        </div>
        <SpidButton size="s" variant="outline" shuffle={false} />
        <CieButton size="s" variant="outline" />
      </div>
    </div>
  )
}
