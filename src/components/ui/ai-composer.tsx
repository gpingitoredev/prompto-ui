import * as React from "react"
import { ArrowUp, AtSign, Brain, ChevronDown, FileText, Globe, Paperclip, Slash, Square, X } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  SlashCommandMenu,
  detectTrigger,
  optionId,
  type SlashCommand,
  type SlashCommandMenuHandle,
  type SlashCommandMenuLabels,
} from "@/components/ui/slash-command-menu"

/* ───────────────── Tipi ───────────────── */

export type AiComposerVariant = "floating" | "docked" | "compact"
export type AiComposerStatus = "idle" | "submitted" | "generating"
export type AiComposerMentionType = "person" | "file" | "tool"

export interface AiComposerMention {
  id: string
  label: string
  type: AiComposerMentionType
  description?: string
  /** URL dell'avatar (persone) */
  avatar?: string
  /** Icona per file e strumenti */
  icon?: React.ReactNode
}

export interface AiComposerTool {
  id: string
  label: string
  icon?: React.ReactNode
}

export interface AiComposerModel {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
}

export interface AiComposerMessage {
  /** Testo con le menzioni come @Etichetta e il comando come /id */
  text: string
  mentions: AiComposerMention[]
  command?: SlashCommand
  files: File[]
  /** Strumenti attivi al momento dell'invio */
  tools: string[]
  model?: string
}

export interface AiComposerLabels {
  placeholder: string
  placeholderCompact: string
  /** aria-label del campo */
  message: string
  attach: string
  attachments: string
  removeAttachment: (name: string) => string
  dropFiles: string
  /** aria-label del gruppo di strumenti */
  tools: string
  webSearch: string
  extendedThinking: string
  model: string
  send: string
  stop: string
  /** Intestazioni dei menu */
  commands: string
  mentions: string
  mentionGroups: Record<AiComposerMentionType, string>
  /** Suggerimenti nella barra */
  hintCommands: string
  hintMentions: string
  /** Nota sotto la variante docked */
  disclaimer: string
  /** Annunci per screen reader */
  toolToggled: (label: string, on: boolean) => string
  filesAdded: (n: number) => string
  formatBytes: (n: number) => string
  /** Testi del menu comandi/menzioni */
  menu?: Partial<SlashCommandMenuLabels>
}

