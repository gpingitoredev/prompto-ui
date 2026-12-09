import * as React from "react"
import { Check, ThumbsDown, ThumbsUp, X } from "lucide-react"
import { cn } from "@/lib/utils"

export type MessageFeedbackRating = "up" | "down"

export interface MessageFeedbackReason {
  id: string
  label: string
}

export interface MessageFeedbackPayload {
  rating: MessageFeedbackRating
  reasons: string[]
  comment: string
}

export interface MessageFeedbackLabels {
  good: string
  bad: string
  /** Titolo del modulo dopo 👎 */
  formTitle: string
  formDescription: string
  /** Motivi rapidi predefiniti */
  reasons: MessageFeedbackReason[]
  comment: string
  commentPlaceholder: string
  submit: string
  cancel: string
  close: string
  /** Messaggi di ringraziamento */
  thanks: string
  thanksDetail: string
  thanksUp: string
}

export const messageFeedbackLabelsIt: MessageFeedbackLabels = {
  good: "Risposta utile",
  bad: "Risposta non utile",
  formTitle: "Cosa non ha funzionato?",
  formDescription: "Il tuo feedback ci aiuta a migliorare le risposte.",
  reasons: [
    { id: "inaccurate", label: "Impreciso" },
    { id: "not-helpful", label: "Non utile" },
    { id: "too-long", label: "Troppo lungo" },
    { id: "instructions", label: "Non ha seguito le istruzioni" },
    { id: "outdated", label: "Informazioni datate" },
    { id: "offensive", label: "Offensivo o non sicuro" },
  ],
  comment: "Commento (facoltativo)",
  commentPlaceholder: "Raccontaci di più…",
  submit: "Invia feedback",
  cancel: "Annulla",
  close: "Chiudi",
  thanks: "Grazie per il feedback!",
  thanksDetail: "Lo useremo per migliorare le prossime risposte.",
  thanksUp: "Grazie! Felici di esserti stati utili.",
}

const CSS = `
@keyframes prompto-fb-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
@keyframes prompto-fb-draw{to{stroke-dashoffset:0}}
@keyframes prompto-fb-burst{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
@keyframes prompto-fb-thumb{0%,100%{transform:none}40%{transform:rotate(-14deg) scale(1.18)}}
@media (prefers-reduced-motion:reduce){[data-slot=message-feedback] *{animation:none!important;transition:none!important}[data-slot=message-feedback] path{stroke-dashoffset:0!important}}
`

export interface MessageFeedbackProps extends Omit<React.ComponentProps<"div">, "onSubmit" | "defaultValue"> {
  /** Valutazione corrente (controllata) */
  value?: MessageFeedbackRating | null
  defaultValue?: MessageFeedbackRating | null
  onValueChange?: (value: MessageFeedbackRating | null) => void
  /** Chiamata all'invio del modulo (👎) o subito dopo 👍 */
  onSubmit?: (payload: MessageFeedbackPayload) => void
  /** Sostituisce i motivi rapidi */
  reasons?: MessageFeedbackReason[]
  labels?: Partial<MessageFeedbackLabels>
}

