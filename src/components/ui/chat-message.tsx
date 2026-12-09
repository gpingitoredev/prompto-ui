import * as React from "react"
import { Check, Copy, RefreshCw, ThumbsDown, ThumbsUp } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Utility ───────────────── */

function useCopy(timeout = 1800) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = React.useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), timeout)
      } catch {
        /* appunti non disponibili */
      }
    },
    [timeout]
  )
  return { copied, copy }
}

/* ───────────────── Testi ───────────────── */

export interface ChatMessageLabels {
  /** aria-label della barra azioni */
  actions: string
  copy: string
  copied: string
  /** Annuncio live dopo la copia del messaggio */
  copiedAnnounce: string
  regenerate: string
  helpful: string
  notHelpful: string
  /** aria-label dell'indicatore "sta scrivendo" */
  typing: string
  /** Blocco di codice: nome lingua di ripiego */
  codeFallbackLanguage: string
  /** Blocco di codice: testo del pulsante */
  codeCopy: string
  codeCopied: string
  /** Blocco di codice: aria-label del pulsante */
  codeCopyAria: string
  codeCopiedAria: string
}

export const chatMessageLabelsIt: ChatMessageLabels = {
  actions: "Azioni messaggio",
  copy: "Copia",
  copied: "Copiato",
  copiedAnnounce: "Messaggio copiato negli appunti",
  regenerate: "Rigenera risposta",
  helpful: "Risposta utile",
  notHelpful: "Risposta non utile",
  typing: "L'assistente sta scrivendo",
  codeFallbackLanguage: "codice",
  codeCopy: "Copia",
  codeCopied: "Copiato",
  codeCopyAria: "Copia codice",
  codeCopiedAria: "Codice copiato",
}

/* ───────────────── Messaggio ───────────────── */

export type ChatRole = "user" | "assistant"

const RoleContext = React.createContext<ChatRole>("assistant")

export interface ChatMessageProps extends React.ComponentProps<"div"> {
  from: ChatRole
  /** Nome mostrato sopra il contenuto (solo assistente o se `showMeta`) */
  name?: string
  /** Avatar: immagine, iniziali o icona */
  avatar?: React.ReactNode
  /** Ora del messaggio, es. "14:32" */
  time?: string
}

export function ChatMessage({ from, name, avatar, time, className, children, ...props }: ChatMessageProps) {
  const isUser = from === "user"
  return (
    <RoleContext.Provider value={from}>
      <div
        data-slot="chat-message"
        data-role={from}
        className={cn("group/message flex w-full gap-3", isUser && "flex-row-reverse", className)}
        {...props}
      >
        {avatar !== undefined && (
          <div
            className={cn(
              "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-semibold [&_img]:size-full [&_img]:object-cover [&_svg]:size-4",
              isUser
                ? "bg-muted text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.6)] dark:bg-input/40 dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "bg-foreground text-background bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_4px_color-mix(in_oklch,var(--brand)_14%,transparent)]"
            )}
          >
            {avatar}
          </div>
        )}
        <div className={cn("flex min-w-0 flex-1 flex-col gap-1.5", isUser && "items-end")}>
          {(name || time) && (
            <div className={cn("flex items-baseline gap-2 text-xs", isUser && "flex-row-reverse")}>
              {name && <span className="font-semibold tracking-[-0.005em] text-foreground">{name}</span>}
              {time && <time className="text-[11px] text-muted-foreground/80 tabular-nums">{time}</time>}
            </div>
          )}
          {children}
        </div>
      </div>
    </RoleContext.Provider>
  )
}

export interface ChatMessageContentProps extends React.ComponentProps<"div"> {
  /** Testo markdown leggero: **grassetto**, *corsivo*, `codice`, elenchi, titoli, blocchi ``` */
  markdown?: string
  /** Testi dei blocchi di codice nel markdown (default: italiano) */
  labels?: Partial<ChatMessageLabels>
}