export const aiComposerLabelsIt: AiComposerLabels = {
  placeholder: "Chiedi qualsiasi cosa…",
  placeholderCompact: "Scrivi un messaggio…",
  message: "Messaggio per l'assistente",
  attach: "Allega file",
  attachments: "Allegati",
  removeAttachment: (n) => `Rimuovi ${n}`,
  dropFiles: "Rilascia per allegare",
  tools: "Strumenti",
  webSearch: "Ricerca web",
  extendedThinking: "Ragionamento esteso",
  model: "Modello",
  send: "Invia messaggio",
  stop: "Interrompi generazione",
  commands: "Comandi",
  mentions: "Menziona",
  mentionGroups: { person: "Persone", file: "File", tool: "Strumenti" },
  hintCommands: "comandi",
  hintMentions: "menziona",
  disclaimer: "L'assistente può commettere errori. Verifica le informazioni importanti.",
  toolToggled: (l, on) => `${l} ${on ? "attivato" : "disattivato"}`,
  filesAdded: (n) => (n === 1 ? "1 file allegato" : `${n} file allegati`),
  formatBytes: (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1).replace(".", ",")} MB`),
}

/* ───────────────── Utilità DOM del campo ───────────────── */

type Trigger = { char: "/" | "@"; query: string; node: Text; start: number; end: number }

const CHIP_BASE =
  "mx-px inline-flex items-center gap-1 rounded-full py-px pr-2 pl-0.5 align-[-0.2em] text-[0.92em] leading-5 font-medium whitespace-nowrap select-none"
const CHIP_MENTION = `${CHIP_BASE} bg-accent text-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/40`
const CHIP_COMMAND = `${CHIP_BASE} bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)] dark:bg-brand/20`
const CHIP_ICON = "flex size-[18px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-background text-[9px] font-bold text-brand [&>svg]:size-3 dark:bg-input/60"

function serialize(root: HTMLElement, mentionsById: Map<string, AiComposerMention>, commandsById: Map<string, SlashCommand>) {
  let text = ""
  const mentions: AiComposerMention[] = []
  let command: SlashCommand | undefined
  const walk = (node: Node) => {
    node.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) text += (n.textContent ?? "").replace(/ /g, " ")
      else if (n instanceof HTMLElement) {
        const chip = n.dataset.chip
        if (chip === "mention") {
          const m = mentionsById.get(n.dataset.id ?? "")
          if (m && !mentions.includes(m)) mentions.push(m)
          text += `@${n.dataset.label}`
        } else if (chip === "command") {
          command ??= commandsById.get(n.dataset.id ?? "")
          text += `/${n.dataset.id}`
        } else if (n.tagName === "BR") text += "\n"
        else {
          if ((n.tagName === "DIV" || n.tagName === "P") && text && !text.endsWith("\n")) text += "\n"
          walk(n)
        }
      }
    })
  }
  walk(root)
  return { text: text.replace(/\n+$/, ""), mentions, command }
}

function placeCaretAfter(node: Node) {
  const sel = window.getSelection()
  if (!sel) return
  const r = document.createRange()
  r.setStartAfter(node)
  r.collapse(true)
  sel.removeAllRanges()
  sel.addRange(r)
}

function insertAtCaret(root: HTMLElement, node: Node) {
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount || !root.contains(sel.anchorNode)) {
    root.appendChild(node)
  } else {
    const r = sel.getRangeAt(0)
    r.deleteContents()
    r.insertNode(node)
  }
  placeCaretAfter(node)
}

/* ───────────────── Componente ───────────────── */

export interface AiComposerProps extends Omit<React.ComponentProps<"div">, "onSubmit" | "defaultValue"> {
  variant?: AiComposerVariant
  status?: AiComposerStatus
  onSubmit?: (message: AiComposerMessage) => void
  onStop?: () => void
  /** Testo iniziale (non controllato) */
  defaultValue?: string
  /** Chiamata a ogni modifica con il testo serializzato */
  onValueChange?: (text: string) => void
  /** Comandi del menu "/" */
  commands?: SlashCommand[]
  /** Chiamata quando si sceglie un comando (oltre a inserirlo come chip) */
  onCommand?: (command: SlashCommand) => void
  /** Voci del menu "@" */
  mentions?: AiComposerMention[]
  /** Strumenti attivabili (default: Ricerca web, Ragionamento esteso) */
  tools?: AiComposerTool[]
  activeTools?: string[]
  defaultActiveTools?: string[]
  onActiveToolsChange?: (ids: string[]) => void
  models?: AiComposerModel[]
  model?: string
  defaultModel?: string
  onModelChange?: (id: string) => void
  /** Tipi accettati per gli allegati */
  accept?: string
  /** Nasconde il pulsante allegati */
  hideAttach?: boolean
  disabled?: boolean
  autoFocus?: boolean
  labels?: Partial<AiComposerLabels>
}

let seed = 0

export function AiComposer({
  variant = "floating",
  status = "idle",
  onSubmit,
  onStop,
  defaultValue,
  onValueChange,
  commands = [],
  onCommand,
  mentions = [],
  tools: toolsProp,
  activeTools: activeToolsProp,
  defaultActiveTools = [],
  onActiveToolsChange,
  models,
  model: modelProp,
  defaultModel,
  onModelChange,
  accept,
  hideAttach,
  disabled = false,
  autoFocus,
  labels: labelsProp,
  className,
  ...props
}: AiComposerProps) {
  const labels = { ...aiComposerLabelsIt, ...labelsProp }
  const uid = React.useId()
  const editorRef = React.useRef<HTMLDivElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const menuRef = React.useRef<SlashCommandMenuHandle>(null)
  const modelMenuRef = React.useRef<SlashCommandMenuHandle>(null)
  const modelBtnRef = React.useRef<HTMLButtonElement>(null)
  const dismissedRef = React.useRef<{ node: Text; start: number } | null>(null)

  const [empty, setEmpty] = React.useState(!defaultValue)
  const [trigger, setTrigger] = React.useState<Trigger | null>(null)
  const [anchor, setAnchor] = React.useState<DOMRect | null>(null)
  const [activeDesc, setActiveDesc] = React.useState<string>()
  const [files, setFiles] = React.useState<{ id: string; file: File; url?: string }[]>([])
  const [dragging, setDragging] = React.useState(false)
  const [announce, setAnnounce] = React.useState("")
  const [modelOpen, setModelOpen] = React.useState(false)
  const [modelActive, setModelActive] = React.useState<string>()

  const tools = React.useMemo<AiComposerTool[]>(
    () =>
      toolsProp ?? [
        { id: "web", label: labels.webSearch, icon: <Globe /> },
        { id: "reasoning", label: labels.extendedThinking, icon: <Brain /> },
      ],
    [toolsProp, labels.webSearch, labels.extendedThinking]
  )
  const [toolsInner, setToolsInner] = React.useState(defaultActiveTools)
  const activeTools = activeToolsProp ?? toolsInner
  const [modelInner, setModelInner] = React.useState(defaultModel ?? models?.[0]?.id)
  const model = modelProp ?? modelInner
  const currentModel = models?.find((m) => m.id === model)

  const mentionsById = React.useMemo(() => new Map(mentions.map((m) => [m.id, m])), [mentions])
  const commandsById = React.useMemo(() => new Map(commands.map((c) => [c.id, c])), [commands])
  const busy = status !== "idle"
  const canSend = !disabled && !busy && (!empty || files.length > 0)

  // Testo iniziale + autofocus
  React.useEffect(() => {
    const el = editorRef.current
    if (el && defaultValue) el.textContent = defaultValue
    if (autoFocus) el?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filesRef = React.useRef(files)
  filesRef.current = files
  React.useEffect(() => () => filesRef.current.forEach((f) => f.url && URL.revokeObjectURL(f.url)), [])

  /* Rilevamento di "/" e "@" al cursore */
  const readTrigger = React.useCallback(() => {
    const root = editorRef.current
    const sel = window.getSelection()
    if (!root || !sel || !sel.rangeCount || !sel.isCollapsed || !root.contains(sel.anchorNode)) return setTrigger(null)
    const node = sel.anchorNode
    if (!node || node.nodeType !== Node.TEXT_NODE) return setTrigger(null)
    const text = (node.textContent ?? "").replace(/ /g, " ")
    const triggers = [...(commands.length ? ["/"] : []), ...(mentions.length ? ["@"] : [])]
    const m = detectTrigger(text, sel.anchorOffset, triggers)
    if (!m || (dismissedRef.current?.node === node && dismissedRef.current.start === m.start)) return setTrigger(null)
    // Un comando è ammesso solo come prima parola del messaggio
    if (m.trigger === "/") {
      const r = document.createRange()
      r.setStart(root, 0)
      r.setEnd(node, m.start)
      if (r.toString().trim()) return setTrigger(null)
    }
    const r = document.createRange()
    r.setStart(node, m.start)
    r.setEnd(node, m.start + 1)
    setAnchor(r.getBoundingClientRect())
    setTrigger({ char: m.trigger as "/" | "@", query: m.query, node: node as Text, start: m.start, end: sel.anchorOffset })
  }, [commands.length, mentions.length])

  React.useEffect(() => {
    const onSel = () => {
      if (document.activeElement === editorRef.current) readTrigger()
    }
    document.addEventListener("selectionchange", onSel)
    return () => document.removeEventListener("selectionchange", onSel)
  }, [readTrigger])

  const emit = () => {
    const el = editorRef.current
    if (!el) return
    const { text } = serialize(el, mentionsById, commandsById)
    const isEmpty = !text.trim() && !el.querySelector("[data-chip]")
    setEmpty(isEmpty)
    if (isEmpty && !el.textContent && el.innerHTML !== "") el.innerHTML = "" // rimuove <br> residui
    onValueChange?.(text)
  }

  const replaceTrigger = (chip: HTMLElement) => {
    const t = trigger
    if (!t) return
    const r = document.createRange()
    r.setStart(t.node, t.start)
    r.setEnd(t.node, Math.min(t.end, t.node.length))
    r.deleteContents()
    r.insertNode(chip)
    const space = document.createTextNode(" ")
    chip.after(space)
    placeCaretAfter(space)
    setTrigger(null)
    emit()
  }

  const iconFromMenu = (id: string) => {
    const opt = document.getElementById(optionId(`${uid}-menu`, id))
    const svg = opt?.querySelector("svg")
    return svg ? (svg.cloneNode(true) as SVGElement) : null
  }

  const selectItem = (item: SlashCommand) => {
    if (!trigger) return
    const chip = document.createElement("span")
    chip.contentEditable = "false"
    const icon = document.createElement("span")
    icon.setAttribute("aria-hidden", "true")
    icon.className = CHIP_ICON
    if (trigger.char === "/") {
      const cmd = commandsById.get(item.id)!
      chip.dataset.chip = "command"
      chip.dataset.id = cmd.id
      chip.className = CHIP_COMMAND
      const svg = iconFromMenu(item.id)
      if (svg) icon.appendChild(svg)
      else icon.textContent = "/"
      chip.append(icon, document.createTextNode(cmd.label))
      onCommand?.(cmd)
    } else {
      const m = mentionsById.get(item.id)!
      chip.dataset.chip = "mention"
      chip.dataset.id = m.id
      chip.dataset.label = m.label
      chip.className = CHIP_MENTION
      if (m.avatar) {
        const img = document.createElement("img")
        img.src = m.avatar
        img.alt = ""
        img.className = "size-full object-cover"
        icon.appendChild(img)
      } else {
        const svg = m.type !== "person" ? iconFromMenu(item.id) : null
        if (svg) icon.appendChild(svg)
        else icon.textContent = m.label.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()
      }
      chip.append(icon, document.createTextNode(m.label))
    }
    replaceTrigger(chip)
  }

  const addFiles = (list: FileList | File[]) => {
    const arr = Array.from(list)
    if (!arr.length) return
    setFiles((prev) => [...prev, ...arr.map((file) => ({ id: `f${++seed}`, file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined }))])
    setAnnounce(labels.filesAdded(arr.length))
  }

  const removeFile = (id: string) =>
    setFiles((prev) => {
      const f = prev.find((x) => x.id === id)
      if (f?.url) URL.revokeObjectURL(f.url)
      return prev.filter((x) => x.id !== id)
    })

  const toggleTool = (t: AiComposerTool) => {
    const on = !activeTools.includes(t.id)
    const next = on ? [...activeTools, t.id] : activeTools.filter((x) => x !== t.id)
    if (activeToolsProp === undefined) setToolsInner(next)
    onActiveToolsChange?.(next)
    setAnnounce(labels.toolToggled(t.label, on))
  }

  const chooseModel = (id: string) => {
    if (modelProp === undefined) setModelInner(id)
    onModelChange?.(id)
    setModelOpen(false)
    modelBtnRef.current?.focus()
  }

  const submit = () => {
    const el = editorRef.current
    if (!el || !canSend) return
    const { text, mentions: used, command } = serialize(el, mentionsById, commandsById)
    onSubmit?.({ text: text.trim(), mentions: used, command, files: files.map((f) => f.file), tools: activeTools, model })
    el.innerHTML = ""
    files.forEach((f) => f.url && URL.revokeObjectURL(f.url))
    setFiles([])
    setEmpty(true)
    setTrigger(null)
    onValueChange?.("")
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (trigger && menuRef.current?.handleKeyDown(e)) return
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault()
      if (e.shiftKey) {
        const el = editorRef.current!
        insertAtCaret(el, document.createElement("br"))
        // un <br> finale non è visibile: ne serve un secondo come "sentinella"
        if (!el.lastChild || el.lastChild.nodeName === "BR") el.appendChild(document.createElement("br"))
        emit()
      } else submit()
    }
  }

  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.clipboardData.files.length) addFiles(e.clipboardData.files)
    const text = e.clipboardData.getData("text/plain")
    if (!text) return
    if (!document.execCommand?.("insertText", false, text)) insertAtCaret(editorRef.current!, document.createTextNode(text))
    emit()
  }

  const menuItems: SlashCommand[] = React.useMemo(() => {
    if (trigger?.char === "@") {
      const order: AiComposerMentionType[] = ["person", "file", "tool"]
      return [...mentions]
        .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
        .map((m) => ({
          id: m.id,
          label: m.label,
          description: m.description,
          group: labels.mentionGroups[m.type],
          icon: m.avatar ? (
            <span data-slot="avatar" className="block size-8 overflow-hidden rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.06)]">
              <img src={m.avatar} alt="" className="size-full object-cover" />
            </span>
          ) : (
            (m.icon ?? (m.type === "file" ? <FileText /> : <span className="text-[11px] font-bold">{m.label.slice(0, 2).toUpperCase()}</span>))
          ),
        }))
    }
    return commands
  }, [trigger?.char, mentions, commands, labels.mentionGroups])

  const compact = variant === "compact"
  const menuOpen = !!trigger && !disabled

  /* ── Pezzi ── */

  const attachBtn = !hideAttach && (
    <IconButton label={labels.attach} onClick={() => fileRef.current?.click()} disabled={disabled} className={cn(compact && "m-0.5")}>
      <Paperclip />
    </IconButton>
  )

  const sendBtn = busy ? (
    <button
      type="button"
      aria-label={labels.stop}
      title={labels.stop}
      onClick={onStop}
      className={cn(
        "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground outline-none",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18)] transition-transform duration-150 motion-safe:active:scale-95 focus-visible:ring-4 focus-visible:ring-brand/25"
      )}
    >
      <svg aria-hidden viewBox="0 0 36 36" className="absolute inset-0 size-full motion-safe:animate-spin [animation-duration:1.4s]">
        <circle cx="18" cy="18" r="16.5" fill="none" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" strokeDasharray="26 80" />
      </svg>
      <Square className="size-3 fill-current" />
    </button>
  ) : (
    <button
      type="button"
      aria-label={labels.send}
      title={labels.send}
      disabled={!canSend}
      onClick={submit}
      className={cn(
        "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,box-shadow,transform,opacity] duration-150 motion-safe:active:scale-95",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed",
        canSend
          ? "bg-brand text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_20px_-8px_var(--brand)] hover:bg-brand/92"
          : "bg-muted text-muted-foreground/70 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30"
      )}
    >
      <ArrowUp className="size-[18px]" strokeWidth={2.25} />
    </button>
  )

  const editor = (
    <div className={cn("relative min-w-0 flex-1", compact ? "py-1.5" : "px-3 pt-2.5 pb-1")}>
      {empty && (
        <span aria-hidden className={cn("pointer-events-none absolute truncate text-muted-foreground select-none", compact ? "inset-x-0 top-1.5" : "inset-x-3 top-2.5")}>
          {compact ? labels.placeholderCompact : labels.placeholder}
        </span>
      )}
      <div
        ref={editorRef}
        role="textbox"
        aria-multiline="true"
        aria-label={labels.message}
        aria-placeholder={compact ? labels.placeholderCompact : labels.placeholder}
        aria-disabled={disabled || undefined}
        aria-autocomplete={commands.length || mentions.length ? "list" : undefined}
        aria-controls={menuOpen ? `${uid}-menu` : undefined}
        aria-activedescendant={menuOpen ? activeDesc : undefined}
        contentEditable={!disabled}
        suppressContentEditableWarning
        spellCheck
        onInput={() => {
          emit()
          readTrigger()
        }}
        onKeyDown={onKeyDown}
        onPaste={onPaste}
        onBlur={() => setTrigger(null)}
        className={cn(
          "w-full overflow-y-auto leading-6 break-words whitespace-pre-wrap outline-none [overflow-wrap:anywhere]",
          compact ? "max-h-28 min-h-6 text-sm" : "max-h-60 min-h-12 text-[15px]",
          disabled && "cursor-not-allowed"
        )}
      />
    </div>
  )

  const attachmentsRow = files.length > 0 && (
    <ul aria-label={labels.attachments} className={cn("flex flex-wrap gap-2", compact ? "px-2 pb-2" : "px-2 pt-1")}>
      {files.map((f) => (
        <li
          key={f.id}
          className="group/file flex max-w-56 items-center gap-2 rounded-xl bg-background py-1 pr-1 pl-1 text-xs shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05),0_4px_10px_-6px_rgb(0_0_0/0.12)] motion-safe:animate-in dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
        >
          {f.url ? (
            <img src={f.url} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
          ) : (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand ring-1 ring-brand/15 ring-inset">
              <FileText className="size-4" />
            </span>
          )}
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{f.file.name}</span>
            <span className="text-[11px] text-muted-foreground tabular-nums">{labels.formatBytes(f.file.size)}</span>
          </span>
          <button
            type="button"
            aria-label={labels.removeAttachment(f.file.name)}
            onClick={() => removeFile(f.id)}
            className="ml-auto flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-destructive/10 hover:text-destructive focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-90"
          >
            <X className="size-3.5" />
          </button>
        </li>
      ))}
    </ul>
  )

  const toolPills = tools.length > 0 && (
    <div role="group" aria-label={labels.tools} className="flex shrink-0 items-center gap-1">
      {tools.map((t) => {
        const on = activeTools.includes(t.id)
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => toggleTool(t)}
            title={t.label}
            className={cn(
              "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium outline-none select-none",
              "transition-[background-color,color,box-shadow,transform] duration-150 motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/20 disabled:opacity-50",
              "[&_svg]:size-4 [&_svg]:shrink-0",
              on
                ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,transparent)] dark:bg-brand/20"
                : "text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-accent hover:text-foreground"
            )}
          >
            {t.icon}
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        )
      })}
    </div>
  )

  const modelPicker = models && models.length > 0 && (
    <>
      <button
        ref={modelBtnRef}
        type="button"
        disabled={disabled}
        aria-label={`${labels.model}: ${currentModel?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={modelOpen}
        aria-controls={modelOpen ? `${uid}-models` : undefined}
        aria-activedescendant={modelOpen ? modelActive : undefined}
        onClick={() => setModelOpen((o) => !o)}
        onKeyDown={(e) => {
          if (modelOpen && modelMenuRef.current?.handleKeyDown(e)) return
          if (!modelOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault()
            setModelOpen(true)
          }
        }}
        className="inline-flex h-8 min-w-0 shrink cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 select-none hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:active:scale-[0.97] aria-expanded:bg-accent aria-expanded:text-foreground disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0"
      >
        {currentModel?.icon}
        <span className="max-w-32 min-w-0 truncate">{currentModel?.label}</span>
        <ChevronDown className={cn("!size-3.5 transition-transform duration-150", modelOpen && "rotate-180")} />
      </button>
      <SlashCommandMenu
        ref={modelMenuRef}
        id={`${uid}-models`}
        open={modelOpen}
        anchor={modelBtnRef.current}
        commands={models.map((m) => ({ id: m.id, label: m.label, description: m.description, icon: m.icon }))}
        selectedId={model}
        shouldFilter={false}
        hideFooter
        heading={labels.model}
        onSelect={(c) => chooseModel(c.id)}
        onClose={() => setModelOpen(false)}
        onActiveIdChange={setModelActive}
        labels={{ ...labels.menu, list: labels.model }}
        className="w-72"
      />
    </>
  )

  const hints = (commands.length > 0 || mentions.length > 0) && (
    <span aria-hidden className="hidden shrink-0 items-center gap-2.5 text-[11px] whitespace-nowrap text-muted-foreground @[44rem]/composer:flex">
      {commands.length > 0 && (
        <span className="flex items-center gap-1">
          <KeyHint>
            <Slash className="size-2.5" />
          </KeyHint>
          {labels.hintCommands}
        </span>
      )}
      {mentions.length > 0 && (
        <span className="flex items-center gap-1">
          <KeyHint>
            <AtSign className="size-2.5" />
          </KeyHint>
          {labels.hintMentions}
        </span>
      )}
    </span>
  )

  const surfaceDrop = {
    onDragOver: (e: React.DragEvent) => {
      if (disabled || hideAttach || !e.dataTransfer.types.includes("Files")) return
      e.preventDefault()
      setDragging(true)
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false)
    },
    onDrop: (e: React.DragEvent) => {
      if (!e.dataTransfer.files.length) return
      e.preventDefault()
      setDragging(false)
      addFiles(e.dataTransfer.files)
    },
  }

  const dropOverlay = dragging && (
    <div className="pointer-events-none absolute inset-1 z-10 flex items-center justify-center rounded-[inherit] border-2 border-dashed border-brand/60 bg-brand/5 text-sm font-medium text-brand backdrop-blur-[2px] motion-safe:animate-fade">
      {labels.dropFiles}
    </div>
  )

  return (
    <div
      data-slot="ai-composer"
      data-variant={variant}
      data-status={status}
      className={cn(
        "group/composer @container/composer relative w-full",
        variant === "floating" && "mx-auto max-w-2xl",
        variant === "docked" && "border-t border-border/70 bg-background/80 px-3 pt-3 pb-2 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65",
        disabled && "opacity-60",
        className
      )}
      {...props}
    >
      {variant === "floating" && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-3 rounded-[40px] bg-[radial-gradient(60%_80%_at_50%_100%,color-mix(in_oklch,var(--brand)_35%,transparent),transparent_70%)] opacity-0 blur-2xl transition-opacity duration-300 group-focus-within/composer:opacity-100 motion-reduce:transition-none"
        />
      )}
      <div
        {...surfaceDrop}
        className={cn(
          "relative transition-[background-color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
          variant === "floating" && [
            "rounded-[26px] bg-card p-2",
            "shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-8px_rgb(0_0_0/0.1),0_24px_48px_-24px_rgb(0_0_0/0.16)]",
            "dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_24px_48px_-24px_rgb(0_0_0/0.6)]",
            "focus-within:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_0_0_1px_color-mix(in_oklch,var(--brand)_55%,transparent),0_0_0_5px_color-mix(in_oklch,var(--brand)_12%,transparent),0_24px_56px_-24px_color-mix(in_oklch,var(--brand)_55%,transparent)]",
            "dark:focus-within:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_color-mix(in_oklch,var(--brand)_60%,transparent),0_0_0_5px_color-mix(in_oklch,var(--brand)_18%,transparent),0_24px_56px_-24px_color-mix(in_oklch,var(--brand)_45%,transparent)]",
          ],
          variant === "docked" && [
            "mx-auto max-w-3xl rounded-2xl bg-muted/50 p-1.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20",
            "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent)] dark:focus-within:bg-input/10",
            "dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          ],
          variant === "compact" && [
            "rounded-[22px] bg-muted/50 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20",
            "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent)] dark:focus-within:bg-input/10",
            "dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          ]
        )}
      >
        {dropOverlay}
        {attachmentsRow}
        {compact ? (
          <div className="flex items-end gap-1">
            {attachBtn}
            <div className="flex min-w-0 flex-1 px-1">{editor}</div>
            {sendBtn}
          </div>
        ) : (
          <>
            {editor}
            <div className="flex items-center gap-1 px-1 pt-1">
              <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
                {attachBtn}
                {toolPills}
                {modelPicker}
              </div>
              {empty && hints}
              {sendBtn}
            </div>
          </>
        )}
      </div>
      {variant === "docked" && <p className="mx-auto mt-2 max-w-3xl text-center text-[11px] text-muted-foreground">{labels.disclaimer}</p>}

      <input
        ref={fileRef}
        type="file"
        multiple
        accept={accept}
        hidden
        tabIndex={-1}
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files)
          e.target.value = ""
        }}
      />
      <SlashCommandMenu
        ref={menuRef}
        id={`${uid}-menu`}
        open={menuOpen}
        query={trigger?.query}
        anchor={anchor}
        commands={menuItems}
        heading={trigger?.char === "@" ? labels.mentions : labels.commands}
        onSelect={selectItem}
        onClose={() => {
          if (trigger) dismissedRef.current = { node: trigger.node, start: trigger.start }
          setTrigger(null)
        }}
        onActiveIdChange={setActiveDesc}
        labels={labels.menu}
      />
      <span role="status" aria-live="polite" className="sr-only">
        {announce}
      </span>
    </div>
  )
}

function IconButton({ label, className, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-muted-foreground outline-none transition-[background-color,color,transform] duration-150",
        "hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:active:scale-95 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px]",
        "rounded-full",
        className
      )}
      {...props}
    />
  )
}

function KeyHint({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex size-[18px] items-center justify-center rounded-[5px] bg-background font-sans text-[10px] font-semibold shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_var(--border)] dark:bg-input/40">
      {children}
    </kbd>
  )
}
