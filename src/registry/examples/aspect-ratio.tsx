import * as React from "react"
import { PlayIcon, RotateCcwIcon } from "lucide-react"
import { AspectRatio, AspectRatioCaption, AspectRatioImage } from "@/components/ui/aspect-ratio"
import { Button } from "@/components/ui/button"

export default function AspectRatioExample() {
  const [seed, setSeed] = React.useState(0)
  const [videoReady, setVideoReady] = React.useState(false)

  React.useEffect(() => {
    setVideoReady(false)
    const t = window.setTimeout(() => setVideoReady(true), 1800)
    return () => window.clearTimeout(t)
  }, [seed])

  return (
    <div className="grid w-full max-w-3xl gap-4">
      <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
        <AspectRatio ratio="16/9">
          <AspectRatioImage
            key={`hero-${seed}`}
            src={`https://picsum.photos/seed/dolomiti-${seed}/960/540`}
            alt="Panorama delle Dolomiti al tramonto"
            zoomOnHover
          />
          <AspectRatioCaption>
            <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
            Dolomiti, Val di Funes · 16:9
          </AspectRatioCaption>
        </AspectRatio>

        <AspectRatio ratio="4/3" loading={!videoReady}>
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,color-mix(in_oklch,var(--brand)_35%,transparent),transparent_60%),linear-gradient(160deg,oklch(0.28_0.04_285),oklch(0.16_0.02_285))]" />
          <div className="absolute inset-0 grid place-items-center">
            <button
              type="button"
              aria-label="Riproduci il video di presentazione"
              className="grid size-14 cursor-pointer place-items-center rounded-full bg-white/90 text-neutral-900 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.5)] outline-none transition-transform duration-150 hover:scale-105 focus-visible:ring-4 focus-visible:ring-brand/40 motion-safe:active:scale-[0.97]"
            >
              <PlayIcon className="ml-0.5 size-5 fill-current" aria-hidden="true" />
            </button>
          </div>
          <span className="absolute top-3 left-3 rounded-full bg-black/40 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur">2:48</span>
          <span className="absolute right-3 bottom-3 text-xs font-medium text-white/80">Video · 4:3</span>
        </AspectRatio>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <AspectRatio ratio={1} variant="inset">
          <AspectRatioImage key={`a-${seed}`} src={`https://picsum.photos/seed/espresso-${seed}/400/400`} alt="Tazzina di espresso" zoomOnHover />
        </AspectRatio>
        <AspectRatio ratio={1} variant="inset">
          <AspectRatioImage key={`b-${seed}`} src={`https://picsum.photos/seed/portofino-${seed}/400/400`} alt="Porto di Portofino" zoomOnHover />
        </AspectRatio>
        <AspectRatio ratio={1} variant="inset">
          <AspectRatioImage src="https://esempio.invalid/foto-mancante.jpg" alt="Foto del prodotto" />
        </AspectRatio>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">Skeleton luminoso durante il caricamento, dissolvenza all'arrivo, stato di errore curato.</p>
        <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
          <RotateCcwIcon aria-hidden="true" />
          Ricarica
        </Button>
      </div>
    </div>
  )
}
