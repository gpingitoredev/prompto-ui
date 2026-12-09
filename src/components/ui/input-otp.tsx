import * as React from "react"
import { MinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/** Solo cifre (default) */
export const REGEXP_ONLY_DIGITS = /^[0-9]$/
/** Cifre e lettere */
export const REGEXP_ONLY_DIGITS_AND_CHARS = /^[0-9a-zA-Z]$/

type OTPCtx = {
  value: string
  maxLength: number
  disabled: boolean
  numeric: boolean
  autoFocus: boolean
  invalid: boolean
  label: string
  name?: string
  register: (i: number, el: HTMLInputElement | null) => void
  insert: (i: number, text: string) => void
  remove: (i: number, dir: "back" | "forward") => void
  focus: (i: number) => void
}

const Ctx = React.createContext<OTPCtx | null>(null)
function useOTP() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("I componenti InputOTP vanno usati dentro <InputOTP>")
  return c
}

export interface InputOTPProps extends Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Numero di caselle */
  maxLength: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Chiamato quando tutte le caselle sono compilate */
  onComplete?: (value: string) => void
  /** Espressione regolare che ogni carattere deve soddisfare (default: solo cifre) */
  pattern?: RegExp
  disabled?: boolean
  autoFocus?: boolean
  /** Nome del campo per l'invio dei form nativi */
  name?: string
  /** Etichetta accessibile del gruppo, es. "Codice di verifica" */
  label?: string
  "aria-invalid"?: boolean
}

export function InputOTP({
  maxLength,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  pattern = REGEXP_ONLY_DIGITS,
  disabled = false,
  autoFocus = false,
  name,
  label = "Codice di verifica",
  "aria-invalid": ariaInvalid,
  className,
  children,
  ...props
}: InputOTPProps) {
  const [internal, setInternal] = React.useState(defaultValue.slice(0, maxLength))
  const current = (value ?? internal).slice(0, maxLength)
  const inputs = React.useRef<(HTMLInputElement | null)[]>([])

  const commit = (next: string) => {
    next = next.slice(0, maxLength)
    if (next === current) return
    if (value === undefined) setInternal(next)
    onChange?.(next)
    if (next.length === maxLength) onComplete?.(next)
  }

  const focus = (i: number) => {
    const el = inputs.current[Math.max(0, Math.min(i, maxLength - 1))]
    el?.focus()
    el?.select()
  }

  const insert = (i: number, text: string) => {
    const chars = Array.from(text).filter((c) => pattern.test(c))
    if (!chars.length) return
    // Non lascia buchi: si scrive al massimo nella prima casella libera
    const at = Math.min(i, current.length)
    const next = (current.slice(0, at) + chars.join("") + current.slice(at + chars.length)).slice(0, maxLength)
    commit(next)
    requestAnimationFrame(() => focus(Math.min(at + chars.length, maxLength - 1)))
  }

  const remove = (i: number, dir: "back" | "forward") => {
    if (i < current.length) {
      // Cancella il carattere della casella e fa scorrere i successivi
      commit(current.slice(0, i) + current.slice(i + 1))
    } else if (dir === "back" && i > 0) {
      commit(current.slice(0, i - 1) + current.slice(i))
      focus(i - 1)
    }
  }

  const numeric = pattern === REGEXP_ONLY_DIGITS

  return (
    <Ctx.Provider
      value={{
        value: current,
        maxLength,
        disabled,
        numeric,
        autoFocus,
        invalid: !!ariaInvalid,
        label,
        name,
        register: (i, el) => {
          inputs.current[i] = el
        },
        insert,
        remove,
        focus,
      }}
    >
      <div
        role="group"
        aria-label={label}
        data-slot="input-otp"
        data-disabled={disabled ? "" : undefined}
        className={cn("flex items-center gap-2 has-disabled:opacity-50", className)}
        {...props}
      >
        {children}
        {name && <input type="hidden" name={name} value={current} />}
      </div>
    </Ctx.Provider>
  )
}

export function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="input-otp-group" className={cn("flex items-center", className)} {...props} />
}

export interface InputOTPSlotProps extends Omit<React.ComponentProps<"div">, "children"> {
  index: number
}

export function InputOTPSlot({ index, className, ...props }: InputOTPSlotProps) {
  const o = useOTP()
  const char = o.value[index] ?? ""
  const [focused, setFocused] = React.useState(false)

  return (
    <div
      data-slot="input-otp-slot"
      data-active={focused ? "true" : undefined}
      data-filled={char ? "" : undefined}
      aria-invalid={o.invalid || undefined}
      className={cn(
        "relative flex size-9 items-center justify-center border-y border-r border-input text-sm shadow-xs transition-[color,box-shadow,border-color] first:rounded-l-md first:border-l last:rounded-r-md dark:bg-input/30",
        "data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-[3px] data-[active=true]:ring-ring/50",
        "aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    >
      <input
        ref={(el) => o.register(index, el)}
        value={char}
        disabled={o.disabled}
        autoFocus={o.autoFocus && index === 0}
        autoComplete={index === 0 ? "one-time-code" : "off"}
        inputMode={o.numeric ? "numeric" : "text"}
        aria-label={`${o.label}, carattere ${index + 1} di ${o.maxLength}`}
        aria-invalid={o.invalid || undefined}
        className="absolute inset-0 size-full cursor-text [text-transform:inherit] bg-transparent text-center text-sm font-medium caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed md:text-sm"
        onFocus={(e) => {
          // Porta sempre alla prima casella vuota per evitare buchi nel codice
          if (index > o.value.length) {
            o.focus(o.value.length)
            return
          }
          setFocused(true)
          e.currentTarget.select()
        }}
        onBlur={() => setFocused(false)}
        onMouseUp={(e) => e.preventDefault()}
        onChange={(e) => {
          const raw = e.currentTarget.value
          // Se la casella aveva già un carattere, prende quello appena digitato
          const text = char && raw.length > 1 && raw.startsWith(char) ? raw.slice(1) : char && raw.endsWith(char) && raw.length > 1 ? raw.slice(0, -1) : raw
          if (text) o.insert(index, text)
        }}
        onPaste={(e) => {
          e.preventDefault()
          o.insert(index, e.clipboardData.getData("text").replace(/\s+/g, ""))
        }}
        onKeyDown={(e) => {
          switch (e.key) {
            case "Backspace":
              e.preventDefault()
              o.remove(index, "back")
              break
            case "Delete":
              e.preventDefault()
              o.remove(index, "forward")
              break
            case "ArrowLeft":
              e.preventDefault()
              o.focus(index - 1)
              break
            case "ArrowRight":
              e.preventDefault()
              o.focus(Math.min(index + 1, o.value.length))
              break
            case "Home":
              e.preventDefault()
              o.focus(0)
              break
            case "End":
              e.preventDefault()
              o.focus(o.value.length)
              break
          }
        }}
      />
      {focused && !char && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <div className="h-4 w-px animate-pulse bg-foreground duration-1000" />
        </div>
      )}
    </div>
  )
}

export function InputOTPSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div role="separator" data-slot="input-otp-separator" className={cn("text-muted-foreground", className)} {...props}>
      <MinusIcon className="size-4" aria-hidden="true" />
    </div>
  )
}
