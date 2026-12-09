import { useState, type CSSProperties } from "react"
import { ColorPicker, ColorPickerPopover, formatColor, parseColor } from "@/components/ui/color-picker"

export default function ColorPickerDemo() {
  const [brand, setBrand] = useState("#7B61FF")
  const [accent, setAccent] = useState("#F97316")
  const [surface, setSurface] = useState("#F5F3FF")
  const rgba = parseColor(brand) ?? { r: 123, g: 97, b: 255, a: 1 }

  return (
    <div className="grid w-full max-w-4xl gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      <div className="justify-self-center rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <ColorPicker value={brand} onValueChange={setBrand} />
      </div>

      <div className="grid gap-6">
        <div className="grid gap-1">
          <h3 className="font-display text-[17px] leading-tight font-semibold tracking-[-0.02em]">Tema del negozio</h3>
          <p className="text-[13px] text-muted-foreground">Personalizza i colori della vetrina di «Bottega Lucchesi». Le modifiche si vedono subito nell'anteprima.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="grid gap-1.5">
            <span className="text-[13px] font-medium">Primario</span>
            <ColorPickerPopover value={brand} onValueChange={setBrand} />
          </div>
          <div className="grid gap-1.5">
            <span className="text-[13px] font-medium">Accento</span>
            <ColorPickerPopover value={accent} onValueChange={setAccent} alpha={false} formats={["hex", "oklch"]} />
          </div>
          <div className="grid gap-1.5">
            <span className="text-[13px] font-medium">Sfondo</span>
            <ColorPickerPopover value={surface} onValueChange={setSurface} swatches={["#FFFFFF", "#F5F3FF", "#FFF7ED", "#F0FDF4", "#F8FAFC", "#18181B"]} />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl shadow-[0_0_0_1px_var(--border),0_12px_32px_-16px_rgb(0_0_0/0.18)]" style={{ background: surface }}>
          <div className="grid gap-3 p-5 text-neutral-900">
            <span className="w-fit rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white" style={{ background: accent }}>
              Saldi d'inverno −30%
            </span>
            <p className="font-display text-xl leading-tight font-semibold tracking-[-0.03em]">Ceramiche dipinte a mano, dalla Toscana a casa tua</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-9 items-center rounded-[10px] px-4 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_6px_18px_-6px_var(--b)]" style={{ background: brand, "--b": brand } as CSSProperties}>
                Scopri la collezione
              </span>
              <span className="inline-flex h-9 items-center rounded-[10px] px-4 text-sm font-semibold" style={{ color: brand }}>
                Chi siamo
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-black/5 bg-white/60 px-5 py-2.5 font-mono text-[11px] text-neutral-600">
            <span>{formatColor(rgba, "hex")}</span>
            <span>{formatColor(rgba, "rgb")}</span>
            <span>{formatColor(rgba, "oklch")}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
