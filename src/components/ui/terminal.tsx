import * as React from "react"
import { Check, ChevronDown, Copy, SquareTerminal } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi e testi ───────────────── */

export type TerminalStream = "stdout" | "stderr" | "info"

export interface TerminalLine {
  text: string
  /** stdout (default), stderr (errori) o info (messaggi dell'agente, attenuati) */
  stream?: TerminalStream
}

export interface TerminalLabels {
  running: string
  /** Pillola dell'exit code */
  exitCode: (code: number) => string
  copy: string
  copied: string
  expand: string
  collapse: string
  /** Nome accessibile dell'output */
  output: (command: string) => string
  /** Riga finale */
  finished: (code: number, duration?: string) => string
  /** Formatta la durata in ms */
  duration: (ms: number) => string
  /** "12 righe nascoste" */
  hiddenLines: (n: number) => string
}

function fmt(ms: number) {
  if (ms < 1000) return `${Math.round(ms)} ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1).replace(".", ",")} s`
  return `${Math.floor(ms / 60000)} min ${Math.round((ms % 60000) / 1000)} s`
}

export const terminalLabelsIt: TerminalLabels = {
  running: "In esecuzione",
  exitCode: (code) => `exit ${code}`,
  copy: "Copia comando e output",
  copied: "Copiato",
  expand: "Espandi output",
  collapse: "Comprimi output",
  output: (cmd) => `Output di ${cmd}`,
  finished: (code, d) => `Processo terminato con codice ${code}${d ? ` · ${d}` : ""}`,
  duration: fmt,
  hiddenLines: (n) => `${n} ${n === 1 ? "riga nascosta" : "righe nascoste"}`,
}

const streamClass: Record<TerminalStream, string> = {
  stdout: "text-[oklch(0.9_0.006_285)]",
  stderr: "text-[oklch(0.76_0.14_25)]",
  info: "text-[oklch(0.62_0.015_285)]",
}

/* ───────────────── Componente ───────────────── */

export interface TerminalProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Comando eseguito */
  command: string
  /** Righe di output (crescono in streaming) */
  lines?: TerminalLine[]
  /** Exit code: se assente il comando è in esecuzione */
  exitCode?: number
  /** Durata in ms; se assente e in esecuzione, si misura da startedAt */
  duration?: number
  /** Timestamp di inizio (ms) per il tempo che scorre */
  startedAt?: number
  /** Cartella di lavoro mostrata nel prompt (default "~") */
  cwd?: string
  /** Titolo della finestra (default: shell) */
  title?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Altezza massima dell'output (default 320) */
  maxHeight?: number
  /** Mostra i numeri di riga nell'output */
  lineNumbers?: boolean
  labels?: Partial<TerminalLabels>
}

