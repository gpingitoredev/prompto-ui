import * as React from "react"
import { AlertTriangle, Check, Copy, Download, Maximize2, Shuffle, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"

/* ───────────────── Tipi e testi ───────────────── */

export type GeneratedImageStatus = "pending" | "generating" | "done" | "error"

export interface GeneratedImage {
  id: string
  /** URL dell'immagine; in alternativa `background` (gradiente CSS) per segnaposto */
  src?: string
  /** Sfondo CSS usato al posto di src (es. un gradiente) */
  background?: string
  alt: string
  status: GeneratedImageStatus
  /** Avanzamento 0–100 durante "generating" */
  progress?: number
}

export interface ImageGenerationLabels {
  prompt: string
  generating: string
  queued: string
  error: string
  download: string
  vary: string
  zoom: string
  copyPrompt: string
  copied: string
  close: string
  /** Nome accessibile dell'immagine i di n */
  image: (index: number, total: number, alt: string) => string
  /** Annuncio a generazione conclusa */
  done: (n: number) => string
  /** Riepilogo durante la generazione */
  progress: (pct: number) => string
}

export const imageGenerationLabelsIt: ImageGenerationLabels = {
  prompt: "Prompt",
  generating: "Generazione in corso",
  queued: "In coda",
  error: "Generazione non riuscita",
  download: "Scarica",
  vary: "Crea variazione",
  zoom: "Ingrandisci",
  copyPrompt: "Copia prompt",
  copied: "Prompt copiato",
  close: "Chiudi",
  image: (i, n, alt) => `Immagine ${i} di ${n}: ${alt}`,
  done: (n) => (n === 1 ? "Immagine pronta" : `${n} immagini pronte`),
  progress: (pct) => `Generazione al ${pct}%`,
}

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] bg-black/45 text-white outline-none backdrop-blur-md transition-[background-color,transform] duration-150 hover:bg-black/65 focus-visible:ring-4 focus-visible:ring-white/40 motion-safe:active:scale-[0.92] [&_svg]:size-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_2px_8px_rgb(0_0_0/0.2)]"

/* ───────────────── Tessera ───────────────── */

function ImageSurface({ image, className }: { image: GeneratedImage; className?: string }) {
  if (image.src) return <img src={image.src} alt="" draggable={false} className={cn("size-full object-cover", className)} />
  return <div aria-hidden="true" className={cn("size-full", className)} style={{ background: image.background ?? "var(--muted)" }} />
}