export function ChatMessageContent({ markdown, labels, className, children, ...props }: ChatMessageContentProps) {
  const role = React.useContext(RoleContext)
  return (
    <div
      data-slot="chat-message-content"
      className={cn(
        "min-w-0 text-[15px] leading-7 text-foreground",
        role === "user"
          ? "max-w-[85%] rounded-[20px] rounded-tr-md bg-muted/70 px-4 py-2.5 text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.5)] sm:max-w-[75%] dark:bg-input/30 dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"
          : "w-full",
        className
      )}
      {...props}
    >
      {markdown !== undefined ? <Markdown content={markdown} labels={labels} /> : children}
    </div>
  )
}

/* ───────────────── Azioni ───────────────── */

export interface ChatMessageActionsProps extends React.ComponentProps<"div"> {
  /** Testo copiato dal pulsante Copia */
  content?: string
  onRegenerate?: () => void
  feedback?: "up" | "down" | null
  onFeedback?: (value: "up" | "down" | null) => void
  /** Mostra i pulsanti 👍/👎 (default true) */
  showFeedback?: boolean
  /** Sempre visibili invece che solo al passaggio */
  alwaysVisible?: boolean
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<ChatMessageLabels>
}

export function ChatMessageActions({ content, onRegenerate, feedback: feedbackProp, onFeedback, showFeedback = true, alwaysVisible, labels, className, children, ...props }: ChatMessageActionsProps) {
  const l = { ...chatMessageLabelsIt, ...labels }
  const { copied, copy } = useCopy()
  const [inner, setInner] = React.useState<"up" | "down" | null>(null)
  const feedback = feedbackProp !== undefined ? feedbackProp : inner
  const setFeedback = (v: "up" | "down") => {
    const next = feedback === v ? null : v
    setInner(next)
    onFeedback?.(next)
  }
  return (
    <div
      data-slot="chat-message-actions"
      role="toolbar"
      aria-label={l.actions}
      className={cn(
        "-ml-1.5 flex items-center gap-0.5 transition-opacity duration-200",
        !alwaysVisible && "opacity-0 group-hover/message:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100",
        className
      )}
      {...props}
    >
      {content !== undefined && (
        <ChatMessageAction label={copied ? l.copied : l.copy} onClick={() => copy(content)}>
          {copied ? <Check className="text-success" /> : <Copy />}
        </ChatMessageAction>
      )}
      {onRegenerate && (
        <ChatMessageAction label={l.regenerate} onClick={onRegenerate}>
          <RefreshCw />
        </ChatMessageAction>
      )}
      {showFeedback && (
        <>
          <ChatMessageAction label={l.helpful} aria-pressed={feedback === "up"} onClick={() => setFeedback("up")}>
            <ThumbsUp className={cn(feedback === "up" && "fill-current")} />
          </ChatMessageAction>
          <ChatMessageAction label={l.notHelpful} aria-pressed={feedback === "down"} onClick={() => setFeedback("down")}>
            <ThumbsDown className={cn(feedback === "down" && "fill-current")} />
          </ChatMessageAction>
        </>
      )}
      {children}
      <span className="sr-only" aria-live="polite">
        {copied ? l.copiedAnnounce : ""}
      </span>
    </div>
  )
}

export function ChatMessageAction({ label, className, children, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.92]",
        "hover:bg-accent hover:text-accent-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
        "aria-pressed:bg-brand/10 aria-pressed:text-brand aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent)] [&_svg]:size-3.5",
        "aria-pressed:[&_svg]:motion-safe:animate-[prompto-chat-pop_300ms_cubic-bezier(.3,1.5,.6,1)]",
        className
      )}
      {...props}
    >
      {children}
      <style href="prompto-chat-pop" precedence="prompto">{`@keyframes prompto-chat-pop{0%{transform:scale(.6) rotate(-12deg)}100%{transform:none}}`}</style>
    </button>
  )
}