export function MessageFeedback({ value: valueProp, defaultValue = null, onValueChange, onSubmit, reasons: reasonsProp, labels: labelsProp, className, ...props }: MessageFeedbackProps) {
  const labels = { ...messageFeedbackLabelsIt, ...labelsProp }
  const reasons = reasonsProp ?? labels.reasons
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp !== undefined ? valueProp : inner
  const [phase, setPhase] = React.useState<"idle" | "form" | "thanks">("idle")
  const [picked, setPicked] = React.useState<string[]>([])
  const [comment, setComment] = React.useState("")
  const [bump, setBump] = React.useState(0)
  const id = React.useId()
  const formRef = React.useRef<HTMLDivElement>(null)
  const downRef = React.useRef<HTMLButtonElement>(null)

  const set = (v: MessageFeedbackRating | null) => {
    if (valueProp === undefined) setInner(v)
    onValueChange?.(v)
  }

  React.useEffect(() => {
    if (phase !== "thanks") return
    const t = window.setTimeout(() => setPhase("idle"), 2800)
    return () => window.clearTimeout(t)
  }, [phase])

  React.useEffect(() => {
    if (phase === "form") formRef.current?.querySelector<HTMLElement>("button[aria-pressed]")?.focus({ preventScroll: true })
  }, [phase])

  const rate = (r: MessageFeedbackRating) => {
    setBump((b) => b + 1)
    if (value === r) {
      set(null)
      setPhase("idle")
      return
    }
    set(r)
    if (r === "up") {
      onSubmit?.({ rating: "up", reasons: [], comment: "" })
      setPhase("thanks")
    } else {
      setPicked([])
      setComment("")
      setPhase("form")
    }
  }

  const close = () => {
    setPhase("idle")
    downRef.current?.focus()
  }

  const submit = () => {
    onSubmit?.({ rating: "down", reasons: picked, comment: comment.trim() })
    setPhase("thanks")
  }

  const thumb = (r: MessageFeedbackRating) => {
    const on = value === r
    const Icon = r === "up" ? ThumbsUp : ThumbsDown
    return (
      <button
        ref={r === "down" ? downRef : undefined}
        type="button"
        aria-pressed={on}
        aria-label={r === "up" ? labels.good : labels.bad}
        title={r === "up" ? labels.good : labels.bad}
        aria-expanded={r === "down" ? phase === "form" : undefined}
        aria-controls={r === "down" && phase === "form" ? `${id}-form` : undefined}
        onClick={() => rate(r)}
        className={cn(
          "inline-flex size-8 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(.2,.8,.2,1)]",
          "focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-90",
          on
            ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_28%,transparent),0_4px_12px_-6px_var(--brand)] dark:bg-brand/20"
            : "text-muted-foreground hover:bg-card hover:text-foreground hover:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:hover:bg-accent dark:hover:shadow-none"
        )}
      >
        <Icon
          key={on ? `${r}-${bump}` : r}
          className={cn("size-4", on && "fill-current/20")}
          style={on ? { animation: "prompto-fb-thumb 420ms cubic-bezier(.2,.8,.2,1)" } : undefined}
        />
      </button>
    )
  }

  return (
    <div data-slot="message-feedback" className={cn("flex w-full flex-col items-start gap-2", className)} {...props}>
      <style href="prompto-message-feedback" precedence="prompto">
        {CSS}
      </style>
      <div className="flex items-center gap-1">
        {thumb("up")}
        {thumb("down")}
        <span role="status" aria-live="polite" className={cn("ml-1.5 text-xs text-muted-foreground transition-opacity duration-300", phase === "thanks" && value === "up" ? "opacity-100" : "opacity-0")}>
          {phase === "thanks" && value === "up" ? labels.thanksUp : ""}
        </span>
      </div>

      {/* Modulo con altezza animata (grid-rows 0fr → 1fr) */}
      <div
        className={cn(
          "grid w-full max-w-md transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]",
          (phase === "form" || (phase === "thanks" && value === "down")) ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="p-1">
            {phase === "form" && (
              <div
                ref={formRef}
                id={`${id}-form`}
                role="group"
                aria-labelledby={`${id}-title`}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation()
                    close()
                  }
                }}
                className="relative overflow-hidden rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,color-mix(in_oklch,var(--brand)_45%,transparent),transparent)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
              >
                <button
                  type="button"
                  aria-label={labels.close}
                  onClick={close}
                  className="absolute top-3 right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-90"
                >
                  <X className="size-4" />
                </button>
                <h4 id={`${id}-title`} className="pr-8 font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">
                  {labels.formTitle}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{labels.formDescription}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {reasons.map((r) => {
                    const on = picked.includes(r.id)
                    return (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setPicked((p) => (on ? p.filter((x) => x !== r.id) : [...p, r.id]))}
                        className={cn(
                          "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium outline-none select-none",
                          "transition-[background-color,color,box-shadow,transform] duration-150 ease-out motion-safe:active:scale-95 focus-visible:ring-4 focus-visible:ring-brand/25",
                          on
                            ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,transparent)] dark:bg-brand/20"
                            : "bg-muted/55 text-foreground/80 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted hover:text-foreground dark:bg-input/25 dark:hover:bg-input/40"
                        )}
                      >
                        <Check className={cn("-ml-0.5 size-3 transition-[width,opacity] duration-150", on ? "w-3 opacity-100" : "w-0 opacity-0")} aria-hidden />
                        {r.label}
                      </button>
                    )
                  })}
                </div>
                <label htmlFor={`${id}-comment`} className="mt-4 mb-1.5 block text-xs font-medium text-foreground/80">
                  {labels.comment}
                </label>
                <textarea
                  id={`${id}-comment`}
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit()
                  }}
                  placeholder={labels.commentPlaceholder}
                  className="w-full resize-none rounded-[10px] border-0 bg-muted/55 px-3 py-2 text-sm leading-relaxed shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35 dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]"
                />
                <div className="mt-3 flex items-center justify-end gap-2">
                  <span className="mr-auto hidden text-[11px] text-muted-foreground sm:inline">
                    <kbd className="rounded-[5px] bg-muted px-1 py-px font-mono text-[10px] shadow-[inset_0_0_0_1px_var(--border)]">⌘</kbd>{" "}
                    <kbd className="rounded-[5px] bg-muted px-1 py-px font-mono text-[10px] shadow-[inset_0_0_0_1px_var(--border)]">↵</kbd>
                  </span>
                  <button
                    type="button"
                    onClick={close}
                    className="inline-flex h-8 cursor-pointer items-center rounded-[9px] px-3 text-[13px] font-semibold text-foreground/80 outline-none transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
                  >
                    {labels.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={submit}
                    disabled={!picked.length && !comment.trim()}
                    className="inline-flex h-8 cursor-pointer items-center rounded-[9px] bg-primary bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] px-3 text-[13px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)] outline-none transition-[opacity,transform] duration-150 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.4)] focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-45 motion-safe:active:scale-[0.97]"
                  >
                    {labels.submit}
                  </button>
                </div>
              </div>
            )}
            {phase === "thanks" && value === "down" && <Thanks title={labels.thanks} detail={labels.thanksDetail} />}
          </div>
        </div>
      </div>
    </div>
  )
}

function Thanks({ title, detail }: { title: string; detail: string }) {
  const sparks = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2
    return { dx: `${Math.cos(a) * 22}px`, dy: `${Math.sin(a) * 22}px` }
  })
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <span aria-hidden className="relative flex size-9 shrink-0 items-center justify-center">
        {sparks.map((s, i) => (
          <span
            key={i}
            className="absolute size-1.5 rounded-full bg-brand"
            style={{ "--dx": s.dx, "--dy": s.dy, animation: "prompto-fb-burst 600ms cubic-bezier(.2,.8,.2,1) 120ms both" } as React.CSSProperties}
          />
        ))}
        <span className="flex size-9 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_16px_-6px_var(--brand)]" style={{ animation: "prompto-fb-pop 420ms cubic-bezier(.2,.8,.2,1) both" }}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray="24" strokeDashoffset="24" style={{ animation: "prompto-fb-draw 380ms ease-out 220ms forwards" }} />
          </svg>
        </span>
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">{title}</span>
        <span className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{detail}</span>
      </span>
    </div>
  )
}
