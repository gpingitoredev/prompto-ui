import * as React from "react"
import { ImageOffIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Testi ───────────────────────── */

export interface AspectRatioLabels {
  /** Testo per screen reader mentre l'immagine si carica. */
  loading: string
  /** Messaggio mostrato se l'immagine non si carica. */
  error: string
}

export const aspectRatioLabelsIt: AspectRatioLabels = {
  loading: "Caricamento immagine…",
  error: "Immagine non disponibile",
}

const CSS = `@keyframes prompto-ar-shimmer{from{transform:translateX(-100%)}to{transform:translateX(100%)}}`

/** Accetta un numero (1.777) o una stringa "16/9", "16:9", "4/3"… */
export type AspectRatioValue = number | `${number}/${number}` | `${number}:${number}`

function toNumber(ratio: AspectRatioValue): number {
  if (typeof ratio === "number") return ratio > 0 ? ratio : 1
  const [w, h] = ratio.split(/[/:]/).map(Number)
  return w > 0 && h > 0 ? w / h : 1
}

/* ───────────────────────── AspectRatio ───────────────────────── */

export type AspectRatioVariant = "frame" | "plain" | "inset"

const frames: Record<AspectRatioVariant, string> = {
  /** Cornice Prompto: curva generosa, anello sottile e ombra stratificata. */
  frame:
    "rounded-2xl bg-muted shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)] dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
  /** Superficie incassata, come i campi morbidi. */
  inset: "rounded-xl bg-muted/55 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]",
  plain: "",
}

export interface AspectRatioProps extends React.ComponentProps<"div"> {
  /** Rapporto larghezza/altezza. Default 16/9. */
  ratio?: AspectRatioValue
  /** Stile della cornice. Default "frame". */
  variant?: AspectRatioVariant
  /** Mostra uno skeleton luminoso sopra il contenuto (es. mentre un video si prepara). */
  loading?: boolean
  labels?: Partial<AspectRatioLabels>
}

export function AspectRatio({
  ratio = 16 / 9,
  variant = "frame",
  loading = false,
  labels,
  className,
  style,
  children,
  ...props
}: AspectRatioProps) {
  const l = { ...aspectRatioLabelsIt, ...labels }
  return (
    <div
      data-slot="aspect-ratio"
      data-variant={variant}
      aria-busy={loading || undefined}
      className={cn(
        "group/ar relative isolate w-full overflow-hidden",
        "[&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover [&>video]:absolute [&>video]:inset-0 [&>video]:size-full [&>video]:object-cover [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:size-full",
        frames[variant],
        className
      )}
      style={{ aspectRatio: String(toNumber(ratio)), ...style }}
      {...props}
    >
      {children}
      {loading && <AspectRatioSkeleton label={l.loading} />}
    </div>
  )
}

/* ───────────────────────── Skeleton ───────────────────────── */

function AspectRatioSkeleton({ label, className }: { label?: string; className?: string }) {
  return (
    <div
      data-slot="aspect-ratio-skeleton"
      role={label ? "status" : undefined}
      className={cn("absolute inset-0 z-10 overflow-hidden bg-muted dark:bg-input/40", className)}
    >
      <style href="prompto-aspect-ratio" precedence="prompto">
        {CSS}
      </style>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(100deg,transparent_20%,rgb(255_255_255/0.55)_50%,transparent_80%)] motion-safe:animate-[prompto-ar-shimmer_1.6s_ease-in-out_infinite] motion-reduce:opacity-0 dark:bg-[linear-gradient(100deg,transparent_20%,rgb(255_255_255/0.06)_50%,transparent_80%)]"
      />
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <div className="size-10 rounded-full bg-background/60 shadow-[inset_0_0_0_1px_var(--border)] motion-safe:animate-pulse dark:bg-input/40" />
      </div>
      {label && <span className="sr-only">{label}</span>}
    </div>
  )
}