/* ───────────────── Sta scrivendo ───────────────── */

export function ChatTypingIndicator({
  className,
  label,
  labels,
  ...props
}: React.ComponentProps<"div"> & { label?: string; labels?: Partial<ChatMessageLabels> }) {
  label ??= labels?.typing ?? chatMessageLabelsIt.typing
  return (
    <div
      data-slot="chat-typing"
      role="status"
      aria-label={label}
      className={cn(
        "flex h-8 w-fit items-center gap-1 rounded-full bg-muted/60 px-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25",
        className
      )}
      {...props}
    >
      {[0, 160, 320].map((d) => (
        <span
          key={d}
          style={{ animationDelay: `${d}ms` }}
          className="size-1.5 rounded-full bg-brand/75 shadow-[0_1px_4px_-1px_var(--brand)] motion-safe:animate-[prompto-typing_1.2s_ease-in-out_infinite]"
        />
      ))}
      <style href="prompto-typing" precedence="prompto">{`@keyframes prompto-typing{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-4px);opacity:1}}`}</style>
    </div>
  )
}

/* ───────────────── Blocco di codice ───────────────── */

export function CodeBlock({
  code,
  language,
  className,
  labels,
}: {
  code: string
  language?: string
  className?: string
  labels?: Partial<ChatMessageLabels>
}) {
  const l = { ...chatMessageLabelsIt, ...labels }
  const { copied, copy } = useCopy()
  return (
    <div data-slot="code-block" className={cn("my-3 overflow-hidden rounded-xl bg-muted/50 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-black/30 dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]", className)}>
      <div className="flex h-9 items-center justify-between border-b border-border/70 bg-muted/60 pr-1.5 pl-3.5 dark:bg-white/[0.03]">
        <span className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand/70" />
          {language || l.codeFallbackLanguage}
        </span>
        <button
          type="button"
          onClick={() => copy(code)}
          aria-label={copied ? l.codeCopiedAria : l.codeCopyAria}
          className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 hover:bg-background hover:text-foreground hover:shadow-[0_0_0_1px_var(--border)] focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:hover:bg-white/5 [&_svg]:size-3.5"
        >
          {copied ? <Check className="text-success" /> : <Copy />}
          {copied ? l.codeCopied : l.codeCopy}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 [scrollbar-width:thin]">
        <code>{code}</code>
      </pre>
    </div>
  )
}

/* ───────────────── Markdown leggero ───────────────── */

type MdBlock =
  | { type: "p"; text: string }
  | { type: "h"; level: number; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "code"; lang: string; code: string }
  | { type: "quote"; text: string }
  | { type: "hr" }

function parseBlocks(src: string): MdBlock[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n")
  const out: MdBlock[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const fence = line.match(/^\s*```(\w*)/)
    if (fence) {
      const buf: string[] = []
      i++
      while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++])
      i++ // chiusura (o fine testo durante lo streaming)
      out.push({ type: "code", lang: fence[1], code: buf.join("\n") })
      continue
    }
    if (!line.trim()) {
      i++
      continue
    }
    const h = line.match(/^(#{1,4})\s+(.*)/)
    if (h) {
      out.push({ type: "h", level: h[1].length, text: h[2] })
      i++
      continue
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      out.push({ type: "hr" })
      i++
      continue
    }
    if (/^\s*[-*•]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line)
      const re = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*•]\s+/
      const items: string[] = []
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ""))
      out.push({ type: ordered ? "ol" : "ul", items })
      continue
    }
    if (/^>\s?/.test(line)) {
      const buf: string[] = []
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ""))
      out.push({ type: "quote", text: buf.join(" ") })
      continue
    }
    const buf: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(\s*```|#{1,4}\s|\s*[-*•]\s|\s*\d+[.)]\s|>)/.test(lines[i])) buf.push(lines[i++])
    out.push({ type: "p", text: buf.join("\n") })
  }
  return out
}

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\)|\[\d+\])/g

