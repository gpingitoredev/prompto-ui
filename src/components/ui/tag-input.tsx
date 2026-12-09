import * as React from "react"
import { HashIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

export interface TagInputProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (tags: string[]) => void
  /** Suggerimenti mostrati mentre si digita */
  suggestions?: string[]
  /** Numero massimo di tag */
  maxTags?: number
  /** Lunghezza massima di un singolo tag (default 32) */
  maxLength?: number
  /** Consente tag duplicati (default false, confronto senza maiuscole/accenti) */
  allowDuplicates?: boolean
  /** Validazione: restituisci un messaggio d'errore oppure true/undefined se valido */
  validate?: (tag: string) => string | boolean | undefined
  /** Trasforma il testo prima di aggiungerlo (default: trim) */
  transform?: (tag: string) => string
  /** Testo d'aiuto sotto il campo (false per nasconderlo) */
  hint?: React.ReactNode | false
  /** Mostra il contatore "n/max" (default true se maxTags è impostato) */
  showCount?: boolean
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  suggestions = [],
  maxTags,
  maxLength = 32,
  allowDuplicates = false,
  validate,
  transform = (t) => t.trim().replace(/\s+/g, " "),
  showCount,
  hint,
  placeholder = "Aggiungi un tag…",
  disabled = false,
  id,
  name,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
  ...aria
}: TagInputProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const tags = value ?? internal
  const [text, setText] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false) // backspace "armato" sull'ultimo tag
  const [active, setActive] = React.useState(-1)
  const [focused, setFocused] = React.useState(false)
  const [shaking, setShaking] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const baseId = React.useId()
  const listId = `${baseId}-suggestions`
  const errorId = `${baseId}-error`
  const inputId = id ?? `${baseId}-input`

  const full = maxTags !== undefined && tags.length >= maxTags
  const has = (t: string) => tags.some((x) => fold(x) === fold(t))

  const commit = (next: string[]) => {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  const fail = (msg: string) => {
    setError(msg)
    setShaking(true)
  }

  /** Aggiunge uno o più tag; restituisce i tag effettivamente aggiunti */
  const add = (raw: string[]) => {
    let next = [...tags]
    let lastError: string | null = null
    for (const r of raw) {
      const t = transform(r).slice(0, maxLength)
      if (!t) continue
      if (maxTags !== undefined && next.length >= maxTags) {
        lastError = `Puoi aggiungere al massimo ${maxTags} tag`
        break
      }
      if (!allowDuplicates && next.some((x) => fold(x) === fold(t))) {
        lastError = `“${t}” è già presente`
        continue
      }
      const v = validate?.(t)
      if (typeof v === "string" || v === false) {
        lastError = typeof v === "string" ? v : `“${t}” non è valido`
        continue
      }
      next = [...next, t]
    }
    if (next.length !== tags.length) commit(next)
    if (lastError) fail(lastError)
    else setError(null)
    return next.length - tags.length
  }

  const remove = (i: number) => {
    commit(tags.filter((_, j) => j !== i))
    setError(null)
    setPending(false)
    inputRef.current?.focus()
  }

  const q = fold(text.trim())
  const filtered = q
    ? suggestions.filter((s) => fold(s).includes(q) && (allowDuplicates || !has(s))).slice(0, 8)
    : []
  const open = focused && filtered.length > 0 && !full

  React.useEffect(() => setActive(-1), [text])

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Backspace") setPending(false)
    switch (e.key) {
      case "Enter":
      case ",":
      case "Tab": {
        if (e.key === "Tab" && (!text.trim() || e.shiftKey)) return
        const chosen = open && active >= 0 ? filtered[active] : text
        if (!chosen.trim()) {
          if (e.key !== "Tab") e.preventDefault()
          return
        }
        e.preventDefault()
        if (add([chosen]) > 0 || chosen === filtered[active]) setText("")
        break
      }
      case "ArrowDown":
        if (open) {
          e.preventDefault()
          setActive((a) => (a + 1) % filtered.length)
        }
        break
      case "ArrowUp":
        if (open) {
          e.preventDefault()
          setActive((a) => (a <= 0 ? filtered.length - 1 : a - 1))
        }
        break
      case "Escape":
        if (open) {
          e.preventDefault()
          setFocused(false)
        } else if (text) {
          e.preventDefault()
          setText("")
        }
        break
      case "Backspace":
        if (text || !tags.length) return
        e.preventDefault()
        // primo Backspace evidenzia, secondo rimuove
        if (pending) remove(tags.length - 1)
        else setPending(true)
        break
    }
  }

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const data = e.clipboardData.getData("text")
    if (!/[,\n;\t]/.test(data)) return
    e.preventDefault()
    add(data.split(/[,\n;\t]+/))
  }

  const countVisible = showCount ?? maxTags !== undefined
  const invalid = ariaInvalid || !!error

  return (
    <div data-slot="tag-input" className={cn("relative w-full", className)}>
      <div
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault()
            inputRef.current?.focus()
          }
        }}
        onAnimationEnd={() => setShaking(false)}
        className={cn(
          "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-md border border-input bg-transparent py-1 pr-2 pl-1 shadow-xs transition-[color,box-shadow] dark:bg-input/30",
          "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
          invalid && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20 dark:focus-within:ring-destructive/40",
          shaking && "motion-safe:animate-[tag-shake_280ms_ease-in-out]",
          disabled && "pointer-events-none cursor-not-allowed opacity-50"
        )}
      >
        <ul className="contents" aria-label="Tag inseriti">
          {tags.map((t, i) => {
            const armed = pending && i === tags.length - 1
            return (
              <li
                key={`${t}-${i}`}
                className={cn(
                  "inline-flex h-6 max-w-56 items-center gap-1 rounded-md border bg-secondary pr-0.5 pl-1.5 text-xs font-medium text-secondary-foreground transition-colors motion-safe:animate-in",
                  armed && "border-brand/50 bg-brand/12 text-foreground ring-2 ring-brand/20"
                )}
              >
                <HashIcon aria-hidden className="size-3 shrink-0 text-muted-foreground" />
                <span className="truncate">{t}</span>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Rimuovi ${t}`}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => remove(i)}
                  className="flex size-5 cursor-pointer items-center justify-center rounded-[5px] text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <XIcon className="size-3" />
                </button>
              </li>
            )
          })}
        </ul>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={[ariaDescribedby, error && errorId].filter(Boolean).join(" ") || undefined}
          autoComplete="off"
          enterKeyHint="enter"
          disabled={disabled}
          readOnly={full}
          maxLength={maxLength + 1}
          placeholder={full ? "Limite raggiunto" : tags.length ? "" : placeholder}
          value={text}
          onChange={(e) => {
            const v = e.target.value
            // la virgola digitata da mobile (senza keydown affidabile) conferma il tag
            if (v.endsWith(",")) {
              if (add([v.slice(0, -1)]) > 0) setText("")
              return
            }
            setText(v)
            setPending(false)
            if (error) setError(null)
          }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            setPending(false)
          }}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground read-only:cursor-default md:text-sm"
          {...aria}
        />
        {countVisible && maxTags !== undefined && (
          <span
            aria-live="polite"
            className={cn("ml-auto shrink-0 pl-1 font-mono text-[11px] text-muted-foreground tabular-nums", full && "text-brand")}
          >
            {tags.length}/{maxTags}
          </span>
        )}
      </div>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggerimenti"
          onPointerDown={(e) => e.preventDefault()}
          className="absolute top-full right-0 left-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.18)] motion-safe:animate-in dark:shadow-[0_12px_40px_-8px_rgb(0_0_0/0.6)]"
        >
          {filtered.map((s, i) => {
            const at = fold(s).indexOf(q)
            return (
              <li
                key={s}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                data-active={i === active || undefined}
                onPointerMove={() => setActive(i)}
                onClick={() => {
                  add([s])
                  setText("")
                }}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm data-[active]:bg-accent data-[active]:text-accent-foreground"
              >
                <HashIcon aria-hidden className="size-3.5 text-muted-foreground" />
                <span className="truncate">
                  {at >= 0 && fold(s).length === s.length ? (
                    <>
                      {s.slice(0, at)}
                      <mark className="rounded-[3px] bg-brand/15 px-px font-semibold text-foreground dark:bg-brand/30">
                        {s.slice(at, at + q.length)}
                      </mark>
                      {s.slice(at + q.length)}
                    </>
                  ) : (
                    s
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      )}

      {(error || hint !== false) && (
        <div className="mt-1.5 flex min-h-4 items-center text-xs">
          {error ? (
            <p id={errorId} role="alert" className="text-destructive">
              {error}
            </p>
          ) : (
            <p className="text-muted-foreground">
              {hint ?? (
                <>
                  Premi <span className="font-medium text-foreground/80">Invio</span> o{" "}
                  <span className="font-medium text-foreground/80">virgola</span> per aggiungere
                </>
              )}
            </p>
          )}
        </div>
      )}
      {name && tags.map((t, i) => <input key={i} type="hidden" name={name} value={t} />)}
      <style>{`@keyframes tag-shake{0%,100%{transform:none}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}`}</style>
    </div>
  )
}
