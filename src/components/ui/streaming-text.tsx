import * as React from "react"
import { cn } from "@/lib/utils"

function prefersReducedMotion() {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

export interface UseStreamingTextOptions {
  /** Caratteri al secondo (default 70) */
  speed?: number
  /** Se false mostra subito tutto il testo disponibile (stream reale già a pezzi) */
  animate?: boolean
  /** Sospende l'avanzamento (es. pulsante Stop) */
  paused?: boolean
  onComplete?: () => void
}

/**
 * Rivela progressivamente `text`. Se il testo cresce (stream reale) continua da dove era arrivato;
 * se cambia completamente riparte da zero. Con prefers-reduced-motion mostra tutto subito.
 */
export function useStreamingText(text: string, { speed = 70, animate = true, paused = false, onComplete }: UseStreamingTextOptions = {}) {
  const [count, setCount] = React.useState(() => (animate && !prefersReducedMotion() ? 0 : text.length))
  const [prevText, setPrevText] = React.useState(text)
  const completeRef = React.useRef(onComplete)
  completeRef.current = onComplete

  // Testo sostituito (non è un'estensione del precedente): ricomincia
  if (prevText !== text) {
    setPrevText(text)
    if (!text.startsWith(prevText.slice(0, count))) setCount(0)
  }

  const instant = !animate || prefersReducedMotion()

  React.useEffect(() => {
    if (instant) {
      setCount(text.length)
      return
    }
    if (paused || count >= text.length) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    const tick = (now: number) => {
      acc += ((now - last) / 1000) * speed
      last = now
      const step = Math.floor(acc)
      if (step > 0) {
        acc -= step
        setCount((c) => Math.min(text.length, c + step))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, speed, instant, paused, count >= text.length])

  const done = count >= text.length
  React.useEffect(() => {
    if (done && text.length) completeRef.current?.()
  }, [done, text.length])

  return { text: text.slice(0, count), done, progress: text.length ? count / text.length : 1 }
}

/** Simula uno stream a blocchi (token) da un array: restituisce il testo accumulato. */
export function useSimulatedStream(chunks: string[], { interval = 60, enabled = true }: { interval?: number; enabled?: boolean } = {}) {
  const [n, setN] = React.useState(0)
  const key = chunks.join("\u0000")
  React.useEffect(() => {
    if (!enabled) return
    if (prefersReducedMotion()) {
      setN(chunks.length)
      return
    }
    setN(0)
    const id = window.setInterval(() => setN((v) => (v >= chunks.length ? v : v + 1)), interval)
    return () => window.clearInterval(id)
  }, [key, interval, enabled])
  return { text: chunks.slice(0, n).join(""), done: n >= chunks.length }
}

export function StreamingCursor({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <>
      <span
        aria-hidden
        data-slot="streaming-cursor"
        className={cn(
          "ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.18em] rounded-full bg-brand shadow-[0_0_10px_var(--brand),0_0_2px_var(--brand)] motion-safe:animate-[prompto-blink_1s_steps(2,start)_infinite]",
          className
        )}
        {...props}
      />
      <style href="prompto-blink" precedence="prompto">{`@keyframes prompto-blink{to{visibility:hidden}}`}</style>
    </>
  )
}

const TAIL = 14

export interface StreamingTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Testo completo, oppure testo che cresce mentre arriva lo stream */
  text?: string
  /** In alternativa: blocchi (token) emessi uno alla volta ogni `interval` ms */
  chunks?: string[]
  interval?: number
  /** Caratteri al secondo per la rivelazione progressiva */
  speed?: number
  /** false = nessuna animazione, mostra il testo così come arriva */
  animate?: boolean
  /** Forza la visualizzazione del cursore (es. stream esterno ancora aperto) */
  streaming?: boolean
  /** Mostra il cursore lampeggiante (default true) */
  cursor?: boolean
  paused?: boolean
  onComplete?: () => void
  /** Sfuma in violet gli ultimi caratteri appena arrivati, come inchiostro fresco (default true) */
  tail?: boolean
}

export function StreamingText({
  text,
  chunks,
  interval = 60,
  speed = 70,
  animate = true,
  streaming,
  cursor = true,
  paused,
  onComplete,
  tail = true,
  className,
  ...props
}: StreamingTextProps) {
  const stream = useSimulatedStream(chunks ?? [], { interval, enabled: !!chunks })
  const source = chunks ? stream.text : (text ?? "")
  const shown = useStreamingText(source, { speed, animate: chunks ? false : animate, paused, onComplete: chunks ? undefined : onComplete })
  const done = chunks ? stream.done : shown.done
  const chunksDoneRef = React.useRef(false)
  React.useEffect(() => {
    if (chunks && stream.done && !chunksDoneRef.current) {
      chunksDoneRef.current = true
      onComplete?.()
    }
    if (!stream.done) chunksDoneRef.current = false
  }, [chunks, stream.done, onComplete])
  const showCursor = cursor && (streaming ?? !done) && !paused

  return (
    <span data-slot="streaming-text" aria-busy={!done} className={cn("whitespace-pre-wrap", className)} {...props}>
      {tail && !done && !paused && shown.text.length > 0 ? (
        <>
          {shown.text.slice(0, -TAIL)}
          <span className="bg-[linear-gradient(90deg,currentColor_0%,color-mix(in_oklch,var(--brand)_85%,currentColor)_100%)] bg-clip-text [-webkit-text-fill-color:transparent] [box-decoration-break:clone] motion-reduce:bg-none motion-reduce:[-webkit-text-fill-color:currentColor]">
            {shown.text.slice(-TAIL)}
          </span>
        </>
      ) : (
        shown.text
      )}
      {showCursor && <StreamingCursor />}
    </span>
  )
}
