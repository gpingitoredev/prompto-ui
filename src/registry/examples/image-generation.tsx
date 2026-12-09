import { useCallback, useEffect, useRef, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ImageGeneration, type GeneratedImage } from "@/components/ui/image-generation"

// Segnaposto: "dipinti" fatti solo con gradienti CSS
const palettes = [
  "radial-gradient(circle at 70% 28%, oklch(0.93 0.09 85) 0 9%, transparent 10%), linear-gradient(180deg, oklch(0.72 0.12 50) 0%, oklch(0.62 0.16 20) 45%, oklch(0.38 0.1 290) 46%, oklch(0.28 0.07 270) 100%)",
  "radial-gradient(ellipse at 30% 110%, oklch(0.55 0.13 160) 0 40%, transparent 41%), radial-gradient(circle at 25% 30%, oklch(0.97 0.03 95) 0 7%, transparent 8%), linear-gradient(180deg, oklch(0.42 0.12 265), oklch(0.66 0.11 230))",
  "radial-gradient(ellipse at 50% 120%, oklch(0.3 0.05 150) 0 45%, transparent 46%), radial-gradient(ellipse at 80% 100%, oklch(0.4 0.07 150) 0 38%, transparent 39%), linear-gradient(180deg, oklch(0.85 0.07 330), oklch(0.75 0.1 30))",
  "conic-gradient(from 210deg at 60% 55%, oklch(0.6 0.2 287), oklch(0.72 0.14 200), oklch(0.82 0.12 120), oklch(0.6 0.2 287))",
  "radial-gradient(circle at 50% 45%, oklch(0.9 0.12 90) 0 12%, oklch(0.7 0.18 50) 13% 22%, transparent 23%), linear-gradient(160deg, oklch(0.25 0.05 280), oklch(0.45 0.12 320))",
  "linear-gradient(115deg, oklch(0.62 0.13 200) 0 30%, oklch(0.84 0.06 90) 30% 33%, oklch(0.55 0.1 140) 33% 70%, oklch(0.4 0.08 150) 70%)",
]

const alts = ["Tramonto sul golfo con barche", "Notte stellata sulle colline", "Alba rosa tra i pini", "Astrazione in viola e verde", "Sole basso su cielo viola", "Spiaggia e pineta in stile grafico"]

let seed = 0
const fresh = (i: number): GeneratedImage => {
  const k = (seed++ + i) % palettes.length
  return { id: `img-${seed}-${i}`, background: palettes[k], alt: alts[k], status: "pending", progress: 0 }
}

export default function ImageGenerationDemo() {
  const [count, setCount] = useState<1 | 2 | 4>(4)
  const [images, setImages] = useState<GeneratedImage[]>(() => Array.from({ length: 4 }, (_, i) => fresh(i)))
  const [note, setNote] = useState("")
  const speeds = useRef<Record<string, number>>({})

  const start = useCallback((n: number) => {
    setImages(Array.from({ length: n }, (_, i) => fresh(i)))
  }, [])

  // Avanzamento simulato con velocità diverse per ogni immagine
  useEffect(() => {
    const id = window.setInterval(() => {
      setImages((list) =>
        !list.some((img) => img.status === "pending" || img.status === "generating")
          ? list
          : list.map((img) => {
          if (img.status === "done" || img.status === "error") return img
          const speed = (speeds.current[img.id] ??= 2 + Math.random() * 4)
          const progress = Math.min(100, (img.progress ?? 0) + speed)
          return { ...img, status: progress >= 100 ? "done" : "generating", progress }
        })
      )
    }, 160)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Numero di immagini" className="inline-flex h-9 items-center gap-0.5 rounded-xl bg-muted/80 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
          {([1, 2, 4] as const).map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={count === n}
              onClick={() => {
                setCount(n)
                start(n)
              }}
              className="inline-flex h-full min-w-9 cursor-pointer items-center justify-center rounded-[9px] px-2.5 text-[13px] font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_0_0_1px_var(--border),0_1px_3px_rgb(0_0_0/0.08)] dark:aria-checked:bg-input/50 dark:aria-checked:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_var(--input)] motion-safe:active:scale-[0.97]"
            >
              {n}
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={() => start(count)}>
          <RotateCcw />
          Rigenera
        </Button>
        {note && <span className="text-xs text-muted-foreground">{note}</span>}
      </div>
      <ImageGeneration
        images={images}
        prompt="Paesaggio costiero del sud Italia al tramonto, stile poster anni '60, colori pastello, grana di stampa"
        meta={["Prompto Image 2", "1024 × 1024", "Seed 48213"]}
        onVary={(img) => setImages((list) => list.map((i) => (i.id === img.id ? fresh(list.indexOf(i)) : i)))}
        onDownload={(img) => setNote(`Scaricata: ${img.alt}`)}
      />

      <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-6">
        <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">Formato panoramico · una generazione non riuscita</span>
        <ImageGeneration
          aspectRatio="16 / 9"
          images={[
            { id: "wide-1", background: palettes[5], alt: alts[5], status: "done" },
            { id: "wide-2", alt: "Pineta al tramonto", status: "error" },
          ]}
          prompt="Banner per il sito di un lido: pineta e mare in stile grafico, tinte piatte"
          meta={["Prompto Image 2", "1792 × 1024"]}
          onVary={() => setNote("Nuova variazione richiesta")}
          onDownload={(img) => setNote(`Scaricata: ${img.alt}`)}
        />
      </div>
    </div>
  )
}
