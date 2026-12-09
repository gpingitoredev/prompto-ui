import * as React from "react"
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Underline,
  Undo2,
  CornerDownLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ═══════════════════════ Testi ═══════════════════════ */

export interface RichTextEditorLabels {
  editor: string
  toolbar: string
  selectionMenu: string
  placeholder: string
  paragraph: string
  h1: string
  h2: string
  h3: string
  bold: string
  italic: string
  underline: string
  strike: string
  bulletList: string
  orderedList: string
  quote: string
  code: string
  codeBlock: string
  link: string
  unlink: string
  linkPlaceholder: string
  applyLink: string
  undo: string
  redo: string
  /** Contatore nel piè di pagina */
  count: (words: number, chars: number) => string
  /** Suggerimento nel piè di pagina */
  markdownHint: string
}

export const richTextEditorLabelsIt: RichTextEditorLabels = {
  editor: "Editor di testo",
  toolbar: "Formattazione",
  selectionMenu: "Formattazione della selezione",
  placeholder: "Scrivi qualcosa… usa # per i titoli, - per gli elenchi, > per le citazioni",
  paragraph: "Testo normale",
  h1: "Titolo 1",
  h2: "Titolo 2",
  h3: "Titolo 3",
  bold: "Grassetto",
  italic: "Corsivo",
  underline: "Sottolineato",
  strike: "Barrato",
  bulletList: "Elenco puntato",
  orderedList: "Elenco numerato",
  quote: "Citazione",
  code: "Codice in linea",
  codeBlock: "Blocco di codice",
  link: "Inserisci link",
  unlink: "Rimuovi link",
  linkPlaceholder: "Incolla o scrivi un indirizzo",
  applyLink: "Applica link",
  undo: "Annulla",
  redo: "Ripeti",
  count: (w, c) => `${w.toLocaleString("it-IT")} ${w === 1 ? "parola" : "parole"} · ${c.toLocaleString("it-IT")} caratteri`,
  markdownHint: "Supporta le scorciatoie Markdown",
}

/* ═══════════════════════ Sanificazione HTML ═══════════════════════ */

const ALLOWED = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "S", "STRIKE", "DEL", "H1", "H2", "H3", "UL", "OL", "LI", "BLOCKQUOTE", "CODE", "PRE", "A"])
const RENAME: Record<string, string> = { B: "strong", I: "em", STRIKE: "s", DEL: "s", H4: "h3", H5: "h3", H6: "h3", DIV: "p" }

/** Tiene solo i tag supportati dall'editor e i link http(s)/mailto/tel */
export function sanitizeRichText(html: string) {
  if (typeof DOMParser === "undefined") return html
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html")
  const clean = (node: Node, into: Node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        into.appendChild(document.createTextNode(child.textContent ?? ""))
        return
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return
      const el = child as HTMLElement
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "TEMPLATE"].includes(el.tagName)) return
      const tag = RENAME[el.tagName] ?? (ALLOWED.has(el.tagName) ? el.tagName.toLowerCase() : null)
      if (!tag) {
        clean(el, into)
        return
      }
      const out = document.createElement(tag)
      if (tag === "a") {
        const href = el.getAttribute("href") ?? ""
        if (/^(https?:|mailto:|tel:|\/|#)/i.test(href.trim())) {
          out.setAttribute("href", href.trim())
          out.setAttribute("target", "_blank")
          out.setAttribute("rel", "noopener noreferrer")
        }
      }
      clean(el, out)
      into.appendChild(out)
    })
  }
  const wrap = document.createElement("div")
  clean(doc.body, wrap)
  return wrap.innerHTML
}

function normalizeUrl(raw: string) {
  const v = raw.trim()
  if (!v) return ""
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(v)) return v
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`
  if (/^javascript:/i.test(v)) return ""
  return `https://${v}`
}

/* ═══════════════════════ Stato del formato ═══════════════════════ */

type Block = "p" | "h1" | "h2" | "h3" | "blockquote" | "pre" | "ul" | "ol"
type FormatState = { block: Block; bold: boolean; italic: boolean; underline: boolean; strike: boolean; code: boolean; link: HTMLAnchorElement | null }
const EMPTY_STATE: FormatState = { block: "p", bold: false, italic: false, underline: false, strike: false, code: false, link: null }

