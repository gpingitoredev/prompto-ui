import { useRef, useState } from "react"
import { Code2, FileText, Image, Languages, ListChecks, Mail, Sparkles, Table2, Wand2 } from "lucide-react"
import {
  SlashCommandMenu,
  detectTrigger,
  getCaretCoordinates,
  type SlashCommand,
  type SlashCommandMenuHandle,
} from "@/components/ui/slash-command-menu"

const commands: SlashCommand[] = [
  { id: "riassumi", label: "Riassumi", description: "Sintesi in 5 punti", icon: <ListChecks />, group: "Scrittura", shortcut: ["⌘", "R"] },
  { id: "migliora", label: "Migliora testo", description: "Più chiaro e scorrevole", icon: <Wand2 />, group: "Scrittura" },
  { id: "traduci", label: "Traduci", description: "In inglese, francese, tedesco…", icon: <Languages />, group: "Scrittura", keywords: ["inglese", "lingua"] },
  { id: "email", label: "Scrivi email", description: "Bozza pronta da inviare", icon: <Mail />, group: "Scrittura" },
  { id: "codice", label: "Spiega codice", description: "Passo per passo", icon: <Code2 />, group: "Analisi", shortcut: ["⌘", "E"] },
  { id: "tabella", label: "Crea tabella", description: "Dai dati incollati", icon: <Table2 />, group: "Analisi" },
  { id: "documento", label: "Analizza documento", description: "PDF, DOCX o TXT", icon: <FileText />, group: "Analisi" },
  { id: "immagine", label: "Genera immagine", description: "Disponibile con Pro", icon: <Image />, group: "Creatività", disabled: true },
  { id: "idee", label: "Brainstorming", description: "10 idee fuori dagli schemi", icon: <Sparkles />, group: "Creatività" },
]

export default function SlashCommandMenuDemo() {
  const ref = useRef<HTMLTextAreaElement>(null)
  const menu = useRef<SlashCommandMenuHandle>(null)
  const [value, setValue] = useState("")
  const [match, setMatch] = useState<{ query: string; start: number } | null>(null)
  const [caret, setCaret] = useState<{ x: number; y: number; height: number } | null>(null)
  const [activeId, setActiveId] = useState<string>()
  const [last, setLast] = useState<string | null>(null)

  const sync = (el: HTMLTextAreaElement) => {
    const m = detectTrigger(el.value, el.selectionStart ?? 0, ["/"])
    setMatch(m)
    if (m) setCaret(getCaretCoordinates(el, m.start))
  }

  const choose = (c: SlashCommand) => {
    if (!match || !ref.current) return
    const before = value.slice(0, match.start)
    const after = value.slice(match.start + 1 + match.query.length)
    const next = `${before}/${c.id} ${after}`
    setValue(next)
    setMatch(null)
    setLast(c.label)
    requestAnimationFrame(() => {
      const pos = before.length + c.id.length + 2
      ref.current?.setSelectionRange(pos, pos)
      ref.current?.focus()
    })
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <textarea
        ref={ref}
        value={value}
        rows={4}
        role="combobox"
        aria-expanded={!!match}
        aria-controls={match ? "demo-slash" : undefined}
        aria-activedescendant={match ? activeId : undefined}
        aria-autocomplete="list"
        aria-label="Messaggio"
        placeholder="Scrivi / per vedere i comandi…"
        onChange={(e) => {
          setValue(e.target.value)
          sync(e.target)
        }}
        onKeyDown={(e) => menu.current?.handleKeyDown(e)}
        onClick={(e) => sync(e.currentTarget)}
        onBlur={() => setMatch(null)}
        className="w-full resize-none rounded-2xl border-0 bg-muted/55 px-4 py-3 text-[15px] leading-6 shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35 dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]"
      />
      <SlashCommandMenu
        ref={menu}
        id="demo-slash"
        open={!!match}
        query={match?.query}
        anchor={caret}
        commands={commands}
        onSelect={choose}
        onClose={() => setMatch(null)}
        onActiveIdChange={setActiveId}
        heading="Comandi rapidi"
      />
      <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs text-muted-foreground" aria-live="polite">
        {last ? (
          <>
            Comando inserito:
            <span className="inline-flex h-6 items-center gap-1 rounded-full bg-brand/10 px-2.5 font-semibold text-brand ring-1 ring-brand/20 ring-inset dark:bg-brand/15">
              /{commands.find((c) => c.label === last)?.id} · {last}
            </span>
          </>
        ) : (
          <>
            Prova
            {["/tr", "/em", "/tab"].map((t) => (
              <code key={t} className="rounded-[6px] bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground shadow-[0_0_0_1px_var(--border)] dark:bg-input/30">
                {t}
              </code>
            ))}
            per filtrare · frecce per muoverti · Invio o Tab per scegliere
          </>
        )}
      </div>
    </div>
  )
}