function ImageTile({
  image,
  index,
  total,
  aspectRatio,
  labels,
  onDownload,
  onVary,
  onZoom,
  large,
}: {
  image: GeneratedImage
  index: number
  total: number
  aspectRatio: string
  labels: ImageGenerationLabels
  onDownload?: (img: GeneratedImage) => void
  onVary?: (img: GeneratedImage) => void
  onZoom: (img: GeneratedImage) => void
  large: boolean
}) {
  const pct = Math.round(Math.min(100, Math.max(0, image.progress ?? 0)))
  const generating = image.status === "generating" || image.status === "pending"
  const p = image.status === "done" ? 1 : image.status === "generating" ? pct / 100 : 0
  // Sfocatura che si risolve con l'avanzamento
  const blur = (1 - p) * 28
  const done = image.status === "done"
  const canDownload = !!(onDownload || image.src)

  const download = () => {
    if (onDownload) return onDownload(image)
    if (!image.src) return
    const a = document.createElement("a")
    a.href = image.src
    a.download = `${image.id}.png`
    a.click()
  }

  return (
    <figure
      role="group"
      aria-label={labels.image(index + 1, total, image.alt)}
      aria-busy={generating || undefined}
      data-status={image.status}
      className={cn(
        "group/img @container/img relative m-0 overflow-hidden bg-muted shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05),0_10px_24px_-14px_rgb(0_0_0/0.25)] dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--border)]",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_0_0_1px_rgb(0_0_0/0.04)]",
        large ? "rounded-2xl" : "rounded-xl"
      )}
      style={{ aspectRatio }}
    >
      {image.status !== "error" && (
        <div
          className={cn(
            "absolute inset-0 transition-[filter,transform,opacity] duration-500 ease-out motion-reduce:transition-none",
            done && "motion-safe:group-hover/img:scale-[1.03]"
          )}
          style={{
            filter: done ? undefined : `blur(${blur}px) saturate(${0.6 + p * 0.4})`,
            transform: done ? undefined : `scale(${1.12 - p * 0.1})`,
            opacity: image.status === "pending" ? 0.35 : 1,
          }}
        >
          <ImageSurface image={image} />
        </div>
      )}

      {/* Grana e shimmer durante la generazione */}
      {generating && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(110deg,transparent_30%,rgb(255_255_255/0.22)_50%,transparent_70%)] bg-[length:220%_100%] mix-blend-overlay motion-safe:animate-[prompto-img-sheen_1.8s_linear_infinite]"
        />
      )}

      {generating && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
          {image.status === "generating" ? (
            <span
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={labels.generating}
              className={cn("font-display font-semibold tabular-nums drop-shadow-[0_1px_8px_rgb(0_0_0/0.35)]", large ? "text-3xl" : "text-lg")}
            >
              {pct}%
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[11.5px] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.15)] backdrop-blur-md">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-white/80 motion-safe:animate-pulse" />
              {labels.queued}
            </span>
          )}
          {image.status === "generating" && (
            <span className="absolute inset-x-3 bottom-3 h-1 overflow-hidden rounded-full bg-white/25 shadow-[inset_0_1px_1px_rgb(0_0_0/0.15)] backdrop-blur-sm">
              <span
                className="block h-full rounded-full bg-[linear-gradient(90deg,oklch(0.86_0.09_290),white)] shadow-[0_0_8px_rgb(255_255_255/0.7)] transition-[width] duration-300 ease-out motion-reduce:transition-none"
                style={{ width: `${pct}%` }}
              />
            </span>
          )}
        </div>
      )}

      {image.status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[repeating-linear-gradient(135deg,transparent_0_8px,color-mix(in_oklch,var(--destructive)_6%,transparent)_8px_9px)] p-2 text-center text-destructive @[14rem]/img:gap-2 @[14rem]/img:p-3">
          <span className="hidden size-9 items-center justify-center rounded-full bg-destructive/10 ring-1 ring-destructive/20 ring-inset @[14rem]/img:flex">
            <AlertTriangle aria-hidden="true" className="size-4" />
          </span>
          <span className="text-[12px] leading-tight font-semibold @[14rem]/img:text-[12.5px]">{labels.error}</span>
          {onVary && (
            <button type="button" onClick={() => onVary(image)} className="inline-flex h-7 max-w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-[9px] bg-card px-2 text-[11.5px] font-semibold whitespace-nowrap @[14rem]/img:mt-1 @[14rem]/img:px-2.5 @[14rem]/img:text-[12px] text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] outline-none transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]">
              <Shuffle aria-hidden="true" className="size-3.5" />
              {labels.vary}
            </button>
          )}
        </div>
      )}

      {done && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onZoom(image)}
            className="absolute inset-0 cursor-zoom-in outline-none focus-visible:shadow-[inset_0_0_0_3px_var(--brand)] motion-safe:animate-[prompto-img-reveal_600ms_ease-out]"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/35 to-transparent opacity-0 transition-opacity duration-200 group-focus-within/img:opacity-100 group-hover/img:opacity-100 [@media(hover:none)]:opacity-100" />
          <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition-[opacity,translate] duration-200 group-focus-within/img:opacity-100 group-hover/img:opacity-100 motion-safe:translate-y-1 motion-safe:group-hover/img:translate-y-0 motion-safe:group-focus-within/img:translate-y-0 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
            {canDownload && (
              <button type="button" className={actionBtn} aria-label={labels.download} title={labels.download} onClick={download}>
                <Download aria-hidden="true" />
              </button>
            )}
            {onVary && (
              <button type="button" className={actionBtn} aria-label={labels.vary} title={labels.vary} onClick={() => onVary(image)}>
                <Shuffle aria-hidden="true" />
              </button>
            )}
            <button type="button" className={actionBtn} aria-label={labels.zoom} title={labels.zoom} onClick={() => onZoom(image)}>
              <Maximize2 aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </figure>
  )
}

/* ───────────────── Componente ───────────────── */

export interface ImageGenerationProps extends React.ComponentProps<"div"> {
  /** 1, 2 o 4 immagini */
  images: GeneratedImage[]
  prompt: string
  /** Rapporto d'aspetto CSS (default "1 / 1") */
  aspectRatio?: string
  /** Chip informative sotto il prompt (modello, formato…) */
  meta?: string[]
  onDownload?: (image: GeneratedImage) => void
  onVary?: (image: GeneratedImage) => void
  labels?: Partial<ImageGenerationLabels>
}