/* ───────────────────────── AspectRatioImage ───────────────────────── */

export interface AspectRatioImageProps extends React.ComponentProps<"img"> {
  /** Mostra lo skeleton finché l'immagine non è caricata. Default true. */
  skeleton?: boolean
  /** Contenuto alternativo in caso di errore. */
  fallback?: React.ReactNode
  /** Leggero zoom al passaggio del mouse sulla cornice. Default false. */
  zoomOnHover?: boolean
  labels?: Partial<AspectRatioLabels>
}

/**
 * Immagine che riempie il contenitore AspectRatio: skeleton con luccichio durante il caricamento,
 * dissolvenza morbida all'arrivo, stato di errore curato.
 */
export function AspectRatioImage({
  skeleton = true,
  fallback,
  zoomOnHover = false,
  labels,
  className,
  onLoad,
  onError,
  src,
  alt = "",
  ref,
  ...props
}: AspectRatioImageProps) {
  const l = { ...aspectRatioLabelsIt, ...labels }
  const [status, setStatus] = React.useState<"loading" | "loaded" | "error">("loading")
  const imgRef = React.useRef<HTMLImageElement | null>(null)

  // Reset quando cambia la sorgente; le immagini già in cache risultano "complete" subito.
  React.useLayoutEffect(() => {
    const img = imgRef.current
    if (img?.complete && img.naturalWidth > 0) setStatus("loaded")
    else setStatus("loading")
  }, [src])

  const setRefs = (node: HTMLImageElement | null) => {
    imgRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) (ref as React.RefObject<HTMLImageElement | null>).current = node
  }

  return (
    <>
      {status !== "error" && (
        <img
          ref={setRefs}
          src={src}
          alt={alt}
          data-slot="aspect-ratio-image"
          data-status={status}
          onLoad={(e) => {
            setStatus("loaded")
            onLoad?.(e)
          }}
          onError={(e) => {
            setStatus("error")
            onError?.(e)
          }}
          className={cn(
            "absolute inset-0 size-full object-cover",
            "transition-[opacity,scale,filter] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            "data-[status=loading]:scale-[1.02] data-[status=loading]:opacity-0 data-[status=loading]:blur-sm motion-reduce:data-[status=loading]:scale-100 motion-reduce:data-[status=loading]:blur-none",
            zoomOnHover && "motion-safe:group-hover/ar:scale-[1.03]",
            className
          )}
          {...props}
        />
      )}
      {skeleton && status === "loading" && <AspectRatioSkeleton label={l.loading} />}
      {status === "error" &&
        (fallback ?? (
          <div
            data-slot="aspect-ratio-error"
            role="img"
            aria-label={alt ? `${l.error}: ${alt}` : l.error}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[repeating-linear-gradient(135deg,transparent_0_10px,color-mix(in_oklch,var(--border)_55%,transparent)_10px_11px)] text-muted-foreground"
          >
            <span className="grid size-10 place-items-center rounded-full bg-background shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/40">
              <ImageOffIcon className="size-4" aria-hidden="true" />
            </span>
            <span className="px-2 text-center text-xs font-medium text-balance">{l.error}</span>
          </div>
        ))}
    </>
  )
}

/* ───────────────────────── Didascalia sovrapposta ───────────────────────── */

/** Didascalia in vetro smerigliato ancorata al bordo inferiore del contenitore. */
export function AspectRatioCaption({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="aspect-ratio-caption"
      className={cn(
        "absolute inset-x-3 bottom-3 z-20 flex items-center gap-2 rounded-xl bg-background/75 px-3 py-2 text-xs font-medium text-foreground backdrop-blur-md",
        "shadow-[0_0_0_1px_color-mix(in_oklch,var(--border)_70%,transparent),0_8px_24px_-12px_rgb(0_0_0/0.3)] dark:bg-background/60",
        className
      )}
      {...props}
    />
  )
}
