import * as React from "react"
import {
  CircleAlert,
  CircleCheck,
  CloudUpload,
  File as FileIcon,
  FileArchive,
  FileCode,
  FileImage,
  FileMusic,
  FileSpreadsheet,
  FileText,
  FileVideoCamera,
  RotateCw,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Utilità ───────────────── */

/** Formatta i byte in modo leggibile (es. "2,4 MB"). */
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const units = ["KB", "MB", "GB", "TB"]
  let value = bytes / 1024
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  return `${new Intl.NumberFormat("it-IT", { maximumFractionDigits: value < 10 ? 1 : 0 }).format(value)} ${units[i]}`
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true
  const rules = accept.split(",").map((r) => r.trim().toLowerCase()).filter(Boolean)
  const name = file.name.toLowerCase()
  const type = (file.type || "").toLowerCase()
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule)
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

function describeAccept(accept?: string) {
  if (!accept) return null
  return accept
    .split(",")
    .map((r) => r.trim())
    .map((r) => (r.endsWith("/*") ? r.slice(0, -2).toUpperCase() : r.replace(/^\./, "").replace(/^.*\//, "").toUpperCase()))
    .join(", ")
}

export type FileKind = "image" | "video" | "audio" | "pdf" | "archive" | "code" | "sheet" | "other"

export function getFileKind(file: Pick<File, "name" | "type">): FileKind {
  const type = file.type
  const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
  if (type.startsWith("image/")) return "image"
  if (type.startsWith("video/")) return "video"
  if (type.startsWith("audio/")) return "audio"
  if (type === "application/pdf" || ext === "pdf") return "pdf"
  if (["zip", "rar", "7z", "gz", "tar"].includes(ext)) return "archive"
  if (["xls", "xlsx", "csv", "ods", "numbers"].includes(ext)) return "sheet"
  if (["js", "ts", "tsx", "jsx", "json", "html", "css", "md", "py", "go"].includes(ext)) return "code"
  return "other"
}

const kindIcon: Record<FileKind, React.ComponentType<{ className?: string }>> = {
  image: FileImage,
  video: FileVideoCamera,
  audio: FileMusic,
  pdf: FileText,
  archive: FileArchive,
  code: FileCode,
  sheet: FileSpreadsheet,
  other: FileIcon,
}

/* ───────────────── Area di rilascio ───────────────── */

export interface FileRejection {
  file: File
  errors: string[]
}

export interface FileDropzoneProps extends Omit<React.ComponentProps<"div">, "onDrop" | "title"> {
  /** Tipi accettati, come l'attributo `accept` (es. "image/*,.pdf"). */
  accept?: string
  /** Dimensione massima per file, in byte. */
  maxSize?: number
  /** Numero massimo di file in totale (considera anche `currentCount`). */
  maxFiles?: number
  /** File già presenti nell'elenco, per il conteggio di `maxFiles`. */
  currentCount?: number
  multiple?: boolean
  disabled?: boolean
  /** Chiamato con i file validi. */
  onFilesAccepted?: (files: File[]) => void
  /** Chiamato con i file scartati e i motivi. */
  onFilesRejected?: (rejections: FileRejection[]) => void
  title?: React.ReactNode
  description?: React.ReactNode
}

export function FileDropzone({
  accept,
  maxSize,
  maxFiles,
  currentCount = 0,
  multiple = true,
  disabled = false,
  onFilesAccepted,
  onFilesRejected,
  title,
  description,
  className,
  ...props
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const [rejections, setRejections] = React.useState<FileRejection[]>([])
  const dragDepth = React.useRef(0)
  const descId = React.useId()
  const errId = React.useId()

  const handleFiles = (list: FileList | null) => {
    if (!list || disabled) return
    const incoming = Array.from(list)
    const accepted: File[] = []
    const rejected: FileRejection[] = []
    let slots = maxFiles != null ? Math.max(maxFiles - currentCount, 0) : Infinity
    for (const file of multiple ? incoming : incoming.slice(0, 1)) {
      const errors: string[] = []
      if (!matchesAccept(file, accept)) errors.push(`Formato non supportato${accept ? ` (accettati: ${describeAccept(accept)})` : ""}`)
      if (maxSize != null && file.size > maxSize) errors.push(`File troppo grande: ${formatBytes(file.size)} (massimo ${formatBytes(maxSize)})`)
      if (errors.length === 0 && slots <= 0) errors.push(`Limite raggiunto: puoi caricare al massimo ${maxFiles} file`)
      if (errors.length) rejected.push({ file, errors })
      else {
        accepted.push(file)
        slots--
      }
    }
    setRejections(rejected)
    if (accepted.length) onFilesAccepted?.(accepted)
    if (rejected.length) onFilesRejected?.(rejected)
  }

  const open = () => {
    if (!disabled) inputRef.current?.click()
  }

  const hints = [
    describeAccept(accept),
    maxSize != null ? `fino a ${formatBytes(maxSize)}` : null,
    maxFiles != null ? `max ${maxFiles} file` : null,
  ].filter(Boolean)

  return (
    <div data-slot="file-dropzone" className={cn("flex w-full flex-col gap-3", className)} {...props}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-describedby={cn(descId, rejections.length > 0 && errId) || undefined}
        data-dragging={dragging || undefined}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            open()
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault()
          if (disabled) return
          dragDepth.current++
          setDragging(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) e.dataTransfer.dropEffect = "copy"
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          dragDepth.current = Math.max(dragDepth.current - 1, 0)
          if (dragDepth.current === 0) setDragging(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          dragDepth.current = 0
          setDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        className={cn(
          "group relative isolate flex cursor-pointer flex-col items-center justify-center gap-3.5 overflow-hidden rounded-2xl bg-muted/45 px-6 py-10 text-center outline-none transition-[background-color,box-shadow] duration-200 ease-out",
          "hover:bg-muted/70 dark:bg-input/15 dark:hover:bg-input/25",
          "focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-brand/20 dark:focus-visible:bg-input/15",
          "data-dragging:bg-brand/[0.05] data-dragging:ring-4 data-dragging:ring-brand/15 dark:data-dragging:bg-brand/10",
          // Alone di luce violet che sale dal basso durante il trascinamento
          "before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(120%_90%_at_50%_120%,color-mix(in_oklch,var(--brand)_22%,transparent),transparent_70%)] before:opacity-0 before:transition-opacity before:duration-300 data-dragging:before:opacity-100",
          disabled && "pointer-events-none cursor-not-allowed opacity-50"
        )}
      >
        {/* Bordo tratteggiato disegnato in SVG: curve morbide e "formiche in marcia" durante il trascinamento */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible text-foreground/15 transition-colors duration-200 group-hover:text-brand/45 group-focus-visible:text-brand group-data-dragging:text-brand dark:text-foreground/20">
          <rect
            width="100%"
            height="100%"
            rx="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray="7 7"
            strokeLinecap="round"
            className="motion-safe:group-data-dragging:animate-[prompto-dropzone-march_600ms_linear_infinite]"
          />
        </svg>
        <style href="prompto-file-dropzone" precedence="prompto">{`@keyframes prompto-dropzone-march{to{stroke-dashoffset:-14}}@keyframes prompto-dropzone-shine{from{transform:translateX(-100%)}to{transform:translateX(250%)}}`}</style>
        <div
          aria-hidden
          className={cn(
            "relative flex size-12 items-center justify-center rounded-xl bg-card text-brand shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_-8px_rgb(0_0_0/0.15)] transition-[transform,box-shadow] duration-300 ease-out motion-reduce:transition-none dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]",
            "motion-safe:group-hover:-translate-y-0.5 motion-safe:group-data-dragging:-translate-y-1 motion-safe:group-data-dragging:scale-105",
            "group-data-dragging:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,transparent),0_8px_24px_-8px_var(--brand)]"
          )}
        >
          <CloudUpload className="size-5 transition-transform duration-300 ease-out motion-safe:group-data-dragging:-translate-y-0.5" />
        </div>
        <div className="grid gap-1">
          <p className="font-display text-[15px] font-semibold tracking-[-0.01em]">
            {title ?? (
              <>
                <span className="group-data-dragging:hidden">
                  Trascina qui i file o <span className="font-semibold text-brand underline-offset-4 group-hover:underline">sfoglia</span>
                </span>
                <span className="hidden text-brand group-data-dragging:inline">Rilascia per caricare</span>
              </>
            )}
          </p>
          <p id={descId} className="text-xs text-muted-foreground">
            {description ?? (hints.length ? hints.join(" · ") : "Qualsiasi tipo di file")}
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </div>

      <div id={errId} aria-live="polite">
        {rejections.length > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl bg-destructive/[0.06] px-3.5 py-2.5 text-sm ring-1 ring-inset ring-destructive/20 motion-safe:animate-in dark:bg-destructive/10">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
            <ul className="grid flex-1 gap-1">
              {rejections.map((r, i) => (
                <li key={i} className="min-w-0">
                  <span className="font-medium break-all">{r.file.name}</span>
                  <span className="text-muted-foreground"> — {r.errors.join("; ")}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              aria-label="Chiudi avviso"
              onClick={() => setRejections([])}
              className="-m-1 cursor-pointer rounded-lg p-1 text-muted-foreground outline-none transition-colors duration-150 hover:bg-destructive/10 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ───────────────── Elenco file ───────────────── */

export function FileList({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="file-list" aria-label="File selezionati" className={cn("grid gap-2", className)} {...props} />
}

export type FileItemStatus = "idle" | "uploading" | "done" | "error"

export interface FileItemProps extends Omit<React.ComponentProps<"li">, "children"> {
  file: File
  /** Avanzamento 0–100 (mostrato durante `uploading`). */
  progress?: number
  status?: FileItemStatus
  error?: string
  /** Mostra la miniatura per le immagini (default true). */
  preview?: boolean
  onRemove?: () => void
  onRetry?: () => void
}

export function FileItem({ file, progress = 0, status = "idle", error, preview = true, onRemove, onRetry, className, ...props }: FileItemProps) {
  const kind = getFileKind(file)
  const Icon = kindIcon[kind]
  const [url, setUrl] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!preview || kind !== "image") return
    const u = URL.createObjectURL(file)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [file, kind, preview])

  const pct = Math.round(Math.min(Math.max(progress, 0), 100))

  return (
    <li
      data-slot="file-item"
      data-status={status}
      className={cn(
        "group/file relative flex items-center gap-3 overflow-hidden rounded-xl p-2.5 pr-3 motion-safe:animate-in bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        "data-[status=error]:shadow-[0_0_0_1px_color-mix(in_oklch,var(--destructive)_35%,transparent)] dark:data-[status=error]:shadow-[0_0_0_1px_color-mix(in_oklch,var(--destructive)_35%,transparent)]",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-brand/10 text-brand ring-1 ring-inset ring-brand/15 dark:bg-brand/15",
          status === "error" && "bg-destructive/10 text-destructive ring-destructive/20"
        )}
      >
        {url ? <img src={url} alt="" className="size-full object-cover" /> : <Icon aria-hidden className="size-[18px]" />}
      </div>

      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-sm font-semibold" title={file.name}>
            {file.name}
          </p>
          {status === "uploading" && <span className="shrink-0 text-xs font-semibold text-brand tabular-nums">{pct}%</span>}
        </div>
        {status === "uploading" ? (
          <div
            role="progressbar"
            aria-label={`Caricamento di ${file.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-1.5 overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/50"
          >
            <div
              className="relative h-full overflow-hidden rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.2),transparent)] shadow-[0_0_8px_-1px_var(--brand)] transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${pct}%` }}
            >
              <span className="absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.45),transparent)] motion-safe:animate-[prompto-dropzone-shine_1.4s_ease-in-out_infinite] motion-reduce:hidden" />
            </div>
          </div>
        ) : (
          <p className={cn("flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums", status === "error" && "font-medium text-destructive")}>
            <span className={status === "error" ? "min-w-0 text-pretty" : "truncate"}>{status === "error" ? (error ?? "Caricamento non riuscito") : formatBytes(file.size)}</span>
            {status === "done" && (
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-success">
                <span aria-hidden>·</span>
                <CircleCheck aria-hidden className="size-3.5" />
                Caricato
              </span>
            )}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {status === "error" && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            aria-label={`Riprova il caricamento di ${file.name}`}
            className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92]"
          >
            <RotateCw aria-hidden className="size-3.5" />
          </button>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={status === "uploading" ? `Annulla il caricamento di ${file.name}` : `Rimuovi ${file.name}`}
            className="flex size-7 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92]"
          >
            <X aria-hidden className="size-3.5" />
          </button>
        )}
      </div>
    </li>
  )
}
