import * as React from "react"
import { Braces, Check, ChevronDown, Copy, FileCode2, FileText, Hash, Palette, SquareTerminal, WrapText } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Linguaggi ───────────────── */

export type CodeLanguage = "ts" | "tsx" | "js" | "jsx" | "json" | "bash" | "sh" | "shell" | "python" | "py" | "css" | "text"

type Family = "js" | "json" | "bash" | "python" | "css" | "text"

function familyOf(lang?: string): Family {
  switch ((lang ?? "").toLowerCase()) {
    case "ts":
    case "tsx":
    case "js":
    case "jsx":
    case "typescript":
    case "javascript":
      return "js"
    case "json":
      return "json"
    case "bash":
    case "sh":
    case "shell":
    case "zsh":
      return "bash"
    case "python":
    case "py":
      return "python"
    case "css":
      return "css"
    default:
      return "text"
  }
}

const languageNames: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  jsx: "JSX",
  json: "JSON",
  bash: "Bash",
  sh: "Shell",
  shell: "Shell",
  python: "Python",
  py: "Python",
  css: "CSS",
  text: "Testo",
}

/** Nome leggibile del linguaggio, es. "tsx" → "TSX". */
export function getLanguageName(lang?: string) {
  return languageNames[(lang ?? "text").toLowerCase()] ?? (lang ? lang.toUpperCase() : "Testo")
}

/** Ricava il linguaggio dall'estensione del file, es. "app.tsx" → "tsx". */
export function languageFromFilename(filename?: string): CodeLanguage | undefined {
  const ext = filename?.split(".").pop()?.toLowerCase()
  if (!ext) return undefined
  if (ext === "mjs" || ext === "cjs") return "js"
  if (ext === "zsh") return "bash"
  return ext in languageNames ? (ext as CodeLanguage) : undefined
}

/* ───────────────── Tokenizzatore leggero ───────────────── */

export type CodeTokenType =
  | "plain"
  | "keyword"
  | "string"
  | "comment"
  | "number"
  | "literal"
  | "function"
  | "type"
  | "tag"
  | "attr"
  | "property"
  | "variable"
  | "punctuation"

export interface CodeToken {
  type: CodeTokenType
  text: string
}

/** Classi Tailwind per ciascun tipo di token (palette fredda, leggibile in chiaro e scuro). */
export const codeTokenClass: Record<CodeTokenType, string> = {
  plain: "",
  keyword: "text-brand",
  string: "text-[oklch(0.5_0.12_155)] dark:text-[oklch(0.8_0.12_155)]",
  comment: "text-muted-foreground/75 italic",
  number: "text-[oklch(0.56_0.15_50)] dark:text-[oklch(0.8_0.12_65)]",
  literal: "text-[oklch(0.56_0.15_50)] dark:text-[oklch(0.8_0.12_65)]",
  function: "text-[oklch(0.5_0.15_255)] dark:text-[oklch(0.78_0.11_245)]",
  type: "text-[oklch(0.52_0.12_200)] dark:text-[oklch(0.8_0.09_195)]",
  tag: "text-[oklch(0.55_0.17_15)] dark:text-[oklch(0.77_0.13_15)]",
  attr: "text-[oklch(0.52_0.13_310)] dark:text-[oklch(0.8_0.1_310)]",
  property: "text-[oklch(0.42_0.09_285)] dark:text-[oklch(0.84_0.07_285)]",
  variable: "text-[oklch(0.55_0.17_15)] dark:text-[oklch(0.77_0.13_15)]",
  punctuation: "text-muted-foreground",
}

type Rule = [CodeTokenType, RegExp]

const kw = (words: string) => new RegExp(`\\b(?:${words.trim().split(/\s+/).join("|")})\\b`, "y")