function closest(node: Node | null, root: HTMLElement, test: (el: HTMLElement) => boolean): HTMLElement | null {
  let n: Node | null = node
  while (n && n !== root) {
    if (n.nodeType === Node.ELEMENT_NODE && test(n as HTMLElement)) return n as HTMLElement
    n = n.parentNode
  }
  return null
}

function readState(root: HTMLElement): FormatState {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0 || !root.contains(sel.anchorNode)) return EMPTY_STATE
  const anchor = sel.anchorNode
  const has = (tags: string[]) => !!closest(anchor, root, (el) => tags.includes(el.tagName))
  let block: Block = "p"
  const list = closest(anchor, root, (el) => el.tagName === "UL" || el.tagName === "OL")
  const blockEl = closest(anchor, root, (el) => ["H1", "H2", "H3", "BLOCKQUOTE", "PRE"].includes(el.tagName))
  if (list) block = list.tagName.toLowerCase() as Block
  else if (blockEl) block = blockEl.tagName.toLowerCase() as Block
  const q = (cmd: string) => {
    try {
      return document.queryCommandState(cmd)
    } catch {
      return false
    }
  }
  return {
    block,
    bold: q("bold") || has(["STRONG", "B"]),
    italic: q("italic") || has(["EM", "I"]),
    underline: q("underline") || has(["U"]),
    strike: q("strikeThrough") || has(["S", "STRIKE", "DEL"]),
    code: has(["CODE"]) && block !== "pre",
    link: closest(anchor, root, (el) => el.tagName === "A") as HTMLAnchorElement | null,
  }
}

/* ═══════════════════════ Componente ═══════════════════════ */

export interface RichTextEditorProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** HTML iniziale (non controllato) */
  defaultValue?: string
  /** HTML controllato: viene riapplicato solo se diverso dal contenuto attuale */
  value?: string
  /** Riceve l'HTML sanificato a ogni modifica */
  onValueChange?: (html: string) => void
  placeholder?: string
  /** Mostra la barra degli strumenti fissa */
  toolbar?: boolean
  /** Mostra il menu flottante sulla selezione */
  selectionMenu?: boolean
  /** Mostra il conteggio di parole e caratteri */
  showCount?: boolean
  /** Converte #, -, 1., > e ``` a inizio riga */
  markdownShortcuts?: boolean
  readOnly?: boolean
  /** Altezza minima dell'area di scrittura */
  minHeight?: number | string
  /** Altezza massima prima dello scorrimento */
  maxHeight?: number | string
  labels?: Partial<RichTextEditorLabels>
  /** Classi per l'area contentEditable */
  contentClassName?: string
}

type Command =
  | "bold" | "italic" | "underline" | "strike" | "code"
  | "p" | "h1" | "h2" | "h3" | "quote" | "codeBlock" | "ul" | "ol"
  | "link" | "unlink" | "undo" | "redo"