function renderInline(text: string, cite?: (n: number) => React.ReactNode): React.ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={i} className="rounded-md bg-muted/70 px-1.5 py-0.5 font-mono text-[0.85em] shadow-[inset_0_0_0_1px_var(--border)] dark:bg-white/5">
          {part.slice(1, -1)}
        </code>
      )
    const cit = part.match(/^\[(\d+)\]$/)
    if (cit) return cite ? <React.Fragment key={i}>{cite(Number(cit[1]))}</React.Fragment> : part
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (link) {
      const safe = /^(https?:|mailto:|\/|#)/i.test(link[2])
      return safe ? (
        <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand">
          {link[1]}
        </a>
      ) : (
        link[1]
      )
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    return part
  })
}

export interface MarkdownProps extends React.ComponentProps<"div"> {
  content: string
  /** Rende i riferimenti `[n]` come citazioni (es. con <SourceCitation>) */
  renderCitation?: (index: number) => React.ReactNode
  /** Elemento accodato in linea alla fine del testo (es. cursore di streaming) */
  trailing?: React.ReactNode
  /** Testi dei blocchi di codice (default: italiano) */
  labels?: Partial<ChatMessageLabels>
}

export function Markdown({ content, renderCitation, trailing, labels, className, ...props }: MarkdownProps) {
  const blocks = React.useMemo(() => parseBlocks(content), [content])
  const lastIdx = blocks.length - 1
  const tail = (i: number) => (i === lastIdx ? trailing : null)
  return (
    <div data-slot="markdown" className={cn("space-y-3 break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0", className)} {...props}>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "code":
            return (
              <React.Fragment key={i}>
                <CodeBlock code={b.code} language={b.lang} labels={labels} />
                {tail(i)}
              </React.Fragment>
            )
          case "h":
            return b.level <= 2 ? (
              <h3 key={i} className="pt-2 font-display text-lg font-semibold tracking-[-0.02em]">{renderInline(b.text, renderCitation)}{tail(i)}</h3>
            ) : (
              <h4 key={i} className="pt-1 font-display font-semibold tracking-[-0.01em]">{renderInline(b.text, renderCitation)}{tail(i)}</h4>
            )
          case "ul":
            return (
              <ul key={i} className="space-y-1.5 pl-5 [&>li]:relative [&>li]:before:absolute [&>li]:before:top-[0.7em] [&>li]:before:-left-3.5 [&>li]:before:size-1.5 [&>li]:before:rounded-full [&>li]:before:bg-brand/60">
                {b.items.map((it, j) => (
                  <li key={j}>
                    {renderInline(it, renderCitation)}
                    {j === b.items.length - 1 && tail(i)}
                  </li>
                ))}
              </ul>
            )
          case "ol":
            return (
              <ol key={i} className="list-decimal space-y-1.5 pl-6 marker:font-medium marker:text-muted-foreground">
                {b.items.map((it, j) => (
                  <li key={j} className="pl-1">
                    {renderInline(it, renderCitation)}
                    {j === b.items.length - 1 && tail(i)}
                  </li>
                ))}
              </ol>
            )
          case "quote":
            return (
              <blockquote key={i} className="rounded-r-lg border-l-2 border-brand/60 bg-brand/[0.04] py-1.5 pl-4 pr-3 text-muted-foreground italic">
                {renderInline(b.text, renderCitation)}
                {tail(i)}
              </blockquote>
            )
          case "hr":
            return (
              <React.Fragment key={i}>
                <hr className="my-4 border-border" />
                {tail(i)}
              </React.Fragment>
            )
          default:
            return (
              <p key={i} className="whitespace-pre-line">
                {renderInline(b.text, renderCitation)}
                {tail(i)}
              </p>
            )
        }
      })}
      {blocks.length === 0 && trailing}
    </div>
  )
}