export function ImageGeneration({ images, prompt, aspectRatio = "1 / 1", meta = [], onDownload, onVary, labels, className, ...props }: ImageGenerationProps) {
  const l = { ...imageGenerationLabelsIt, ...labels }
  const [zoomed, setZoomed] = React.useState<GeneratedImage | null>(null)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])

  const count = images.length
  const generating = images.some((i) => i.status === "generating" || i.status === "pending")
  const avg = count ? Math.round(images.reduce((a, i) => a + (i.status === "done" ? 100 : i.status === "generating" ? (i.progress ?? 0) : 0), 0) / count) : 0
  const ready = images.filter((i) => i.status === "done").length
  const zoomedLive = zoomed ? (images.find((i) => i.id === zoomed.id) ?? zoomed) : null

  return (
    <div data-slot="image-generation" className={cn("flex w-full flex-col gap-3", className)} {...props}>
      <div className={cn("grid gap-2", count === 1 ? "grid-cols-1" : "grid-cols-2", count === 1 && "max-w-md")}>
        {images.map((img, i) => (
          <ImageTile
            key={img.id}
            image={img}
            index={i}
            total={count}
            aspectRatio={aspectRatio}
            labels={l}
            onDownload={onDownload}
            onVary={onVary}
            onZoom={setZoomed}
            large={count === 1}
          />
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-[10px] ring-1 ring-inset transition-colors duration-300",
            generating ? "bg-brand/10 text-brand ring-brand/20" : "bg-card text-muted-foreground ring-border dark:bg-input/30"
          )}
        >
          <Sparkles className={cn("size-4", generating && "motion-safe:animate-pulse")} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10.5px] font-semibold tracking-[0.09em] text-muted-foreground uppercase">
            {l.prompt}
            {generating && <span className="ml-2 tracking-normal normal-case text-brand tabular-nums">· {l.progress(avg)}</span>}
          </p>
          <p className="mt-0.5 text-[13.5px] leading-5 text-foreground/90">{prompt}</p>
          {meta.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {meta.map((m) => (
                <span key={m} className="inline-flex h-5 items-center rounded-full bg-card px-2 text-[11px] font-medium text-muted-foreground tabular-nums ring-1 ring-border ring-inset dark:bg-white/5">
                  {m}
                </span>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label={copied ? l.copied : l.copyPrompt}
          title={l.copyPrompt}
          onClick={() => navigator.clipboard?.writeText(prompt).then(() => setCopied(true), () => {})}
          className={cn(
            "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92]",
            copied && "text-success hover:text-success"
          )}
        >
          {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
        </button>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? l.copied : !generating && ready > 0 ? l.done(ready) : ""}
      </span>

      <Dialog open={!!zoomed} onOpenChange={(o) => !o && setZoomed(null)}>
        <DialogContent showCloseButton={false} className="gap-3 p-3 sm:max-w-3xl">
          {zoomedLive && (
            <>
              <div className="overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--border)]" style={{ aspectRatio }}>
                <ImageSurface image={zoomedLive} />
              </div>
              <div className="flex items-center gap-3 px-1 pb-1">
                <div className="min-w-0 flex-1">
                  <DialogTitle className="truncate font-display text-[15px] font-semibold tracking-[-0.02em]">{zoomedLive.alt}</DialogTitle>
                  <DialogDescription className="line-clamp-1 text-[13px]">{prompt}</DialogDescription>
                </div>
                {onVary && (
                  <button
                    type="button"
                    onClick={() => {
                      onVary(zoomedLive)
                      setZoomed(null)
                    }}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-card px-3 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]"
                  >
                    <Shuffle aria-hidden="true" className="size-4" />
                    {l.vary}
                  </button>
                )}
                {(onDownload || zoomedLive.src) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onDownload) onDownload(zoomedLive)
                      else if (zoomedLive.src) {
                        const a = document.createElement("a")
                        a.href = zoomedLive.src
                        a.download = `${zoomedLive.id}.png`
                        a.click()
                      }
                    }}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-primary px-3 text-sm font-semibold text-primary-foreground outline-none bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)] transition-[background-color,transform] duration-150 hover:bg-primary/92 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.4)]"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    {l.download}
                  </button>
                )}
                <DialogClose
                  aria-label={l.close}
                  title={l.close}
                  className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
                >
                  <X aria-hidden="true" className="size-4" />
                </DialogClose>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <style href="prompto-image-generation" precedence="prompto">{`@keyframes prompto-img-sheen{from{background-position:120% 0}to{background-position:-120% 0}}@keyframes prompto-img-reveal{from{box-shadow:inset 0 0 0 2px color-mix(in oklch,var(--brand) 70%,transparent)}to{box-shadow:inset 0 0 0 2px transparent}}`}</style>
    </div>
  )
}
