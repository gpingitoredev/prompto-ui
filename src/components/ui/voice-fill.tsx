import * as React from "react"
import { AudioLines, Check, Mic, Square, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/* ───────────────── Tipi e testi ───────────────── */

export type VoiceFillField = "firstName" | "lastName" | "email" | "phone"
export type VoiceFillValues = Record<VoiceFillField, string>
export type VoiceFillMode = "idle" | "simulating" | "listening"

export interface VoiceFillLabels {
  fields: Record<VoiceFillField, string>
  placeholders: Record<VoiceFillField, string>
  title: string
  description: string
  start: string
  stop: string
  microphone: string
  filling: string
  listening: string
  simulating: string
  done: string
  idle: string
  denied: string
  error: string
  transcript: string
  submit: string
  reset: string
  edited: string
}

export const voiceFillLabelsIt: VoiceFillLabels = {
  fields: { firstName: "Nome", lastName: "Cognome", email: "Email", phone: "Telefono" },
  placeholders: { firstName: "Giulia", lastName: "Rossi", email: "nome@esempio.it", phone: "347 123 4567" },
  title: "Dati di contatto",
  description: "Detta i tuoi dati: li inseriamo noi nei campi giusti.",
  start: "Compila a voce",
  stop: "Interrompi",
  microphone: "Usa il microfono",
  filling: "Sto compilando",
  listening: "In ascolto dal microfono…",
  simulating: "Dettatura in corso…",
  done: "Fatto. Controlla i campi e correggi se serve.",
  idle: "Premi “Compila a voce” e parla in modo naturale.",
  denied: "Permesso del microfono negato: uso la dettatura simulata.",
  error: "Il riconoscimento vocale si è interrotto.",
  transcript: "Trascrizione",
  submit: "Invia",
  reset: "Svuota",
  edited: "modificato a mano",
}

const FIELDS: VoiceFillField[] = ["firstName", "lastName", "email", "phone"]
const EMPTY: VoiceFillValues = { firstName: "", lastName: "", email: "", phone: "" }

/* ───────────────── Parser della dettatura (italiano) ───────────────── */

const ANCHOR_RE =
  /\b(mi chiamo|il mio nome|nome|cognome|indirizzo e-?mail|posta elettronica|e-?mail|mail|numero di telefono|numero di cellulare|telefono|cellulare|numero)\b/gi
const LEADING = new Set(["è", "e", "é", "sono", "ed", "a", ":"])
const TRAILING = new Set(["e", "ed", "il", "la", "lo", "le", "i", "mia", "mio", "di", "è", "poi", "invece", "del", "della", "mentre", "quindi", "ok", "mi"])
const DIGITS: Record<string, string> = { zero: "0", uno: "1", due: "2", tre: "3", quattro: "4", cinque: "5", sei: "6", sette: "7", otto: "8", nove: "9" }

const capitalize = (w: string) => w.charAt(0).toLocaleUpperCase("it-IT") + w.slice(1)

function clean(segment: string, keepDots = false) {
  const tokens = segment
    .split(/\s+/)
    .map((t) => t.replace(/[,;!?«»"“”]/g, ""))
    .map((t) => (keepDots ? t : t.replace(/\.+$/, "")))
    .filter(Boolean)
  while (tokens.length && LEADING.has(tokens[0].toLowerCase())) tokens.shift()
  while (tokens.length && TRAILING.has(tokens[tokens.length - 1].toLowerCase())) tokens.pop()
  return tokens
}

function spokenEmail(tokens: string[]) {
  let out = ""
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i].toLowerCase()
    const next = tokens[i + 1]?.toLowerCase()
    if (t === "chiocciola" || t === "chiocciolina" || t === "at") out += "@"
    else if (t === "punto" || t === "dot") out += "."
    else if (t === "trattino" && next === "basso") (out += "_"), i++
    else if (t === "underscore") out += "_"
    else if (t === "trattino") out += "-"
    else out += t
  }
  return out.replace(/\.$/, "")
}

function spokenPhone(tokens: string[]) {
  const groups: string[] = []
  let wordGroup = false
  for (const raw of tokens) {
    const t = raw.toLowerCase()
    if (t === "più" || t === "+") {
      groups.push("+")
      wordGroup = false
    } else if (/^\+?\d+$/.test(t)) {
      if (groups[groups.length - 1] === "+") groups[groups.length - 1] += t
      else groups.push(t)
      wordGroup = false
    } else if (DIGITS[t]) {
      if (wordGroup || groups[groups.length - 1] === "+") groups[groups.length - 1] += DIGITS[t]
      else groups.push(DIGITS[t])
      wordGroup = true
    }
  }
  return groups.join(" ")
}

/**
 * Estrae nome, cognome, email e telefono da una frase dettata in italiano, anche parziale
 * (es. "Mi chiamo Giulia Rossi, la mia email è giulia punto rossi chiocciola esempio punto it").
 */
export function parseVoiceContact(text: string): Partial<VoiceFillValues> {
  const out: Partial<VoiceFillValues> = {}
  const anchors = [...text.matchAll(ANCHOR_RE)].map((m) => ({ key: m[1].toLowerCase(), start: m.index ?? 0, end: (m.index ?? 0) + m[0].length }))
  const hasLastAnchor = anchors.some((a) => a.key === "cognome")
  anchors.forEach((a, i) => {
    const segment = text.slice(a.end, anchors[i + 1]?.start ?? text.length)
    if (a.key === "cognome") {
      const t = clean(segment).filter((w) => /^[\p{L}'-]+$/u.test(w))
      if (t.length) out.lastName = t.slice(0, 2).map(capitalize).join(" ")
    } else if (a.key === "mi chiamo" || a.key === "il mio nome" || a.key === "nome") {
      const t = clean(segment).filter((w) => /^[\p{L}'-]+$/u.test(w))
      if (!t.length) return
      out.firstName = capitalize(t[0])
      if (!hasLastAnchor && t.length > 1) out.lastName = t.slice(1, 3).map(capitalize).join(" ")
    } else if (/mail|posta/.test(a.key)) {
      const t = clean(segment, true)
      if (t.length) out.email = spokenEmail(t)
    } else {
      const p = spokenPhone(clean(segment))
      if (p) out.phone = p
    }
  })
  if (!out.email) {
    const m = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/.exec(text)
    if (m) out.email = m[0].toLowerCase()
  }
  return out
}

/* ───────────────── Riconoscimento vocale (Web Speech API) ───────────────── */

interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

/* ───────────────── Componente ───────────────── */

export interface VoiceFillProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "defaultValue"> {
  /** Frase usata dalla dettatura simulata */
  script?: string
  /** Intervallo tra le parole della dettatura simulata (ms) */
  wordInterval?: number
  defaultValues?: Partial<VoiceFillValues>
  onValuesChange?: (values: VoiceFillValues) => void
  onSubmit?: (values: VoiceFillValues) => void
  /** Mostra il pulsante per il microfono reale quando il browser supporta SpeechRecognition (default true) */
  allowMicrophone?: boolean
  labels?: Partial<VoiceFillLabels>
}

export const voiceFillScriptIt =
  "Mi chiamo Giulia Rossi, la mia email è giulia punto rossi chiocciola esempio punto it e il numero di telefono è 347 123 4567."

export function VoiceFill({
  script = voiceFillScriptIt,
  wordInterval = 260,
  defaultValues,
  onValuesChange,
  onSubmit,
  allowMicrophone = true,
  labels: labelsProp,
  className,
  ...props
}: VoiceFillProps) {
  const l = { ...voiceFillLabelsIt, ...labelsProp }
  const uid = React.useId()
  const [values, setValues] = React.useState<VoiceFillValues>({ ...EMPTY, ...defaultValues })
  const [touched, setTouched] = React.useState<Set<VoiceFillField>>(new Set())
  const [active, setActive] = React.useState<VoiceFillField | null>(null)
  const [mode, setMode] = React.useState<VoiceFillMode>("idle")
  const [transcript, setTranscript] = React.useState("")
  const [note, setNote] = React.useState<string | null>(null)
  const [finished, setFinished] = React.useState(false)
  const [micSupported, setMicSupported] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  const rec = React.useRef<SpeechRecognitionLike | null>(null)
  const touchedRef = React.useRef(touched)
  const valuesRef = React.useRef(values)
  valuesRef.current = values
  touchedRef.current = touched
  const onChangeRef = React.useRef(onValuesChange)
  onChangeRef.current = onValuesChange

  React.useEffect(() => setMicSupported(!!getRecognition()), [])
  React.useEffect(
    () => () => {
      window.clearInterval(timer.current)
      rec.current?.abort()
    },
    []
  )

  /** Applica la trascrizione (parziale) ai campi non modificati a mano, evidenziando quello che cambia. */
  const applyTranscript = React.useCallback((text: string) => {
    setTranscript(text)
    const parsed = parseVoiceContact(text)
    const prev = valuesRef.current
    let changed: VoiceFillField | null = null
    const next = { ...prev }
    for (const f of FIELDS) {
      const v = parsed[f]
      if (v !== undefined && v !== prev[f] && !touchedRef.current.has(f)) {
        next[f] = v
        changed = f
      }
    }
    if (!changed) return
    valuesRef.current = next
    setValues(next)
    setActive(changed)
    onChangeRef.current?.(next)
  }, [])

  const finish = React.useCallback(() => {
    window.clearInterval(timer.current)
    rec.current = null
    setMode("idle")
    setActive(null)
    setFinished(true)
  }, [])

  const startSimulation = () => {
    rec.current?.abort()
    window.clearInterval(timer.current)
    const words = script.split(/\s+/)
    let i = 0
    setFinished(false)
    setNote(null)
    setMode("simulating")
    applyTranscript("")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    timer.current = window.setInterval(() => {
      i = Math.min(words.length, i + (reduce ? 3 : 1))
      applyTranscript(words.slice(0, i).join(" "))
      if (i >= words.length) finish()
    }, reduce ? wordInterval * 2 : wordInterval)
  }

  const startMicrophone = () => {
    const Ctor = getRecognition()
    if (!Ctor) return startSimulation()
    window.clearInterval(timer.current)
    rec.current?.abort()
    const r = new Ctor()
    r.lang = "it-IT"
    r.continuous = true
    r.interimResults = true
    r.onresult = (e) => {
      let text = ""
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript + " "
      applyTranscript(text.trim())
    }
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        rec.current = null
        setNote(l.denied)
        startSimulation()
        setNote(l.denied)
      } else if (e.error !== "aborted" && e.error !== "no-speech") setNote(l.error)
    }
    r.onend = () => {
      if (rec.current === r) finish()
    }
    rec.current = r
    setFinished(false)
    setNote(null)
    setMode("listening")
    applyTranscript("")
    try {
      r.start()
    } catch {
      rec.current = null
      startSimulation()
    }
  }

  const stop = () => {
    if (rec.current) {
      const r = rec.current
      rec.current = null
      r.stop()
    }
    finish()
  }

  const edit = (f: VoiceFillField, v: string) => {
    const next = { ...values, [f]: v }
    valuesRef.current = next
    setValues(next)
    setTouched((t) => new Set(t).add(f))
    if (active === f) setActive(null)
    onValuesChange?.(next)
  }

  const reset = () => {
    stop()
    valuesRef.current = { ...EMPTY }
    setValues({ ...EMPTY })
    setTouched(new Set())
    setTranscript("")
    setFinished(false)
    setNote(null)
  }

  const busy = mode !== "idle"
  const statusText = mode === "listening" ? l.listening : mode === "simulating" ? l.simulating : finished ? l.done : l.idle
  const words = transcript ? transcript.split(/\s+/) : []

  return (
    <form
      noValidate
      aria-labelledby={`${uid}-title`}
      onSubmit={(e) => {
        e.preventDefault()
        stop()
        onSubmit?.(values)
      }}
      className={cn("flex w-full flex-col gap-5", className)}
      {...props}
    >
      <style href="prompto-voice-fill" precedence="prompto">{`
@keyframes prompto-vf-caret{0%,100%{opacity:1}50%{opacity:0}}
@keyframes prompto-vf-word{from{opacity:0;transform:translateY(3px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@keyframes prompto-vf-bar{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@media (prefers-reduced-motion: reduce){[data-vf-anim]{animation:none!important}}
`}</style>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${uid}-title`} className="font-display text-[17px] leading-tight font-semibold tracking-[-0.02em]">
            {l.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{l.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {busy ? (
            <Button type="button" variant="outline" size="sm" onClick={stop}>
              <Square aria-hidden="true" className="size-3.5 fill-current" />
              {l.stop}
            </Button>
          ) : (
            <>
              {allowMicrophone && micSupported && (
                <Button type="button" variant="ghost" size="sm" onClick={startMicrophone}>
                  <Mic aria-hidden="true" />
                  {l.microphone}
                </Button>
              )}
              <Button type="button" variant="brand" size="sm" onClick={startSimulation}>
                <Wand2 aria-hidden="true" />
                {l.start}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Striscia di dettatura */}
      <div
        className={cn(
          "flex min-h-14 items-start gap-3 rounded-xl px-3.5 py-3 transition-colors duration-200",
          busy ? "bg-brand/[0.06] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]" : "bg-muted/50 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20"
        )}
      >
        <div aria-hidden="true" className={cn("mt-0.5 flex h-4 shrink-0 items-center gap-[2px]", busy ? "text-brand" : "text-muted-foreground/60")}>
          {busy ? (
            [0, 1, 2, 3].map((i) => (
              <span
                key={i}
                data-vf-anim
                className="h-full w-[3px] origin-center rounded-full bg-current"
                style={{ animation: `prompto-vf-bar ${0.7 + i * 0.13}s ease-in-out ${i * 0.09}s infinite` }}
              />
            ))
          ) : finished ? (
            <Check className="size-4 text-success" />
          ) : (
            <AudioLines className="size-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p aria-live="polite" className={cn("text-xs font-semibold", busy ? "text-brand" : finished ? "text-foreground" : "text-muted-foreground")}>
            {note ?? statusText}
          </p>
          {words.length > 0 && (
            <p aria-label={l.transcript} className="mt-1 text-sm leading-relaxed text-foreground/85">
              {words.map((w, i) => (
                <span
                  key={i}
                  data-vf-anim
                  className={cn("inline-block", i === words.length - 1 && busy && "font-medium text-foreground")}
                  style={{ animation: "prompto-vf-word .28s cubic-bezier(.2,.8,.2,1) both" }}
                >
                  {w}
                  {i < words.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => {
          const filling = active === f && busy
          const id = `${uid}-${f}`
          return (
            <div key={f} data-filling={filling || undefined} className={cn("relative flex flex-col gap-2", (f === "email" || f === "phone") && "sm:col-span-2")}>
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor={id}>{l.fields[f]}</Label>
                {filling ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand">
                    <Mic aria-hidden="true" className="size-3" />
                    {l.filling}
                  </span>
                ) : touched.has(f) && values[f] ? (
                  <span className="text-[11px] text-muted-foreground">{l.edited}</span>
                ) : null}
              </div>
              <div className="relative">
                <Input
                  id={id}
                  name={f}
                  type={f === "email" ? "email" : f === "phone" ? "tel" : "text"}
                  autoComplete={f === "firstName" ? "given-name" : f === "lastName" ? "family-name" : f === "email" ? "email" : "tel"}
                  inputMode={f === "phone" ? "tel" : f === "email" ? "email" : undefined}
                  value={values[f]}
                  placeholder={l.placeholders[f]}
                  aria-describedby={filling ? `${uid}-filling` : undefined}
                  onChange={(e) => edit(f, e.target.value)}
                  className={cn(
                    "transition-[background-color,box-shadow] duration-200",
                    filling &&
                      "bg-background shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/15"
                  )}
                />
                {filling && (
                  <span
                    aria-hidden="true"
                    data-vf-anim
                    className="pointer-events-none absolute top-1/2 right-3 h-4 w-[2px] -translate-y-1/2 rounded-full bg-brand"
                    style={{ animation: "prompto-vf-caret 1s steps(1) infinite" }}
                  />
                )}
              </div>
              {filling && (
                <span id={`${uid}-filling`} className="sr-only">
                  {l.filling}
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" onClick={reset}>
          {l.reset}
        </Button>
        <Button type="submit">{l.submit}</Button>
      </div>
    </form>
  )
}
