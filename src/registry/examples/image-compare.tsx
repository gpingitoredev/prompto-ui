import { useState } from "react"
import { ImageCompare } from "@/components/ui/image-compare"
import { cn } from "@/lib/utils"

const ritratto = "https://picsum.photos/seed/costiera-amalfitana/1200/750"
const dettaglio = "https://picsum.photos/seed/borgo-toscano/800/1000"

export default function ImageCompareDemo() {
  const [value, setValue] = useState(50)

  return (
    <div className="grid w-full max-w-4xl gap-6">
      <figure className="grid gap-3">
        <ImageCompare
          before={`${ritratto}?grayscale`}
          after={ritratto}
          beforeAlt="Costiera amalfitana, foto originale in bianco e nero"
          afterAlt="Costiera amalfitana, foto colorizzata"
          labels={{ before: "Originale", after: "Colorizzata" }}
          value={value}
          onValueChange={setValue}
        />
        <figcaption className="flex items-center justify-between gap-4 text-[13px] text-muted-foreground">
          <span>
            <span className="font-medium text-foreground">Restauro fotografico</span> · trascina il divisore o usa le frecce
          </span>
          <span className="font-mono text-xs tabular-nums">{value.toLocaleString("it-IT", { maximumFractionDigits: 0 })}%</span>
        </figcaption>
      </figure>

      <div className="grid gap-6 sm:grid-cols-2">
        <figure className="grid gap-3">
          <ImageCompare
            orientation="vertical"
            className="aspect-[4/5]"
            before={`${dettaglio}?blur=6`}
            after={dettaglio}
            beforeAlt="Borgo toscano, immagine a bassa risoluzione"
            afterAlt="Borgo toscano, immagine migliorata con l'upscaling"
            labels={{ before: "Bassa risoluzione", after: "Upscaling 4×" }}
            defaultValue={40}
          />
          <figcaption className="text-[13px] text-muted-foreground">Verticale · frecce su e giù, Home/Fine per gli estremi</figcaption>
        </figure>
        <figure className="grid gap-3">
          <ImageCompare
            interaction="hover"
            className="aspect-[4/5]"
            before={
              <div className="flex size-full flex-col justify-end gap-3 bg-[linear-gradient(160deg,#e9e6f5,#cfc8ec)] p-6 text-neutral-700">
                <div className="h-3 w-24 rounded-full bg-neutral-400/50" />
                <div className="h-8 w-44 rounded-lg bg-neutral-400/60" />
                <div className="grid gap-2">
                  <div className="h-2.5 w-full rounded-full bg-neutral-400/40" />
                  <div className="h-2.5 w-4/5 rounded-full bg-neutral-400/40" />
                </div>
                <div className="h-9 w-28 rounded-[10px] bg-neutral-500/50" />
              </div>
            }
            after={
              <div className="flex size-full flex-col justify-end gap-3 bg-[radial-gradient(ellipse_at_top_right,#7b61ff,#1b1530_70%)] p-6 text-white">
                <span className="w-fit rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold ring-1 ring-white/20">Novità 2027</span>
                <p className="font-display text-2xl leading-tight font-semibold tracking-[-0.03em]">La nuova collezione è arrivata</p>
                <p className="text-sm text-white/75">Spedizione gratuita in tutta Italia fino al 31 gennaio.</p>
                <span className={cn("inline-flex h-9 w-fit items-center rounded-[10px] bg-white px-4 text-sm font-semibold text-neutral-900")}>Scopri ora</span>
              </div>
            }
            labels={{ before: "Wireframe", after: "Design" }}
            defaultValue={55}
          />
          <figcaption className="text-[13px] text-muted-foreground">Modalità hover · il divisore segue il puntatore</figcaption>
        </figure>
      </div>
    </div>
  )
}
