import * as React from "react"
import { ArrowUp, Check, ChevronDown, FileText, Mic, Paperclip, Square, X } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Contesto ───────────────── */

export type PromptInputStatus = "idle" | "submitted" | "generating"

export interface PromptInputAttachment {
  id: string
  file: File
  /** URL di anteprima (solo immagini) */
  url?: string
}

export interface PromptInputLabels {
  /** Overlay mostrato durante il trascinamento di file */
  dropFiles: string
  /** Segnaposto della textarea */
  placeholder: string
  /** aria-label della textarea */
  message: string
  /** aria-label della lista allegati */
  attachments: string
  /** aria-label del pulsante rimuovi allegato */
  removeAttachment: (fileName: string) => string
  attachFile: string
  dictate: string
  stopDictation: string
  /** aria-label del selettore modello */
  model: string
  send: string
  /** title del pulsante invia */
  sendTitle: string
  stopGeneration: string
  /** title del pulsante interrompi */
  stopTitle: string
  /** Testo per screen reader quando si supera il limite */
  limitExceeded: string
  /** Formatta un numero (contatore) */
  formatNumber: (n: number) => string
  /** Formatta una dimensione in byte */
  formatBytes: (n: number) => string
}

function formatBytesIt(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`
}

export const promptInputLabelsIt: PromptInputLabels = {
  dropFiles: "Rilascia i file per allegarli",
  placeholder: "Chiedi qualsiasi cosa…",
  message: "Messaggio",
  attachments: "Allegati",
  removeAttachment: (name) => `Rimuovi ${name}`,
  attachFile: "Allega file",
  dictate: "Detta messaggio",
  stopDictation: "Interrompi dettatura",
  model: "Modello",
  send: "Invia messaggio",
  sendTitle: "Invia (Invio)",
  stopGeneration: "Interrompi generazione",
  stopTitle: "Interrompi",
  limitExceeded: "limite superato",
  formatNumber: (n) => n.toLocaleString("it-IT"),
  formatBytes: formatBytesIt,
}

interface PromptInputContextValue {
  labels: PromptInputLabels
  value: string
  setValue: (value: string) => void
  attachments: PromptInputAttachment[]
  addFiles: (files: FileList | File[]) => void
  removeAttachment: (id: string) => void
  status: PromptInputStatus
  disabled: boolean
  maxLength?: number
  submit: () => void
  stop: () => void
  canSubmit: boolean
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null)

export function usePromptInput() {
  const ctx = React.useContext(PromptInputContext)
  if (!ctx) throw new Error("I componenti PromptInput* vanno usati dentro <PromptInput>")
  return ctx
}

let attachmentSeed = 0

/* ───────────────── Radice ───────────────── */

export interface PromptInputProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Chiamata con testo e allegati. Il campo viene svuotato automaticamente in modalità non controllata. */
  onSubmit?: (message: { text: string; files: File[] }) => void
  /** Chiamata dal pulsante Stop durante la generazione */
  onStop?: () => void
  status?: PromptInputStatus
  disabled?: boolean
  /** Limite di caratteri: abilita il contatore e blocca l'invio oltre soglia */
  maxLength?: number
  /** Tipi accettati per gli allegati (es. "image/*,.pdf") */
  accept?: string
  /** Testi dell'interfaccia, condivisi con tutti i sotto-componenti (default: italiano) */
  labels?: Partial<PromptInputLabels>
}

export function PromptInput({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  status = "idle",
  disabled = false,
  maxLength,
  accept,
  labels: labelsProp,
  className,
  children,
  ...props
}: PromptInputProps) {
  const labels = React.useMemo(() => ({ ...promptInputLabelsIt, ...labelsProp }), [labelsProp])
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : inner
  const [attachments, setAttachments] = React.useState<PromptInputAttachment[]>([])
  const [dragging, setDragging] = React.useState(false)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const attachmentsRef = React.useRef(attachments)
  attachmentsRef.current = attachments

  React.useEffect(() => () => attachmentsRef.current.forEach((a) => a.url && URL.revokeObjectURL(a.url)), [])

  const setValue = React.useCallback(
    (v: string) => {
      if (!controlled) setInner(v)
      onValueChange?.(v)
    },
    [controlled, onValueChange]
  )

  const addFiles = React.useCallback(
    (list: FileList | File[]) => {
      const files = Array.from(list).filter((f) => !accept || matchesAccept(f, accept))
      if (!files.length) return
      setAttachments((prev) => [
        ...prev,
        ...files.map((file) => ({
          id: `att-${++attachmentSeed}`,
          file,
          url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
        })),
      ])
    },
    [accept]
  )

  const removeAttachment = React.useCallback((id: string) => {
    setAttachments((prev) => {
      const gone = prev.find((a) => a.id === id)
      if (gone?.url) URL.revokeObjectURL(gone.url)
      return prev.filter((a) => a.id !== id)
    })
    textareaRef.current?.focus()
  }, [])

  const busy = status !== "idle"
  const tooLong = maxLength !== undefined && value.length > maxLength
  const canSubmit = !disabled && !busy && !tooLong && (value.trim().length > 0 || attachments.length > 0)

  const submit = React.useCallback(() => {
    if (!canSubmit) return
    onSubmit?.({ text: value.trim(), files: attachments.map((a) => a.file) })
    attachments.forEach((a) => a.url && URL.revokeObjectURL(a.url))
    setAttachments([])
    setValue("")
  }, [canSubmit, onSubmit, value, attachments, setValue])

  const stop = React.useCallback(() => onStop?.(), [onStop])

  const ctx: PromptInputContextValue = {
    labels,
    value,
    setValue,
    attachments,
    addFiles,
    removeAttachment,
    status,
    disabled,
    maxLength,
    submit,
    stop,
    canSubmit,
    textareaRef,
  }

  return (
    <PromptInputContext.Provider value={ctx}>
      <form
        data-slot="prompt-input"
        data-status={status}
        data-disabled={disabled || undefined}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        onDragOver={(e) => {
          if (disabled || !e.dataTransfer.types.includes("Files")) return
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false)
        }}
        onDrop={(e) => {
          if (disabled) return
          e.preventDefault()
          setDragging(false)
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
        }}
        className={cn(
          "group/prompt relative flex w-full flex-col rounded-2xl bg-card text-card-foreground",
          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] transition-[box-shadow,background-color] duration-200 ease-out",
          "dark:bg-input/20 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]",
          "focus-within:shadow-[0_0_0_1px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_16%,transparent),0_12px_32px_-16px_rgb(0_0_0/0.14)]",
          "dark:focus-within:shadow-[0_0_0_1px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_22%,transparent),inset_0_1px_0_rgb(255_255_255/0.05)]",
          dragging && "shadow-[0_0_0_1px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
          disabled && "cursor-not-allowed opacity-60",
          className
        )}
        {...props}
      >
        {children}
        {dragging && (
          <div className="pointer-events-none absolute inset-1.5 flex items-center justify-center rounded-xl border-2 border-dashed border-brand/45 bg-brand/[0.06] text-sm font-semibold text-brand backdrop-blur-[1px]">
            {labels.dropFiles}
          </div>
        )}
      </form>
    </PromptInputContext.Provider>
  )
}

function matchesAccept(file: File, accept: string) {
  return accept.split(",").some((raw) => {
    const t = raw.trim().toLowerCase()
    if (!t) return false
    if (t.startsWith(".")) return file.name.toLowerCase().endsWith(t)
    if (t.endsWith("/*")) return file.type.startsWith(t.slice(0, -1))
    return file.type === t
  })
}

/* ───────────────── Textarea ───────────────── */

export interface PromptInputTextareaProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue"> {
  /** Altezza massima in pixel prima di scorrere (default 240) */
  maxHeight?: number
}

export function PromptInputTextarea({
  className,
  maxHeight = 240,
  placeholder,
  onKeyDown,
  onChange,
  onPaste,
  style,
  ...props
}: PromptInputTextareaProps) {
  const { value, setValue, submit, disabled, addFiles, textareaRef, labels } = usePromptInput()

  // Crescita automatica (fallback per browser senza field-sizing)
  React.useLayoutEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
  }, [value, maxHeight, textareaRef])

  return (
    <textarea
      ref={textareaRef}
      data-slot="prompt-input-textarea"
      rows={1}
      value={value}
      disabled={disabled}
      placeholder={placeholder ?? labels.placeholder}
      aria-label={props["aria-label"] ?? labels.message}
      onChange={(e) => {
        setValue(e.target.value)
        onChange?.(e)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault()
          submit()
        }
      }}
      onPaste={(e) => {
        onPaste?.(e)
        if (e.clipboardData.files.length) {
          e.preventDefault()
          addFiles(e.clipboardData.files)
        }
      }}
      style={{ maxHeight, ...style }}
      className={cn(
        "block w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[15px] leading-6 outline-none placeholder:text-muted-foreground/80",
        "[scrollbar-width:thin] disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────── Allegati ───────────────── */

export function PromptInputAttachments({ className, ...props }: React.ComponentProps<"div">) {
  const { attachments, removeAttachment, labels } = usePromptInput()
  if (!attachments.length) return null
  return (
    <div data-slot="prompt-input-attachments" role="list" aria-label={labels.attachments} className={cn("flex flex-wrap gap-2 px-3 pt-3", className)} {...props}>
      {attachments.map((a) => {
        const ext = a.file.name.split(".").pop()?.toUpperCase() ?? "FILE"
        return (
          <div
            key={a.id}
            role="listitem"
            className="group/chip relative flex h-12 max-w-56 items-center gap-2.5 rounded-xl bg-card py-1.5 pr-3 pl-1.5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05),0_4px_12px_-6px_rgb(0_0_0/0.12)] motion-safe:animate-in dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]"
          >
            {a.url ? (
              <img src={a.url} alt="" className="size-9 shrink-0 rounded-lg object-cover shadow-[0_0_0_1px_var(--border)]" />
            ) : (
              <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent)] dark:bg-brand/15">
                <FileText className="size-4" />
                <span className="absolute -bottom-1 rounded-[4px] bg-brand px-1 font-mono text-[8px] leading-3 font-semibold text-brand-foreground">{ext.slice(0, 4)}</span>
              </span>
            )}
            <span className="grid min-w-0 leading-tight">
              <span className="truncate text-xs font-semibold">{a.file.name}</span>
              <span className="text-[11px] text-muted-foreground tabular-nums">
                {ext} · {labels.formatBytes(a.file.size)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => removeAttachment(a.id)}
              aria-label={labels.removeAttachment(a.file.name)}
              className={cn(
                "absolute -top-1.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-card text-muted-foreground shadow-[0_0_0_1px_var(--border),0_2px_6px_-1px_rgb(0_0_0/0.15)] transition-[opacity,color,transform] duration-150 motion-safe:active:scale-[0.9]",
                "hover:text-foreground focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-brand/25 focus-visible:outline-none",
                "opacity-0 group-hover/chip:opacity-100 [@media(hover:none)]:opacity-100"
              )}
            >
              <X className="size-3" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

/* ───────────────── Barra strumenti ───────────────── */

export function PromptInputToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="prompt-input-toolbar" className={cn("flex items-center justify-between gap-2 p-2 pt-1", className)} {...props} />
}

export function PromptInputTools({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="prompt-input-tools" className={cn("flex min-w-0 items-center gap-1", className)} {...props} />
}

export function PromptInputButton({ className, ...props }: React.ComponentProps<"button">) {
  const { disabled } = usePromptInput()
  return (
    <button
      type="button"
      data-slot="prompt-input-button"
      disabled={disabled || props.disabled}
      className={cn(
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-2 text-sm text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.97]",
        "hover:bg-accent hover:text-accent-foreground focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50",
        "aria-pressed:bg-brand/10 aria-pressed:text-brand [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
}

export function PromptInputAttachButton({ accept, multiple = true, ...props }: React.ComponentProps<"button"> & { accept?: string; multiple?: boolean }) {
  const { addFiles, labels } = usePromptInput()
  const inputRef = React.useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={multiple}
        accept={accept}
        tabIndex={-1}
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files)
          e.target.value = ""
        }}
      />
      <PromptInputButton aria-label={labels.attachFile} title={labels.attachFile} onClick={() => inputRef.current?.click()} {...props}>
        {props.children ?? <Paperclip />}
      </PromptInputButton>
    </>
  )
}

export function PromptInputMicButton({
  recording,
  onRecordingChange,
  ...props
}: Omit<React.ComponentProps<"button">, "onClick"> & { recording?: boolean; onRecordingChange?: (recording: boolean) => void }) {
  const { labels } = usePromptInput()
  const [inner, setInner] = React.useState(false)
  const on = recording ?? inner
  return (
    <PromptInputButton
      aria-label={on ? labels.stopDictation : labels.dictate}
      title={on ? labels.stopDictation : labels.dictate}
      aria-pressed={on}
      onClick={() => {
        setInner(!on)
        onRecordingChange?.(!on)
      }}
      {...props}
    >
      <span className="relative flex">
        <Mic />
        {on && <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-destructive motion-safe:animate-pulse" />}
      </span>
    </PromptInputButton>
  )
}

/* ───────────────── Selettore modello inline ───────────────── */

export interface PromptInputModel {
  value: string
  label: string
  description?: string
}

export function PromptInputModelSelect({
  models,
  value,
  onValueChange,
  className,
}: {
  models: PromptInputModel[]
  value: string
  onValueChange: (value: string) => void
  className?: string
}) {
  const { disabled, labels } = usePromptInput()
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const id = React.useId()
  const current = models.find((m) => m.value === value) ?? models[0]

  React.useEffect(() => {
    if (!open) return
    setActive(Math.max(0, models.findIndex((m) => m.value === value)))
    listRef.current?.focus()
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, models, value])

  const choose = (i: number) => {
    onValueChange(models[i].value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div ref={rootRef} className={cn("relative min-w-0", className)}>
      <PromptInputButton
        ref={triggerRef}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault()
            setOpen(true)
          }
        }}
        className="max-w-full min-w-0 shrink font-semibold text-foreground/80"
      >
        <span className="truncate">{current?.label}</span>
        <ChevronDown className={cn("opacity-60 transition-transform duration-200", open && "rotate-180")} />
      </PromptInputButton>
      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={labels.model}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setActive((a) => (a + 1) % models.length)
            } else if (e.key === "ArrowUp") {
              e.preventDefault()
              setActive((a) => (a - 1 + models.length) % models.length)
            } else if (e.key === "Home") {
              e.preventDefault()
              setActive(0)
            } else if (e.key === "End") {
              e.preventDefault()
              setActive(models.length - 1)
            } else if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              choose(active)
            } else if (e.key === "Escape") {
              e.preventDefault()
              e.stopPropagation()
              setOpen(false)
              triggerRef.current?.focus()
            } else if (e.key === "Tab") {
              setOpen(false)
            }
          }}
          className="absolute bottom-full left-0 z-50 mb-2 w-64 origin-bottom-left rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_4px_8px_-2px_rgb(0_0_0/0.06),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] outline-none motion-safe:animate-in"
        >
          {models.map((m, i) => {
            const selected = m.value === value
            return (
              <li
                key={m.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onPointerMove={() => setActive(i)}
                onClick={() => choose(i)}
                className={cn(
                  "flex cursor-pointer items-start gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors duration-150",
                  selected && "bg-brand/[0.06] dark:bg-brand/10",
                  i === active && (selected ? "bg-brand/10 dark:bg-brand/15" : "bg-accent text-accent-foreground")
                )}
              >
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className={cn("font-medium", selected && "font-semibold text-brand")}>{m.label}</span>
                  {m.description && <span className="text-xs text-muted-foreground">{m.description}</span>}
                </span>
                <Check className={cn("mt-0.5 size-4 shrink-0 text-brand", !selected && "invisible")} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/* ───────────────── Contatore e invio ───────────────── */

export function PromptInputCounter({ className, ...props }: React.ComponentProps<"span">) {
  const { value, maxLength, labels } = usePromptInput()
  if (maxLength === undefined) return null
  const n = value.length
  const over = n > maxLength
  const near = !over && n > maxLength * 0.9
  const pct = Math.min(1, n / Math.max(1, maxLength))
  const C = 2 * Math.PI * 6.5
  return (
    <span
      data-slot="prompt-input-counter"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 px-1 font-mono text-xs tabular-nums text-muted-foreground transition-colors",
        near && "text-warning",
        over && "text-destructive",
        className
      )}
      {...props}
    >
      <svg viewBox="0 0 16 16" className="size-4 -rotate-90" aria-hidden>
        <circle cx="8" cy="8" r="6.5" fill="none" strokeWidth="2" className="stroke-foreground/10" />
        <circle
          cx="8"
          cy="8"
          r="6.5"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - pct)}
          className={cn("transition-[stroke-dashoffset,stroke] duration-200 ease-out", over ? "stroke-destructive" : near ? "stroke-warning" : "stroke-brand")}
        />
      </svg>
      <span>
        {labels.formatNumber(n)}/{labels.formatNumber(maxLength)}
      </span>
      {over && <span className="sr-only"> — {labels.limitExceeded}</span>}
    </span>
  )
}

export function PromptInputSubmit({ className, ...props }: React.ComponentProps<"button">) {
  const { status, canSubmit, stop, disabled, labels } = usePromptInput()
  const generating = status === "generating" || status === "submitted"
  return (
    <button
      data-slot="prompt-input-submit"
      type={generating ? "button" : "submit"}
      onClick={generating ? stop : undefined}
      disabled={disabled || (!generating && !canSubmit)}
      aria-label={generating ? labels.stopGeneration : labels.send}
      title={generating ? labels.stopTitle : labels.sendTitle}
      className={cn(
        "relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,box-shadow,transform,color] duration-200 ease-out motion-safe:active:scale-[0.92]",
        "bg-brand text-brand-foreground hover:bg-brand/90 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_6px_16px_-6px_var(--brand)]",
        "focus-visible:ring-4 focus-visible:ring-brand/25",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:bg-none disabled:text-muted-foreground disabled:shadow-[inset_0_0_0_1px_var(--border)]",
        className
      )}
      {...props}
    >
      <style href="prompto-prompt-input" precedence="prompto">
        {`@keyframes prompto-pi-spin{to{transform:rotate(360deg)}}`}
      </style>
      {generating && (
        <svg
          viewBox="0 0 36 36"
          aria-hidden
          className="pointer-events-none absolute -inset-1 size-[calc(100%+0.5rem)] motion-safe:[animation:prompto-pi-spin_1.1s_linear_infinite]"
        >
          <circle cx="18" cy="18" r="16.5" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="26 80" className="stroke-brand/70" />
        </svg>
      )}
      {generating ? (
        <Square className="size-3 fill-current" />
      ) : (
        <ArrowUp className="size-4" strokeWidth={2.25} />
      )}
    </button>
  )
}
