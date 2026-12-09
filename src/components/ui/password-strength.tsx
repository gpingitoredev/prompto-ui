import * as React from "react"
import { Check, Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"

export interface PasswordRequirement {
  label: string
  test: (value: string) => boolean
}

export const defaultPasswordRequirements: PasswordRequirement[] = [
  { label: "Almeno 8 caratteri", test: (v) => v.length >= 8 },
  { label: "Una lettera maiuscola", test: (v) => /[A-Z]/.test(v) },
  { label: "Una lettera minuscola", test: (v) => /[a-z]/.test(v) },
  { label: "Un numero", test: (v) => /\d/.test(v) },
  { label: "Un simbolo (es. ! ? # @)", test: (v) => /[^A-Za-z0-9\s]/.test(v) },
]

const levels = [
  { label: "Inserisci una password", color: "", text: "text-muted-foreground", glow: "" },
  { label: "Debole", color: "bg-destructive", text: "text-destructive", glow: "shadow-[0_0_10px_-2px_var(--destructive)]" },
  { label: "Discreta", color: "bg-warning", text: "text-[color-mix(in_oklab,var(--warning)_65%,var(--foreground))]", glow: "shadow-[0_0_10px_-2px_var(--warning)]" },
  { label: "Buona", color: "bg-brand", text: "text-brand", glow: "shadow-[0_0_10px_-2px_var(--brand)]" },
  { label: "Forte", color: "bg-success", text: "text-success", glow: "shadow-[0_0_10px_-2px_var(--success)]" },
] as const

/** Punteggio 0–4 in base ai requisiti soddisfatti e alla lunghezza. */
export function getPasswordStrength(value: string, requirements: PasswordRequirement[] = defaultPasswordRequirements) {
  if (!value) return 0
  const met = requirements.filter((r) => r.test(value)).length
  const ratio = met / requirements.length
  let score = ratio === 1 ? 3 : ratio >= 0.6 ? 2 : 1
  if (ratio === 1 && value.length >= 12) score = 4
  if (value.length < 6) score = 1
  return score as 0 | 1 | 2 | 3 | 4
}

export interface PasswordStrengthProps extends Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onChange?: React.ChangeEventHandler<HTMLInputElement>
  requirements?: PasswordRequirement[]
  /** Mostra l'elenco dei requisiti (default true). */
  showRequirements?: boolean
  /** Classi per il contenitore esterno. */
  containerClassName?: string
}

export function PasswordStrength({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onChange,
  requirements = defaultPasswordRequirements,
  showRequirements = true,
  containerClassName,
  className,
  id: idProp,
  disabled,
  ...props
}: PasswordStrengthProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const [visible, setVisible] = React.useState(false)
  const autoId = React.useId()
  const id = idProp ?? autoId
  const score = getPasswordStrength(value, requirements)
  const level = levels[score]

  return (
    <div data-slot="password-strength" className={cn("grid w-full gap-3", containerClassName)}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          disabled={disabled}
          autoComplete="new-password"
          spellCheck={false}
          aria-describedby={`${id}-strength ${showRequirements ? `${id}-reqs` : ""}`.trim()}
          onChange={(e) => {
            if (valueProp === undefined) setInternal(e.target.value)
            onValueChange?.(e.target.value)
            onChange?.(e)
          }}
          className={cn(
            "flex h-10 w-full min-w-0 rounded-[10px] border-0 bg-muted/55 py-1 pr-11 pl-3.5 text-base outline-none md:text-sm",
            "shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] transition-[background-color,box-shadow] duration-150 ease-out hover:bg-muted/80",
            "dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
            "placeholder:text-muted-foreground/80 selection:bg-brand/25 selection:text-foreground",
            "focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
            "aria-invalid:bg-destructive/[0.03] aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_20%,transparent)]",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
            !visible && value && "tracking-[0.12em]",
            className
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
          aria-label={visible ? "Nascondi password" : "Mostra password"}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground outline-none transition-[color,background-color,box-shadow,scale] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 aria-pressed:text-brand motion-safe:active:scale-[0.92] disabled:opacity-50"
        >
          <span className="relative size-4">
            <Eye aria-hidden className={cn("absolute inset-0 size-4 transition-[opacity,scale] duration-200 motion-reduce:transition-none", visible ? "scale-50 opacity-0" : "scale-100 opacity-100")} />
            <EyeOff aria-hidden className={cn("absolute inset-0 size-4 transition-[opacity,scale] duration-200 motion-reduce:transition-none", visible ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
          </span>
        </button>
      </div>

      <div className="grid gap-2">
        <div className="grid grid-cols-4 gap-1.5" aria-hidden>
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className="h-1.5 rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/50">
              <span
                className={cn(
                  "block h-full origin-left rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none",
                  score >= i ? cn("scale-x-100 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.25),transparent)]", level.color, level.glow) : "scale-x-0 bg-transparent"
                )}
                style={{ transitionDelay: score >= i ? `${(i - 1) * 50}ms` : "0ms" }}
              />
            </span>
          ))}
        </div>
        <p id={`${id}-strength`} className="flex items-center justify-between text-xs" aria-live="polite">
          <span className="text-muted-foreground">Sicurezza della password</span>
          <span key={score} className={cn("font-semibold transition-colors duration-200 motion-safe:animate-in", level.text, score === 0 && "font-medium")}>
            {level.label}
          </span>
        </p>
      </div>

      {showRequirements && (
        <ul id={`${id}-reqs`} className="grid gap-1.5 text-xs sm:grid-cols-2" aria-label="Requisiti della password">
          {requirements.map((r) => {
            const ok = r.test(value)
            return (
              <li key={r.label} className={cn("flex items-center gap-2 transition-colors duration-200", ok ? "text-foreground" : "text-muted-foreground")}>
                <span
                  aria-hidden
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow,color] duration-200 motion-reduce:transition-none",
                    ok ? "bg-success text-white shadow-[0_2px_6px_-2px_var(--success)] dark:text-background" : "bg-background shadow-[inset_0_0_0_1.5px_var(--input)] dark:bg-input/30"
                  )}
                >
                  <Check className={cn("size-2.5 transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.3,1.4,0.6,1)] motion-reduce:transition-none", ok ? "scale-100 opacity-100" : "scale-0 opacity-0")} strokeWidth={3.5} />
                </span>
                {r.label}
                <span className="sr-only">{ok ? ": soddisfatto" : ": non soddisfatto"}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