export function RichTextEditor({
  defaultValue = "",
  value,
  onValueChange,
  placeholder,
  toolbar = true,
  selectionMenu = true,
  showCount = true,
  markdownShortcuts = true,
  readOnly = false,
  minHeight = 180,
  maxHeight,
  labels,
  contentClassName,
  className,
  ...props
}: RichTextEditorProps) {
  const l = { ...richTextEditorLabelsIt, ...labels }
  const rootRef = React.useRef<HTMLDivElement>(null)
  const editorRef = React.useRef<HTMLDivElement>(null)
  const savedRange = React.useRef<Range | null>(null)
  const lastHtml = React.useRef<string>("")
  const [state, setState] = React.useState<FormatState>(EMPTY_STATE)
  const [empty, setEmpty] = React.useState(true)
  const [counts, setCounts] = React.useState({ words: 0, chars: 0 })
  const [menu, setMenu] = React.useState<{ x: number; y: number; below: boolean } | null>(null)
  const [linkMode, setLinkMode] = React.useState<null | "toolbar" | "menu">(null)
  const [linkDraft, setLinkDraft] = React.useState("")
  const [isMac, setIsMac] = React.useState(false)
  const editorId = React.useId()

  React.useEffect(() => setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), [])
  const kbd = (k: string) => (isMac ? `⌘${k}` : `Ctrl+${k}`)

  const measure = React.useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const text = el.innerText.replace(/​/g, "")
    const trimmed = text.trim()
    setEmpty(!trimmed && !el.querySelector("li,blockquote,pre,h1,h2,h3"))
    setCounts({ words: trimmed ? trimmed.split(/\s+/).length : 0, chars: text.replace(/\n/g, "").length })
  }, [])

  // Contenuto iniziale
  React.useLayoutEffect(() => {
    const el = editorRef.current
    if (!el) return
    const html = sanitizeRichText(value ?? defaultValue)
    el.innerHTML = html
    lastHtml.current = html
    measure()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Valore controllato modificato dall'esterno
  React.useEffect(() => {
    const el = editorRef.current
    if (!el || value === undefined || value === lastHtml.current) return
    const html = sanitizeRichText(value)
    el.innerHTML = html
    lastHtml.current = html
    measure()
  }, [value, measure])

  const emit = React.useCallback(() => {
    const el = editorRef.current
    if (!el) return
    // Rimuove i residui lasciati dal browser (<br> unici, span di stile)
    el.querySelectorAll("span[style], font").forEach((n) => n.replaceWith(...Array.from(n.childNodes)))
    let html = el.innerHTML
    if (html === "<br>" || html === "<p><br></p>") html = ""
    lastHtml.current = html
    measure()
    onValueChange?.(html)
  }, [measure, onValueChange])

  /* ── Selezione e menu flottante ── */
  const refresh = React.useCallback(() => {
    const root = rootRef.current
    const el = editorRef.current
    if (!root || !el) return
    const sel = window.getSelection()
    const inside = !!sel && sel.rangeCount > 0 && el.contains(sel.anchorNode) && el.contains(sel.focusNode)
    if (inside) {
      setState(readState(el))
      savedRange.current = sel!.getRangeAt(0).cloneRange()
    }
    if (!selectionMenu || readOnly) return
    if (inside && !sel!.isCollapsed && sel!.toString().trim()) {
      const rect = sel!.getRangeAt(0).getBoundingClientRect()
      const box = root.getBoundingClientRect()
      const below = rect.top - box.top < 56
      setMenu({ x: rect.left + rect.width / 2 - box.left, y: below ? rect.bottom - box.top + 8 : rect.top - box.top - 8, below })
    } else if (linkMode !== "menu") {
      setMenu(null)
    }
  }, [selectionMenu, readOnly, linkMode])

  React.useEffect(() => {
    document.addEventListener("selectionchange", refresh)
    return () => document.removeEventListener("selectionchange", refresh)
  }, [refresh])

  const restoreSelection = () => {
    const r = savedRange.current
    const el = editorRef.current
    if (!r || !el) return
    el.focus({ preventScroll: true })
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(r)
  }

  const exec = (cmd: string, arg?: string) => {
    try {
      document.execCommand(cmd, false, arg)
    } catch {
      /* comando non supportato */
    }
  }

  const toggleInlineCode = () => {
    const el = editorRef.current!
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return
    const existing = closest(sel.anchorNode, el, (n) => n.tagName === "CODE")
    if (existing && existing.parentElement?.tagName !== "PRE") {
      existing.replaceWith(...Array.from(existing.childNodes))
      return
    }
    const range = sel.getRangeAt(0)
    if (range.collapsed) return
    const code = document.createElement("code")
    code.appendChild(range.extractContents())
    range.insertNode(code)
    sel.removeAllRanges()
    const after = document.createRange()
    after.selectNodeContents(code)
    sel.addRange(after)
  }

  const setBlock = (tag: "p" | "h1" | "h2" | "h3" | "blockquote" | "pre") => {
    const current = readState(editorRef.current!).block
    const target = current === tag ? "p" : tag
    if (current === "ul" || current === "ol") exec(current === "ul" ? "insertUnorderedList" : "insertOrderedList")
    exec("formatBlock", `<${target}>`)
  }

  const run = (cmd: Command) => {
    if (readOnly) return
    const el = editorRef.current
    if (!el) return
    if (cmd !== "link") restoreSelection()
    exec("styleWithCSS", "false")
    switch (cmd) {
      case "bold":
      case "italic":
      case "underline":
        exec(cmd)
        break
      case "strike":
        exec("strikeThrough")
        break
      case "code":
        toggleInlineCode()
        break
      case "p":
      case "h1":
      case "h2":
      case "h3":
        setBlock(cmd)
        break
      case "quote":
        setBlock("blockquote")
        break
      case "codeBlock":
        setBlock("pre")
        break
      case "ul":
        exec("insertUnorderedList")
        break
      case "ol":
        exec("insertOrderedList")
        break
      case "unlink": {
        const a = readState(el).link
        if (a) a.replaceWith(...Array.from(a.childNodes))
        else exec("unlink")
        break
      }
      case "undo":
      case "redo":
        exec(cmd)
        break
      case "link":
        return
    }
    emit()
    refresh()
  }

  const openLink = (where: "toolbar" | "menu") => {
    if (readOnly) return
    const el = editorRef.current
    if (!el) return
    setLinkDraft(readState(el).link?.getAttribute("href") ?? "")
    setLinkMode(where)
  }

  const applyLink = () => {
    const url = normalizeUrl(linkDraft)
    restoreSelection()
    const el = editorRef.current!
    const existing = readState(el).link
    if (!url) {
      if (existing) existing.replaceWith(...Array.from(existing.childNodes))
    } else if (existing) {
      existing.setAttribute("href", url)
    } else {
      const sel = window.getSelection()
      if (sel && sel.rangeCount && !sel.isCollapsed) exec("createLink", url)
      else exec("insertHTML", `<a href="${url.replace(/"/g, "&quot;")}">${linkDraft.trim().replace(/</g, "&lt;")}</a>&nbsp;`)
    }
    el.querySelectorAll("a").forEach((a) => {
      a.setAttribute("target", "_blank")
      a.setAttribute("rel", "noopener noreferrer")
    })
    setLinkMode(null)
    emit()
    refresh()
  }

  /* ── Scorciatoie ── */
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const mod = e.metaKey || e.ctrlKey
    const k = e.key.toLowerCase()
    if (mod && !e.altKey) {
      const map: Record<string, Command> = { b: "bold", i: "italic", u: "underline", e: "code", k: "link" }
      if (e.shiftKey && k === "x") return (e.preventDefault(), run("strike"))
      if (e.shiftKey && (k === "7" || k === "&")) return (e.preventDefault(), run("ol"))
      if (e.shiftKey && (k === "8" || k === "*")) return (e.preventDefault(), run("ul"))
      if (e.shiftKey && (k === "9" || k === "(")) return (e.preventDefault(), run("quote"))
      if (k === "z") return (e.preventDefault(), run(e.shiftKey ? "redo" : "undo"))
      if (k === "y") return (e.preventDefault(), run("redo"))
      if (map[k]) {
        e.preventDefault()
        if (map[k] === "link") openLink(selectionMenu && menu ? "menu" : "toolbar")
        else run(map[k])
        return
      }
    }
    if (mod && e.altKey && ["0", "1", "2", "3"].includes(e.code.replace("Digit", ""))) {
      e.preventDefault()
      const n = e.code.replace("Digit", "")
      run(n === "0" ? "p" : (`h${n}` as Command))
      return
    }
    // Scorciatoie Markdown a inizio riga
    if (markdownShortcuts && e.key === " " && !mod) {
      const sel = window.getSelection()
      if (!sel || !sel.isCollapsed || sel.anchorNode?.nodeType !== Node.TEXT_NODE) return
      const node = sel.anchorNode as Text
      const before = node.data.slice(0, sel.anchorOffset)
      const block = closest(node, editorRef.current!, (n) => ["P", "DIV", "H1", "H2", "H3", "LI"].includes(n.tagName))
      const isLineStart = !block || block.firstChild === node || node.parentNode === editorRef.current
      if (!isLineStart) return
      const patterns: [RegExp, Command][] = [
        [/^#$/, "h1"],
        [/^##$/, "h2"],
        [/^###$/, "h3"],
        [/^[-*]$/, "ul"],
        [/^1[.)]$/, "ol"],
        [/^>$/, "quote"],
        [/^```$/, "codeBlock"],
      ]
      const hit = patterns.find(([re]) => re.test(before))
      if (!hit) return
      e.preventDefault()
      node.deleteData(0, before.length)
      run(hit[1])
    }
    if (e.key === "Escape" && menu) setMenu(null)
  }

  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault()
    const html = e.clipboardData.getData("text/html")
    const text = e.clipboardData.getData("text/plain")
    if (html) exec("insertHTML", sanitizeRichText(html))
    else exec("insertText", text)
    emit()
  }

  /* ── UI ── */
  const items: { cmd: Command; label: string; icon: React.ElementType; active: boolean; shortcut?: string }[][] = [
    [
      { cmd: "p", label: l.paragraph, icon: Pilcrow, active: state.block === "p", shortcut: isMac ? "⌘⌥0" : "Ctrl+Alt+0" },
      { cmd: "h1", label: l.h1, icon: Heading1, active: state.block === "h1", shortcut: isMac ? "⌘⌥1" : "Ctrl+Alt+1" },
      { cmd: "h2", label: l.h2, icon: Heading2, active: state.block === "h2", shortcut: isMac ? "⌘⌥2" : "Ctrl+Alt+2" },
      { cmd: "h3", label: l.h3, icon: Heading3, active: state.block === "h3", shortcut: isMac ? "⌘⌥3" : "Ctrl+Alt+3" },
    ],
    [
      { cmd: "bold", label: l.bold, icon: Bold, active: state.bold, shortcut: kbd("B") },
      { cmd: "italic", label: l.italic, icon: Italic, active: state.italic, shortcut: kbd("I") },
      { cmd: "underline", label: l.underline, icon: Underline, active: state.underline, shortcut: kbd("U") },
      { cmd: "strike", label: l.strike, icon: Strikethrough, active: state.strike, shortcut: isMac ? "⌘⇧X" : "Ctrl+Maiusc+X" },
      { cmd: "code", label: l.code, icon: Code, active: state.code, shortcut: kbd("E") },
    ],
    [
      { cmd: "ul", label: l.bulletList, icon: List, active: state.block === "ul", shortcut: isMac ? "⌘⇧8" : "Ctrl+Maiusc+8" },
      { cmd: "ol", label: l.orderedList, icon: ListOrdered, active: state.block === "ol", shortcut: isMac ? "⌘⇧7" : "Ctrl+Maiusc+7" },
      { cmd: "quote", label: l.quote, icon: Quote, active: state.block === "blockquote", shortcut: isMac ? "⌘⇧9" : "Ctrl+Maiusc+9" },
      { cmd: "codeBlock", label: l.codeBlock, icon: SquareCode, active: state.block === "pre" },
    ],
    [{ cmd: "link", label: l.link, icon: Link2, active: !!state.link, shortcut: kbd("K") }],
    [
      { cmd: "undo", label: l.undo, icon: Undo2, active: false, shortcut: kbd("Z") },
      { cmd: "redo", label: l.redo, icon: Redo2, active: false, shortcut: isMac ? "⌘⇧Z" : "Ctrl+Y" },
    ],
  ]

  const btnCls = (active: boolean) =>
    cn(
      "relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] outline-none transition-[background-color,color,transform,box-shadow] duration-150 ease-out motion-safe:active:scale-[0.92] [&_svg]:size-4",
      "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40",
      active ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent)]" : "text-muted-foreground hover:bg-accent hover:text-foreground"
    )

  // Navigazione a frecce nella toolbar (roving tabindex)
  const onToolbarKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return
    const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-tool]:not(:disabled)"))
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    e.preventDefault()
    const next = e.key === "Home" ? 0 : e.key === "End" ? btns.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length
    btns.forEach((b, j) => (b.tabIndex = j === next ? 0 : -1))
    btns[next].focus()
  }

  const linkForm = (where: "toolbar" | "menu") => (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        applyLink()
      }}
      className="flex items-center gap-1"
    >
      <input
        autoFocus
        value={linkDraft}
        onChange={(e) => setLinkDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            setLinkMode(null)
            restoreSelection()
          }
        }}
        placeholder={l.linkPlaceholder}
        aria-label={l.linkPlaceholder}
        inputMode="url"
        className={cn(
          "h-8 min-w-0 rounded-[8px] border-0 bg-muted/55 px-2.5 text-[13px] outline-none placeholder:text-muted-foreground/80",
          where === "menu" ? "w-56" : "w-64 max-w-full",
          "shadow-[inset_0_0_0_1px_var(--border)] focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_3px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_3px_color-mix(in_oklch,var(--brand)_25%,transparent)]"
        )}
      />
      <button type="submit" aria-label={l.applyLink} title={l.applyLink} className={btnCls(false)}>
        <CornerDownLeft />
      </button>
      {state.link && (
        <button
          type="button"
          aria-label={l.unlink}
          title={l.unlink}
          className={btnCls(false)}
          onClick={() => {
            setLinkMode(null)
            run("unlink")
          }}
        >
          <Link2Off />
        </button>
      )}
    </form>
  )

  const keepSelection = (e: React.MouseEvent) => e.preventDefault()

  return (
    <div
      ref={rootRef}
      data-slot="rich-text-editor"
      data-readonly={readOnly || undefined}
      className={cn(
        "relative flex w-full flex-col rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "transition-shadow duration-150 has-[[data-slot=rich-text-content]:focus-visible]:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent),0_12px_32px_-16px_rgb(0_0_0/0.12)]",
        "dark:has-[[data-slot=rich-text-content]:focus-visible]:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_24%,transparent)]",
        className
      )}
      {...props}
    >
      <style href="prompto-rich-text-editor" precedence="prompto">
        {`@keyframes prompto-rte-menu{from{opacity:0;transform:translate(-50%,var(--rte-from)) scale(.96)}to{opacity:1;transform:translate(-50%,var(--rte-to)) scale(1)}}`}
      </style>

      {toolbar && !readOnly && (
        <div className="flex flex-wrap items-center gap-1 border-b border-border/70 px-2 py-1.5">
          {linkMode === "toolbar" ? (
            <div className="flex w-full items-center gap-1 motion-safe:animate-in">
              <Link2 className="mx-1.5 size-4 text-brand" aria-hidden="true" />
              {linkForm("toolbar")}
            </div>
          ) : (
            <div role="toolbar" aria-label={l.toolbar} aria-controls={editorId} onKeyDown={onToolbarKey} className="flex flex-wrap items-center gap-0.5">
              {items.map((group, gi) => (
                <React.Fragment key={gi}>
                  {gi > 0 && <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />}
                  {group.map((it, ii) => (
                    <button
                      key={it.cmd}
                      type="button"
                      data-tool
                      tabIndex={gi === 0 && ii === 0 ? 0 : -1}
                      aria-label={it.label}
                      aria-pressed={it.cmd === "undo" || it.cmd === "redo" || it.cmd === "link" ? undefined : it.active}
                      aria-keyshortcuts={it.shortcut?.replace("⌘", "Meta+").replace("⌥", "Alt+").replace("⇧", "Shift+")}
                      title={it.shortcut ? `${it.label} (${it.shortcut})` : it.label}
                      onMouseDown={keepSelection}
                      onClick={() => (it.cmd === "link" ? openLink("toolbar") : run(it.cmd))}
                      className={btnCls(it.active)}
                    >
                      <it.icon />
                    </button>
                  ))}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        id={editorId}
        ref={editorRef}
        data-slot="rich-text-content"
        role="textbox"
        aria-multiline="true"
        aria-label={l.editor}
        aria-placeholder={placeholder ?? l.placeholder}
        aria-readonly={readOnly || undefined}
        contentEditable={!readOnly}
        suppressContentEditableWarning
        spellCheck
        onInput={emit}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onFocus={() => exec("defaultParagraphSeparator", "p")}
        onBlur={() => {
          if (!linkMode) window.setTimeout(() => !rootRef.current?.contains(document.activeElement) && setMenu(null), 120)
        }}
        className={cn(
          "relative overflow-y-auto px-5 py-4 text-[15px] leading-relaxed outline-none selection:bg-brand/20",
          "[&>*+*]:mt-3 [&_p]:min-h-[1lh]",
          "[&_h1]:font-display [&_h1]:text-[26px] [&_h1]:leading-tight [&_h1]:font-semibold [&_h1]:tracking-[-0.03em]",
          "[&_h2]:font-display [&_h2]:text-xl [&_h2]:leading-snug [&_h2]:font-semibold [&_h2]:tracking-[-0.02em]",
          "[&_h3]:font-display [&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:tracking-[-0.015em]",
          "[&_strong]:font-semibold [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:decoration-brand/35 [&_a]:underline-offset-[3px] [&_a:hover]:decoration-brand",
          "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:pl-1 [&_li+li]:mt-1 [&_li::marker]:text-brand/70",
          "[&_blockquote]:relative [&_blockquote]:rounded-r-lg [&_blockquote]:bg-brand/[0.04] [&_blockquote]:py-1.5 [&_blockquote]:pr-3 [&_blockquote]:pl-4 [&_blockquote]:text-foreground/80 [&_blockquote]:italic [&_blockquote]:shadow-[inset_2px_0_0_var(--brand)]",
          "[&_code]:rounded-[6px] [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_code]:text-brand [&_code]:shadow-[inset_0_0_0_1px_var(--border)] dark:[&_code]:bg-input/40",
          "[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-muted/70 [&_pre]:px-4 [&_pre]:py-3 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-relaxed [&_pre]:whitespace-pre-wrap [&_pre]:shadow-[inset_0_0_0_1px_var(--border)] dark:[&_pre]:bg-input/25",
          "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_pre_code]:shadow-none",
          readOnly && "cursor-default",
          contentClassName
        )}
        style={{ minHeight, maxHeight }}
      />

      {empty && (
        <span aria-hidden="true" className="pointer-events-none absolute top-4 right-5 left-5 truncate text-[15px] leading-relaxed text-muted-foreground/70">
          {placeholder ?? l.placeholder}
        </span>
      )}
      </div>

      {showCount && (
        <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-2 text-[11.5px] text-muted-foreground">
          <span className="hidden sm:inline">{!readOnly && markdownShortcuts ? l.markdownHint : ""}</span>
          <span className="font-mono tabular-nums">
            {l.count(counts.words, counts.chars)}
          </span>
        </div>
      )}

      {/* Menu flottante sulla selezione */}
      {menu && selectionMenu && !readOnly && (
        <div
          role="toolbar"
          aria-label={l.selectionMenu}
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).tagName !== "INPUT") e.preventDefault()
          }}
          onKeyDown={onToolbarKey}
          className={cn(
            "absolute z-20 flex items-center gap-0.5 rounded-xl bg-popover p-1 text-popover-foreground",
            "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_16px_40px_-12px_rgb(0_0_0/0.7)]",
            "motion-safe:animate-[prompto-rte-menu_140ms_cubic-bezier(0.2,0.8,0.2,1)]",
            menu.below ? "[--rte-from:-4px] [--rte-to:0px]" : "[--rte-from:calc(-100%+4px)] [--rte-to:-100%]"
          )}
          style={{ left: menu.x, top: menu.y, transform: `translate(-50%, ${menu.below ? "0" : "-100%"})` }}
        >
          {linkMode === "menu"
            ? linkForm("menu")
            : (
                [
                  ["bold", l.bold, Bold, state.bold],
                  ["italic", l.italic, Italic, state.italic],
                  ["underline", l.underline, Underline, state.underline],
                  ["strike", l.strike, Strikethrough, state.strike],
                  ["code", l.code, Code, state.code],
                  ["h2", l.h2, Heading2, state.block === "h2"],
                  ["link", l.link, Link2, !!state.link],
                ] as const
              ).map(([cmd, label, Icon, active], i) => (
                <React.Fragment key={cmd}>
                  {(cmd === "h2" || cmd === "link") && <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-border" />}
                  <button
                    type="button"
                    data-tool
                    tabIndex={i === 0 ? 0 : -1}
                    aria-label={label}
                    aria-pressed={cmd === "link" ? undefined : active}
                    title={label}
                    onClick={() => (cmd === "link" ? openLink("menu") : run(cmd))}
                    className={btnCls(active)}
                  >
                    <Icon />
                  </button>
                </React.Fragment>
              ))}
        </div>
      )}
    </div>
  )
}