const JS_RULES: Rule[] = [
  ["comment", /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ["string", /`(?:\\[\s\S]|[^`\\])*`?|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y],
  ["tag", /<\/?(?=[A-Za-z])[A-Za-z][\w.]*|\/?>/y],
  ["number", /\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?)\b/y],
  [
    "keyword",
    kw(`import export from as default const let var function return if else for while do switch case break continue new
     typeof instanceof in of class extends implements interface type enum async await yield try catch finally throw
     public private protected readonly static declare namespace keyof satisfies void delete`),
  ],
  ["literal", kw("true false null undefined this super NaN Infinity")],
  ["attr", /\b[\w-]+(?==[{"'])/y],
  ["type", /\b[A-Z][A-Za-z0-9_]*\b/y],
  ["function", /\b[a-zA-Z_$][\w$]*(?=\s*(?:<[^<>()]*>)?\()/y],
  ["property", /(?<=\.)[a-zA-Z_$][\w$]*/y],
  ["plain", /[a-zA-Z_$][\w$]*/y],
  ["punctuation", /[{}()[\];,.:?=+\-*/%&|^!~<>]+/y],
]

const JSON_RULES: Rule[] = [
  ["property", /"(?:\\.|[^"\\\n])*"(?=\s*:)/y],
  ["string", /"(?:\\.|[^"\\\n])*"?/y],
  ["number", /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/y],
  ["literal", kw("true false null")],
  ["punctuation", /[{}[\]:,]/y],
]

const BASH_RULES: Rule[] = [
  ["comment", /(?<![\w$])#[^\n]*/y],
  ["string", /"(?:\\[\s\S]|[^"\\])*"?|'[^']*'?/y],
  ["variable", /\$\{[^}\n]*\}?|\$[\w@#?$!*-]+/y],
  ["keyword", kw("if then else elif fi for in do done while until case esac function return export local readonly source alias unset")],
  ["function", /(?<=(?:^|[|;&(]|\$\()[ \t]*(?:sudo[ \t]+)?)[A-Za-z_.][\w.\-/]*/my],
  ["attr", /(?<=\s)--?[A-Za-z][\w-]*/y],
  ["number", /\b\d+(?:\.\d+)?\b/y],
  ["plain", /[\w./~-]+/y],
  ["punctuation", /[|&;<>()=\\]+/y],
]

const PY_RULES: Rule[] = [
  ["comment", /#[^\n]*/y],
  ["string", /[rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)/y],
  ["attr", /@[\w.]+/y],
  [
    "keyword",
    kw(`def class return if elif else for while in not and or is import from as with try except finally raise pass break
     continue lambda yield global nonlocal assert del async await match case`),
  ],
  ["literal", kw("True False None self cls")],
  ["function", /(?<=\b(?:def|class)\s+)[A-Za-z_]\w*/y],
  ["number", /\b(?:0[xXbBoO][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?j?)\b/y],
  ["type", /\b[A-Z][A-Za-z0-9_]*\b/y],
  ["function", /\b[A-Za-z_]\w*(?=\s*\()/y],
  ["plain", /[A-Za-z_]\w*/y],
  ["punctuation", /[{}()[\];,.:=+\-*/%&|^!~<>]+/y],
]

const CSS_RULES: Rule[] = [
  ["comment", /\/\*[\s\S]*?(?:\*\/|$)/y],
  ["string", /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y],
  ["keyword", /@[\w-]+|!important\b/y],
  ["variable", /--[\w-]+/y],
  ["property", /(?<=[{;]\s*)[a-zA-Z-]+(?=\s*:)/y],
  ["type", /[.#][A-Za-z_][\w-]*(?=[^{};]*\{)/y],
  ["number", /#[\da-fA-F]{3,8}\b|-?(?:\d*\.)?\d+(?:px|rem|em|%|s|ms|vh|vw|dvh|deg|fr|ch)?\b/y],
  ["function", /\b[a-zA-Z-]+(?=\()/y],
  ["tag", /\b[a-z][a-z0-9]*\b(?=[^{};]*\{)/y],
  ["plain", /[A-Za-z_-][\w-]*/y],
  ["punctuation", /[{}():;,>+~*=]+/y],
]

const RULES: Record<Family, Rule[]> = { js: JS_RULES, json: JSON_RULES, bash: BASH_RULES, python: PY_RULES, css: CSS_RULES, text: [] }

/**
 * Evidenziazione sintattica leggera, scritta a mano, senza dipendenze.
 * Restituisce i token divisi per riga (commenti e stringhe su più righe vengono spezzati correttamente).
 * Pensata per codice che cresce in streaming: stringhe e commenti non chiusi non rompono il resto.
 */
export function tokenizeCode(code: string, language?: string): CodeToken[][] {
  const rules = RULES[familyOf(language)]
  const flat: CodeToken[] = []
  const push = (type: CodeTokenType, text: string) => {
    const last = flat[flat.length - 1]
    if (last && last.type === type) last.text += text
    else flat.push({ type, text })
  }
  let i = 0
  const isTsx = /^(tsx|jsx)$/i.test(language ?? "")
  while (i < code.length) {
    let matched = false
    if (rules.length) {
      for (const [type, re] of rules) {
        if (type === "tag" && familyOf(language) === "js" && !isTsx) continue
        re.lastIndex = i
        const m = re.exec(code)
        if (m && m[0].length > 0) {
          push(type, m[0])
          i += m[0].length
          matched = true
          break
        }
      }
    }
    if (!matched) {
      // Spazi e caratteri non riconosciuti
      const ws = /\s+/y
      ws.lastIndex = i
      const m = rules.length ? ws.exec(code) : null
      const text = m ? m[0] : rules.length ? code[i] : code.slice(i)
      push("plain", text)
      i += text.length
    }
  }
  const lines: CodeToken[][] = [[]]
  for (const tok of flat) {
    const parts = tok.text.split("\n")
    parts.forEach((part, idx) => {
      if (idx > 0) lines.push([])
      if (part) lines[lines.length - 1].push({ type: tok.type, text: part })
    })
  }
  return lines
}

/** Analizza "1,3-5,9" in un Set di numeri di riga. */
export function parseLineRanges(value?: number[] | string): Set<number> {
  const out = new Set<number>()
  if (!value) return out
  if (Array.isArray(value)) {
    value.forEach((n) => out.add(n))
    return out
  }
  for (const part of value.split(",")) {
    const [a, b] = part.split("-").map((s) => parseInt(s.trim(), 10))
    if (Number.isNaN(a)) continue
    for (let n = a; n <= (Number.isNaN(b ?? NaN) ? a : b); n++) out.add(n)
  }
  return out
}

/** Riga di codice evidenziata, riutilizzabile in altri componenti. */
export function CodeLine({ tokens }: { tokens: CodeToken[] }) {
  return (
    <>
      {tokens.map((t, i) =>
        t.type === "plain" ? (
          <React.Fragment key={i}>{t.text}</React.Fragment>
        ) : (
          <span key={i} className={codeTokenClass[t.type]}>
            {t.text}
          </span>
        )
      )}
    </>
  )
}

/* ───────────────── Testi ───────────────── */

export interface CodeBlockLabels {
  /** aria-label del pulsante copia */
  copy: string
  /** Testo mostrato dopo la copia */
  copied: string
  /** Etichetta del pulsante "a capo automatico" */
  wrap: string
  /** Pulsante per espandere: riceve le righe nascoste */
  showAll: (hidden: number) => string
  /** Pulsante per comprimere */
  collapse: string
  /** Stato durante lo streaming */
  streaming: string
  /** Nome accessibile dell'area del codice */
  region: (name: string) => string
  /** Conteggio righe nell'intestazione */
  lineCount: (n: number) => string
}

export const codeBlockLabelsIt: CodeBlockLabels = {
  copy: "Copia codice",
  copied: "Copiato",
  wrap: "A capo automatico",
  showAll: (hidden) => `Mostra tutto (${hidden} ${hidden === 1 ? "riga" : "righe"} in più)`,
  collapse: "Comprimi",
  streaming: "Scrittura in corso",
  region: (name) => `Codice: ${name}`,
  lineCount: (n) => `${n} ${n === 1 ? "riga" : "righe"}`,
}

function LanguageIcon({ language, className }: { language?: string; className?: string }) {
  const fam = familyOf(language)
  const Icon = fam === "bash" ? SquareTerminal : fam === "json" ? Braces : fam === "css" ? Palette : fam === "python" ? Hash : fam === "text" ? FileText : FileCode2
  return <Icon aria-hidden="true" className={className} />
}

/* ───────────────── Componente ───────────────── */

export interface CodeBlockProps extends Omit<React.ComponentProps<"div">, "children" | "onCopy"> {
  /** Il codice da mostrare. In streaming passa semplicemente la stringa che cresce. */
  code: string
  /** Linguaggio: ts, tsx, js, jsx, json, bash, python, css (dedotto dal filename se assente) */
  language?: CodeLanguage | (string & {})
  /** Nome del file mostrato nella barra superiore */
  filename?: string
  /** Mostra i numeri di riga (default true) */
  showLineNumbers?: boolean
  /** Numero della prima riga (default 1) */
  startLine?: number
  /** Righe evidenziate: [2, 3] oppure "2-4,9" */
  highlightLines?: number[] | string
  /** A capo automatico controllato */
  wrap?: boolean
  defaultWrap?: boolean
  onWrapChange?: (wrap: boolean) => void
  /** Comprime il blocco oltre N righe con "Mostra tutto" (default: mai) */
  collapseAfter?: number
  /** Il codice sta arrivando: mostra il cursore e disattiva la compressione */
  streaming?: boolean
  /** Nasconde la barra superiore */
  hideHeader?: boolean
  /** Azioni extra nella barra, prima di "a capo" e "copia" */
  actions?: React.ReactNode
  /** Altezza massima dell'area scrollabile (es. 420) */
  maxHeight?: number | string
  onCopy?: (code: string) => void
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<CodeBlockLabels>
}

const LINE_H = 22 // px, leading-[22px]
const PAD_Y = 12

const iconBtn =
  "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-1.5 text-[12px] font-semibold text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.94] aria-pressed:bg-brand/10 aria-pressed:text-brand [&_svg]:size-3.5"

export function CodeBlock({
  code,
  language: languageProp,
  filename,
  showLineNumbers = true,
  startLine = 1,
  highlightLines,
  wrap: wrapProp,
  defaultWrap = false,
  onWrapChange,
  collapseAfter,
  streaming = false,
  hideHeader = false,
  actions,
  maxHeight,
  onCopy,
  labels,
  className,
  ...props
}: CodeBlockProps) {
  const l = { ...codeBlockLabelsIt, ...labels }
  const language = languageProp ?? languageFromFilename(filename) ?? "text"
  const lines = React.useMemo(() => tokenizeCode(streaming ? code : code.replace(/\n$/, ""), language), [code, language, streaming])
  const highlighted = React.useMemo(() => parseLineRanges(highlightLines), [highlightLines])

  const [wrapInternal, setWrapInternal] = React.useState(defaultWrap)
  const wrap = wrapProp ?? wrapInternal
  const setWrap = (next: boolean) => {
    if (wrapProp === undefined) setWrapInternal(next)
    onWrapChange?.(next)
  }

  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])
  const copy = () => {
    navigator.clipboard?.writeText(code).then(
      () => {
        setCopied(true)
        onCopy?.(code)
      },
      () => {}
    )
  }

  const collapsible = !streaming && collapseAfter !== undefined && lines.length > collapseAfter + 2
  const [expanded, setExpanded] = React.useState(false)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [fullHeight, setFullHeight] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    if (!collapsible || !contentRef.current) return
    setFullHeight(contentRef.current.scrollHeight)
  }, [collapsible, lines.length, wrap, expanded])
  const collapsedHeight = (collapseAfter ?? 0) * LINE_H + PAD_Y
  const hidden = collapsible ? lines.length - (collapseAfter ?? 0) : 0

  const preRef = React.useRef<HTMLPreElement>(null)
  // Durante lo streaming segue il fondo se l'utente non ha scrollato verso l'alto
  const stick = React.useRef(true)
  React.useEffect(() => {
    const el = preRef.current
    if (!streaming || !el || !stick.current) return
    el.scrollTop = el.scrollHeight
  }, [code, streaming])

  const gutter = String(startLine + lines.length - 1).length
  const name = filename ?? getLanguageName(language)
  const contentId = React.useId()

  return (
    <div
      data-slot="code-block"
      data-streaming={streaming ? "" : undefined}
      className={cn(
        "group/code relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      {!hideHeader && (
        <div className="flex h-11 shrink-0 items-center gap-2.5 border-b border-border/70 bg-muted/40 pr-1.5 pl-3 dark:bg-white/[0.02]">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-card text-brand shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-white/5 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]">
            <LanguageIcon language={language} className="size-3.5" />
          </span>
          <span className="min-w-0 truncate font-mono text-[12.5px] font-medium text-foreground/90">{name}</span>
          {filename && (
            <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold tracking-[0.04em] text-muted-foreground uppercase ring-1 ring-border ring-inset sm:inline">
              {getLanguageName(language)}
            </span>
          )}
          {streaming ? (
            <span className="flex h-5 shrink-0 items-center gap-1.5 rounded-full bg-brand/10 px-2 text-[11px] font-semibold text-brand ring-1 ring-brand/20 ring-inset">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-brand shadow-[0_0_6px_var(--brand)] motion-safe:animate-pulse" />
              <span className="hidden sm:inline">{l.streaming}</span>
            </span>
          ) : (
            <span className="hidden shrink-0 text-[11.5px] text-muted-foreground tabular-nums md:inline">{l.lineCount(lines.length)}</span>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-0.5">
            {actions}
            <button type="button" aria-pressed={wrap} aria-label={l.wrap} title={l.wrap} onClick={() => setWrap(!wrap)} className={iconBtn}>
              <WrapText />
            </button>
            <button type="button" onClick={copy} aria-label={copied ? l.copied : l.copy} title={l.copy} className={cn(iconBtn, copied && "text-success hover:text-success")}>
              <span className="relative size-3.5">
                <Copy className={cn("absolute inset-0 transition-[opacity,scale] duration-200", copied && "scale-50 opacity-0")} />
                <Check className={cn("absolute inset-0 transition-[opacity,scale] duration-200", !copied && "scale-50 opacity-0")} />
              </span>
              <span className={cn("grid transition-[grid-template-columns] duration-200 ease-out motion-reduce:transition-none", copied ? "grid-cols-[1fr]" : "grid-cols-[0fr]")}>
                <span className="overflow-hidden whitespace-nowrap">{l.copied}</span>
              </span>
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? l.copied : ""}
          </span>
        </div>
      )}

      <div
        ref={contentRef}
        id={contentId}
        className={cn("relative transition-[max-height] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", collapsible && "overflow-hidden")}
        style={collapsible ? { maxHeight: expanded ? (fullHeight ?? undefined) : collapsedHeight } : undefined}
      >
        <pre
          ref={preRef}
          tabIndex={0}
          role="region"
          aria-label={l.region(name)}
          aria-busy={streaming || undefined}
          onScroll={(e) => {
            const el = e.currentTarget
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
          }}
          className={cn(
            "overflow-auto py-1.5 font-mono text-[13px] leading-[22px] outline-none [scrollbar-width:thin] [tab-size:2]",
            "focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_oklch,var(--brand)_45%,transparent)]"
          )}
          style={maxHeight !== undefined && !collapsible ? { maxHeight } : undefined}
        >
          <code className={cn("block", wrap ? "w-full" : "w-max min-w-full")}>
            {lines.map((tokens, i) => {
              const n = startLine + i
              const hl = highlighted.has(n)
              const isLast = i === lines.length - 1
              return (
                <span
                  key={i}
                  data-highlighted={hl ? "" : undefined}
                  className={cn("flex min-h-[22px] pr-4", hl && "bg-[linear-gradient(90deg,color-mix(in_oklch,var(--brand)_11%,transparent),color-mix(in_oklch,var(--brand)_4%,transparent))] shadow-[inset_2px_0_0_var(--brand)] dark:bg-[linear-gradient(90deg,color-mix(in_oklch,var(--brand)_18%,transparent),color-mix(in_oklch,var(--brand)_7%,transparent))]", !showLineNumbers && "pl-4")}
                >
                  {showLineNumbers && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "sticky left-0 shrink-0 bg-card pr-4 pl-4 text-right text-muted-foreground/55 tabular-nums select-none",
                        hl && "bg-[color-mix(in_oklch,var(--brand)_11%,var(--card))] font-medium text-brand dark:bg-[color-mix(in_oklch,var(--brand)_18%,var(--card))]"
                      )}
                      style={{ width: `calc(${gutter}ch + 2rem)` }}
                    >
                      {n}
                    </span>
                  )}
                  <span className={cn("min-w-0 flex-1", wrap ? "break-words whitespace-pre-wrap" : "whitespace-pre")}>
                    <CodeLine tokens={tokens} />
                    {streaming && isLast && (
                      <span
                        aria-hidden="true"
                        className="ml-px inline-block h-[15px] w-[7px] translate-y-[3px] rounded-[2px] bg-brand motion-safe:animate-[prompto-caret_1s_steps(2,start)_infinite]"
                      />
                    )}
                  </span>
                </span>
              )
            })}
          </code>
        </pre>
        {collapsible && !expanded && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-card" />
        )}
      </div>

      {collapsible && (
        <div className={cn("flex justify-center pb-3", expanded ? "border-t border-border/70 pt-2.5" : "-mt-5 relative")}>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded((v) => !v)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[12.5px] font-semibold text-foreground/85 outline-none",
              "shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.6),0_1px_2px_rgb(0_0_0/0.06),0_6px_16px_-8px_rgb(0_0_0/0.2)] dark:bg-muted dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]",
              "transition-[background-color,transform,color] duration-150 hover:text-foreground hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
            )}
          >
            {expanded ? l.collapse : l.showAll(hidden)}
            <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform duration-200", expanded && "rotate-180")} />
          </button>
        </div>
      )}
      <style href="prompto-caret" precedence="prompto">{`@keyframes prompto-caret{to{visibility:hidden}}`}</style>
    </div>
  )
}