export function Terminal({
  command,
  lines = [],
  exitCode,
  duration,
  startedAt,
  cwd = "~",
  title = "bash",
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  maxHeight = 320,
  lineNumbers = false,
  labels,
  className,
  ...props
}: TerminalProps) {
  const l = { ...terminalLabelsIt, ...labels }
  const running = exitCode === undefined
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = openProp ?? internalOpen
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const id = React.useId()

  // Tempo che scorre
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!running || !startedAt) return
    const t = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(t)
  }, [running, startedAt])
  const elapsed = duration ?? (startedAt ? Math.max(0, now - startedAt) : undefined)

  // Copia
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])
  const copy = () => {
    const text = `$ ${command}\n${lines.map((x) => x.text).join("\n")}`
    navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})
  }

  // Scroll che segue il fondo finché l'utente non risale
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const stick = React.useRef(true)
  React.useEffect(() => {
    const el = scrollRef.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [lines.length, open])

  const ok = exitCode === 0
  const hasStderr = lines.some((x) => x.stream === "stderr")

  return (
    <div
      data-slot="terminal"
      data-state={running ? "running" : ok ? "success" : "error"}
      className={cn(
        "group/term w-full overflow-hidden rounded-2xl bg-[oklch(0.17_0.012_285)] text-[oklch(0.92_0.005_285)] dark:bg-[oklch(0.11_0.008_285)]",
        "shadow-[0_0_0_1px_oklch(0.3_0.02_285),inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.1),0_16px_40px_-16px_rgb(0_0_0/0.45)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      {/* Barra della finestra */}
      <div className="relative flex h-10 items-center gap-2.5 border-b border-white/[0.07] bg-[linear-gradient(to_bottom,rgb(255_255_255/0.05),rgb(255_255_255/0.02))] pr-1.5 pl-3.5">
        <span aria-hidden="true" className="hidden shrink-0 gap-1.5 sm:flex">
          <span className="size-2.5 rounded-full bg-white/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] transition-colors duration-200 group-hover/term:bg-[oklch(0.68_0.18_25)]" />
          <span className="size-2.5 rounded-full bg-white/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] transition-colors duration-200 group-hover/term:bg-[oklch(0.82_0.15_85)]" />
          <span className="size-2.5 rounded-full bg-white/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] transition-colors duration-200 group-hover/term:bg-[oklch(0.74_0.16_150)]" />
        </span>
        {running && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-px overflow-hidden">
            <span className="absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,oklch(0.78_0.16_287),transparent)] motion-safe:animate-[prompto-term-scan_1.6s_ease-in-out_infinite] motion-reduce:left-1/3" />
          </span>
        )}
        <SquareTerminal aria-hidden="true" className="size-3.5 shrink-0 text-white/45 sm:ml-1" />
        <span className="min-w-0 truncate font-mono text-[12px] text-white/60">
          {title} — {cwd}
        </span>

        <span className="ml-auto flex shrink-0 items-center gap-2">
          {elapsed !== undefined && <span className="hidden font-mono text-[11.5px] text-white/45 tabular-nums min-[420px]:inline">{l.duration(elapsed)}</span>}
          {running ? (
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-brand/20 px-2 text-[11px] font-semibold text-[oklch(0.82_0.1_287)] ring-1 ring-brand/35 ring-inset">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[oklch(0.8_0.14_287)] motion-safe:animate-pulse" />
              {l.running}
            </span>
          ) : (
            <span
              className={cn(
                "inline-flex h-[22px] items-center gap-1 rounded-full px-2 font-mono text-[11px] font-semibold ring-1 ring-inset motion-safe:animate-[prompto-term-pop_220ms_ease-out]",
                ok ? "bg-success/15 text-[oklch(0.82_0.13_160)] ring-success/30" : "bg-destructive/15 text-[oklch(0.8_0.13_25)] ring-destructive/35"
              )}
            >
              {ok && <Check aria-hidden="true" className="size-3" />}
              {l.exitCode(exitCode)}
            </span>
          )}
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? l.copied : l.copy}
            title={l.copy}
            className={cn(
              "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-white/55 outline-none transition-[background-color,color,transform] duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-4 focus-visible:ring-brand/40 motion-safe:active:scale-[0.92]",
              copied && "text-[oklch(0.82_0.13_160)] hover:text-[oklch(0.82_0.13_160)]"
            )}
          >
            {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
          </button>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-out`}
            aria-label={open ? l.collapse : l.expand}
            title={open ? l.collapse : l.expand}
            onClick={() => setOpen(!open)}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-white/55 outline-none transition-[background-color,color,transform] duration-150 hover:bg-white/10 hover:text-white focus-visible:ring-4 focus-visible:ring-brand/40 motion-safe:active:scale-[0.92]"
          >
            <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
          </button>
        </span>
      </div>

      {/* Prompt con il comando: sempre visibile */}
      <div className="flex gap-2 px-4 pt-3 pb-1 font-mono text-[12.5px] leading-5">
        <span aria-hidden="true" className="shrink-0 font-semibold text-[oklch(0.78_0.14_287)]">
          ❯
        </span>
        <code className="min-w-0 flex-1 break-all whitespace-pre-wrap text-white">{command}</code>
      </div>

      <div
        id={`${id}-out`}
        inert={!open}
        className={cn("grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
      >
        <div className="overflow-hidden">
          <div
            ref={scrollRef}
            role="log"
            aria-label={l.output(command)}
            aria-live="polite"
            aria-busy={running || undefined}
            tabIndex={0}
            onScroll={(e) => {
              const el = e.currentTarget
              stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 16
            }}
            className="overflow-auto px-4 pb-3 font-mono text-[12.5px] leading-5 outline-none [scrollbar-color:rgb(255_255_255/0.2)_transparent] [scrollbar-width:thin] focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_oklch,var(--brand)_55%,transparent)]"
            style={{ maxHeight }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className={cn(
                  "break-words whitespace-pre-wrap motion-safe:animate-[prompto-term-line_160ms_ease-out]",
                  lineNumbers && "flex gap-3",
                  line.stream === "stderr" && "-mx-4 bg-[oklch(0.6_0.2_25/0.08)] px-4 shadow-[inset_2px_0_0_oklch(0.7_0.17_25/0.7)]",
                  streamClass[line.stream ?? "stdout"]
                )}
              >
                {lineNumbers && (
                  <span aria-hidden="true" className="w-6 shrink-0 text-right text-white/25 tabular-nums select-none">
                    {i + 1}
                  </span>
                )}
                {line.stream === "stderr" && <span className="sr-only">stderr: </span>}
                <span className={cn(lineNumbers && "min-w-0 flex-1")}>{line.text || " "}</span>
              </div>
            ))}
            {running ? (
              <span aria-hidden="true" className="mt-0.5 inline-block h-[14px] w-[7px] translate-y-[2px] bg-[oklch(0.85_0.06_287)] motion-safe:animate-[prompto-term-caret_1s_steps(2,start)_infinite]" />
            ) : (
              <div className={cn("mt-2 flex items-center gap-2 border-t border-white/[0.07] pt-2 text-[11.5px]", ok ? "text-white/45" : "text-[oklch(0.76_0.14_25)]")}>
                {l.finished(exitCode, elapsed !== undefined ? l.duration(elapsed) : undefined)}
              </div>
            )}
          </div>
        </div>
      </div>
      {!open && lines.length > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "mx-4 mb-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md font-mono text-[11.5px] text-white/45 outline-none hover:text-white/80 focus-visible:ring-2 focus-visible:ring-brand/50",
            hasStderr && "text-[oklch(0.76_0.14_25)]/80"
          )}
        >
          … {l.hiddenLines(lines.length)}
        </button>
      )}
      <style href="prompto-terminal" precedence="prompto">{`@keyframes prompto-term-caret{to{visibility:hidden}}@keyframes prompto-term-line{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:none}}@keyframes prompto-term-pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}@keyframes prompto-term-scan{from{left:-33%}to{left:100%}}`}</style>
    </div>
  )
}
