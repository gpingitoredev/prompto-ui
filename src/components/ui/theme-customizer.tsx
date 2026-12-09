import * as React from "react"
import { Check, Code2, Copy, Moon, RotateCcw, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Tipi e default ───────────────────────── */

export type ThemeMode = "light" | "dark"

export type ThemeConfig = {
  /** Tonalità OKLCH del colore brand, 0–360 (default 287, violet Prompto) */
  hue: number
  /** Saturazione (chroma OKLCH) del brand, 0.04–0.3 (default 0.22) */
  chroma: number
  /** Raggio base in rem (default 0.75) */
  radius: number
  /** Intensità della tinta dei neutri: 0 = grigi puri, 1 = Prompto, 2.5 = molto tinti (default 1) */
  tint: number
  /** Modalità dell'anteprima */
  mode: ThemeMode
}

export const defaultThemeConfig: ThemeConfig = { hue: 287, chroma: 0.22, radius: 0.75, tint: 1, mode: "light" }

export type ThemePresetKey = "violet" | "indigo" | "blue" | "teal" | "green" | "amber" | "coral" | "rose"

export const THEME_PRESETS: { key: ThemePresetKey; hue: number; chroma: number }[] = [
  { key: "violet", hue: 287, chroma: 0.22 },
  { key: "indigo", hue: 268, chroma: 0.2 },
  { key: "blue", hue: 250, chroma: 0.19 },
  { key: "teal", hue: 190, chroma: 0.12 },
  { key: "green", hue: 150, chroma: 0.16 },
  { key: "amber", hue: 65, chroma: 0.17 },
  { key: "coral", hue: 32, chroma: 0.19 },
  { key: "rose", hue: 355, chroma: 0.21 },
]

const RADII = [0, 0.375, 0.5, 0.75, 1]
const TINTS = [0, 1, 2.5]

export interface ThemeCustomizerLabels {
  title: string
  description: string
  brand: string
  hue: string
  chroma: string
  radius: string
  neutrals: string
  tintOptions: [string, string, string]
  mode: string
  light: string
  dark: string
  copy: string
  copied: string
  copiedShort: string
  reset: string
  showCode: string
  hideCode: string
  preview: string
  presets: Record<ThemePresetKey, string>
  hueValue: (hue: number) => string
  radiusValue: (rem: number) => string
}

export const themeCustomizerLabelsIt: ThemeCustomizerLabels = {
  title: "Personalizza il tema",
  description: "Le modifiche si vedono subito nell'anteprima.",
  brand: "Colore brand",
  hue: "Tonalità",
  chroma: "Intensità",
  radius: "Raggio",
  neutrals: "Tinta dei neutri",
  tintOptions: ["Grigio", "Leggera", "Marcata"],
  mode: "Modalità",
  light: "Chiaro",
  dark: "Scuro",
  copy: "Copia CSS",
  copied: "CSS copiato negli appunti",
  copiedShort: "Copiato",
  reset: "Ripristina",
  showCode: "Mostra CSS",
  hideCode: "Nascondi CSS",
  preview: "Anteprima del tema",
  presets: { violet: "Viola", indigo: "Indaco", blue: "Blu", teal: "Ottanio", green: "Verde", amber: "Ambra", coral: "Corallo", rose: "Rosa" },
  hueValue: (hue) => `${Math.round(hue)}°`,
  radiusValue: (rem) => String(rem).replace(/^0\./, "."),
}

/* ───────────────────────── Generazione token ───────────────────────── */

const f = (n: number, d = 3) => Number(n.toFixed(d)).toString()
const ok = (l: number, c: number, h: number) => `oklch(${f(l)} ${f(c, 4)} ${f(h, 1)})`

/** Restituisce le variabili CSS del tema per la modalità richiesta. */
export function themeToCssVariables(config: Partial<ThemeConfig> = {}, mode: ThemeMode = config.mode ?? "light"): Record<string, string> {
  const { hue: H, chroma: C, radius, tint: N } = { ...defaultThemeConfig, ...config }
  const n = (c: number) => c * N
  const NH = (H - 2 + 360) % 360
  if (mode === "dark") {
    const brand = ok(0.66, C * 0.91, H)
    return {
      "--radius": `${radius}rem`,
      "--background": ok(0.13, n(0.008), NH),
      "--foreground": ok(0.975, n(0.003), NH),
      "--card": ok(0.17, n(0.01), NH),
      "--card-foreground": ok(0.975, n(0.003), NH),
      "--popover": ok(0.18, n(0.011), NH),
      "--popover-foreground": ok(0.975, n(0.003), NH),
      "--primary": ok(0.975, n(0.003), NH),
      "--primary-foreground": ok(0.17, n(0.014), NH),
      "--secondary": ok(0.24, n(0.012), NH),
      "--secondary-foreground": ok(0.975, n(0.003), NH),
      "--muted": ok(0.24, n(0.012), NH),
      "--muted-foreground": ok(0.7, n(0.015), NH),
      "--accent": ok(0.25, n(0.02), NH),
      "--accent-foreground": ok(0.975, n(0.003), NH),
      "--border": "oklch(1 0 0 / 9%)",
      "--input": "oklch(1 0 0 / 14%)",
      "--ring": brand,
      "--brand": brand,
      "--brand-foreground": "oklch(0.99 0 0)",
      "--chart-1": brand,
      "--chart-2": ok(0.78, C * 0.55, H),
      "--chart-3": ok(0.52, C * 0.82, H),
      "--chart-4": ok(0.88, C * 0.27, H),
      "--chart-5": ok(0.4, C * 0.45, H),
    }
  }
  const brand = ok(0.6, C, H)
  return {
    "--radius": `${radius}rem`,
    "--background": ok(0.995, n(0.002), NH),
    "--foreground": ok(0.16, n(0.012), NH),
    "--card": "oklch(1 0 0)",
    "--card-foreground": ok(0.16, n(0.012), NH),
    "--popover": "oklch(1 0 0)",
    "--popover-foreground": ok(0.16, n(0.012), NH),
    "--primary": ok(0.17, n(0.014), NH),
    "--primary-foreground": ok(0.985, n(0.002), NH),
    "--secondary": ok(0.967, n(0.005), NH),
    "--secondary-foreground": ok(0.2, n(0.014), NH),
    "--muted": ok(0.967, n(0.005), NH),
    "--muted-foreground": ok(0.52, n(0.016), NH),
    "--accent": ok(0.955, n(0.012), NH),
    "--accent-foreground": ok(0.2, n(0.014), NH),
    "--border": ok(0.915, n(0.006), NH),
    "--input": ok(0.905, n(0.008), NH),
    "--ring": brand,
    "--brand": brand,
    "--brand-foreground": "oklch(0.99 0 0)",
    "--chart-1": brand,
    "--chart-2": ok(0.72, C * 0.64, H),
    "--chart-3": ok(0.45, C * 0.73, H),
    "--chart-4": ok(0.82, C * 0.36, H),
    "--chart-5": ok(0.3, C * 0.36, H),
  }
}

/** Foglio CSS completo (:root e .dark) pronto da incollare in index.css. */
export function themeToCss(config: Partial<ThemeConfig> = {}) {
  const block = (sel: string, vars: Record<string, string>) =>
    `${sel} {\n${Object.entries(vars)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join("\n")}\n}`
  const dark = { ...themeToCssVariables(config, "dark") }
  delete dark["--radius"]
  return `${block(":root", themeToCssVariables(config, "light"))}\n\n${block(".dark", dark)}\n`
}

/* ───────────────────────── Ambito del tema ───────────────────────── */

export interface ThemeScopeProps extends React.ComponentProps<"div"> {
  config: Partial<ThemeConfig>
}

/**
 * Applica il tema solo ai figli: imposta le variabili CSS inline e, in modalità scura, la classe `dark`
 * (così anche le varianti `dark:` di Tailwind si attivano solo qui dentro).
 */
export function ThemeScope({ config, className, style, ...props }: ThemeScopeProps) {
  const mode = config.mode ?? "light"
  const vars = React.useMemo(() => themeToCssVariables(config, mode), [config, mode])
  return (
    <div
      data-slot="theme-scope"
      data-mode={mode}
      className={cn(mode === "dark" ? "dark" : "light", "bg-background text-foreground [color-scheme:light] data-[mode=dark]:[color-scheme:dark]", className)}
      style={{ ...(vars as React.CSSProperties), ...style }}
      {...props}
    />
  )
}

/* ───────────────────────── Customizer ───────────────────────── */

export interface ThemeCustomizerProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  value?: ThemeConfig
  defaultValue?: Partial<ThemeConfig>
  onValueChange?: (config: ThemeConfig) => void
  /** Contenuto dell'anteprima. Default: una scheda dimostrativa con pulsanti, campo, badge, grafico */
  children?: React.ReactNode
  /** Classe dell'area di anteprima */
  previewClassName?: string
  labels?: Partial<ThemeCustomizerLabels>
}

export function ThemeCustomizer({
  value: valueProp,
  defaultValue,
  onValueChange,
  children,
  previewClassName,
  labels: labelsProp,
  className,
  ...props
}: ThemeCustomizerProps) {
  const labels = { ...themeCustomizerLabelsIt, ...labelsProp }
  const [internal, setInternal] = React.useState<ThemeConfig>({ ...defaultThemeConfig, ...defaultValue })
  const config = valueProp ?? internal
  const [showCode, setShowCode] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const id = React.useId()
  const css = React.useMemo(() => themeToCss(config), [config])

  const update = (patch: Partial<ThemeConfig>) => {
    const next = { ...config, ...patch }
    if (valueProp === undefined) setInternal(next)
    onValueChange?.(next)
  }

  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css)
      setCopied(true)
    } catch {
      setShowCode(true)
    }
  }

  const activePreset = THEME_PRESETS.find((p) => Math.abs(p.hue - config.hue) < 1 && Math.abs(p.chroma - config.chroma) < 0.005)?.key

  return (
    <div data-slot="theme-customizer" className={cn("grid gap-4 md:grid-cols-[20rem_minmax(0,1fr)]", className)} {...props}>
      {/* Pannello */}
      <section
        aria-labelledby={`${id}-title`}
        className={cn(
          "grid content-start gap-5 rounded-2xl bg-card p-5 text-card-foreground",
          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
        )}
      >
        <header className="flex items-start justify-between gap-3">
          <div className="grid gap-0.5">
            <h3 id={`${id}-title`} className="font-display text-[15px] font-semibold tracking-[-0.02em]">
              {labels.title}
            </h3>
            <p className="text-[13px] text-muted-foreground">{labels.description}</p>
          </div>
          <button
            type="button"
            onClick={() => update({ ...defaultThemeConfig, mode: config.mode })}
            aria-label={labels.reset}
            title={labels.reset}
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-[9px] text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:-rotate-90"
          >
            <RotateCcw className="size-4" />
          </button>
        </header>

        {/* Brand */}
        <fieldset className="grid gap-3">
          <legend className="mb-2.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{labels.brand}</legend>
          <div role="radiogroup" aria-label={labels.brand} className="grid grid-cols-8 gap-1.5">
            {THEME_PRESETS.map((p) => {
              const selected = activePreset === p.key
              return (
                <button
                  key={p.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={labels.presets[p.key]}
                  title={labels.presets[p.key]}
                  onClick={() => update({ hue: p.hue, chroma: p.chroma })}
                  style={{ background: ok(0.62, p.chroma, p.hue) }}
                  className={cn(
                    "relative grid aspect-square cursor-pointer place-items-center rounded-full outline-none",
                    "shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.15)]",
                    "transition-transform duration-150 ease-[cubic-bezier(0.3,1.4,0.6,1)] hover:scale-110 motion-safe:active:scale-95 motion-reduce:transition-none",
                    "focus-visible:ring-4 focus-visible:ring-brand/30",
                    selected && "ring-2 ring-foreground/80 ring-offset-2 ring-offset-card"
                  )}
                >
                  {selected && <Check aria-hidden="true" className="size-3.5 text-white drop-shadow" />}
                </button>
              )
            })}
          </div>
          <RangeField
            label={labels.hue}
            value={config.hue}
            min={0}
            max={360}
            step={1}
            display={labels.hueValue(config.hue)}
            onChange={(hue) => update({ hue })}
            track={`linear-gradient(90deg,${Array.from({ length: 13 }, (_, i) => ok(0.66, Math.min(config.chroma, 0.2), i * 30)).join(",")})`}
            thumb={ok(0.6, config.chroma, config.hue)}
          />
          <RangeField
            label={labels.chroma}
            value={config.chroma}
            min={0.04}
            max={0.3}
            step={0.01}
            display={`${Math.round(((config.chroma - 0.04) / 0.26) * 100)}%`}
            onChange={(chroma) => update({ chroma })}
            track={`linear-gradient(90deg,${ok(0.6, 0.02, config.hue)},${ok(0.6, 0.3, config.hue)})`}
            thumb={ok(0.6, config.chroma, config.hue)}
          />
        </fieldset>

        {/* Raggio */}
        <Segmented
          legend={labels.radius}
          options={RADII.map((r) => ({
            value: String(r),
            label: labels.radiusValue(r),
            icon: (
              <span
                aria-hidden="true"
                className="block size-3.5 border-t-2 border-l-2 border-current"
                style={{ borderTopLeftRadius: `${Math.min(r * 12, 12)}px` }}
              />
            ),
          }))}
          value={String(config.radius)}
          onChange={(v) => update({ radius: Number(v) })}
          compact
        />

        {/* Neutri */}
        <Segmented
          legend={labels.neutrals}
          options={TINTS.map((t, i) => ({
            value: String(t),
            label: labels.tintOptions[i],
            icon: <span aria-hidden="true" className="size-3 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]" style={{ background: ok(0.85, 0.016 * t, config.hue) }} />,
          }))}
          value={String(config.tint)}
          onChange={(v) => update({ tint: Number(v) })}
        />

        {/* Modalità */}
        <Segmented
          legend={labels.mode}
          options={[
            { value: "light", label: labels.light, icon: <Sun aria-hidden="true" className="size-3.5" /> },
            { value: "dark", label: labels.dark, icon: <Moon aria-hidden="true" className="size-3.5" /> },
          ]}
          value={config.mode}
          onChange={(v) => update({ mode: v as ThemeMode })}
        />

        <div className="grid gap-2 border-t border-border/70 pt-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={copy}
              className={cn(
                "inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-primary px-3.5 text-sm font-semibold text-primary-foreground outline-none",
                "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)]",
                "transition-[background-color,transform] duration-150 hover:bg-primary/92 motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25"
              )}
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? labels.copiedShort : labels.copy}
            </button>
            <button
              type="button"
              aria-expanded={showCode}
              aria-controls={`${id}-code`}
              aria-label={showCode ? labels.hideCode : labels.showCode}
              title={showCode ? labels.hideCode : labels.showCode}
              onClick={() => setShowCode((s) => !s)}
              className={cn(
                "grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] bg-card text-foreground outline-none aria-expanded:bg-brand/10 aria-expanded:text-brand",
                "shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-[background-color,color,transform] duration-150 hover:bg-accent/70 motion-safe:active:scale-[0.96]",
                "focus-visible:ring-4 focus-visible:ring-brand/25 dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input)]"
              )}
            >
              <Code2 className="size-4" />
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? labels.copied : ""}
          </span>
          {showCode && (
            <pre
              id={`${id}-code`}
              tabIndex={0}
              className="max-h-56 overflow-auto rounded-xl bg-muted/50 p-3 font-mono text-[11px] leading-relaxed text-foreground/85 shadow-[inset_0_0_0_1px_var(--border)] outline-none focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:animate-in dark:bg-input/20"
            >
              {css}
            </pre>
          )}
        </div>
      </section>

      {/* Anteprima */}
      <ThemeScope
        config={config}
        role="region"
        aria-label={labels.preview}
        className={cn(
          "relative grid min-h-[22rem] place-items-center overflow-hidden rounded-2xl p-6 transition-colors duration-300 motion-reduce:transition-none",
          "shadow-[0_0_0_1px_var(--border)]",
          previewClassName
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]"
        />
        <div className="relative w-full">{children ?? <DefaultPreview />}</div>
      </ThemeScope>
    </div>
  )
}

/* ───────────────────────── Controlli interni ───────────────────────── */

function RangeField({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  track,
  thumb,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (v: number) => void
  track: string
  thumb: string
}) {
  const id = React.useId()
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between text-[13px]">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ background: track, "--thumb": thumb } as React.CSSProperties}
        className={cn(
          "h-3 w-full cursor-pointer appearance-none rounded-full outline-none shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08),inset_0_1px_2px_rgb(0_0_0/0.1)]",
          "[&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[var(--thumb)]",
          "[&::-webkit-slider-thumb]:shadow-[0_1px_3px_rgb(0_0_0/0.3),0_0_0_0.5px_rgb(0_0_0/0.1)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 motion-safe:active:[&::-webkit-slider-thumb]:scale-110",
          "[&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[var(--thumb)] [&::-moz-range-thumb]:shadow-[0_1px_3px_rgb(0_0_0/0.3)]",
          "focus-visible:ring-4 focus-visible:ring-brand/25"
        )}
      />
    </div>
  )
}

function Segmented({
  legend,
  options,
  value,
  onChange,
  compact,
}: {
  legend: string
  options: { value: string; label: string; icon?: React.ReactNode }[]
  value: string
  onChange: (v: string) => void
  compact?: boolean
}) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const index = Math.max(0, options.findIndex((o) => o.value === value))
  const onKeyDown = (e: React.KeyboardEvent) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (index + dir + options.length) % options.length
    onChange(options[next].value)
    refs.current[next]?.focus()
  }
  return (
    <fieldset className="grid min-w-0 gap-2">
      <legend className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{legend}</legend>
      <div
        role="radiogroup"
        aria-label={legend}
        onKeyDown={onKeyDown}
        className="grid min-w-0 auto-cols-fr grid-flow-col gap-1 rounded-[11px] bg-muted/60 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]"
      >
        {options.map((o, i) => {
          const selected = i === index
          return (
            <button
              key={o.value}
              ref={(n) => {
                refs.current[i] = n
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(o.value)}
              className={cn(
                "inline-flex min-w-0 cursor-pointer items-center justify-center rounded-[8px] text-xs font-semibold text-muted-foreground outline-none",
                "transition-[background-color,color,box-shadow] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
                "aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:aria-checked:bg-input/60",
                compact ? "h-auto flex-col gap-0.5 px-1 py-1" : "h-7 gap-1 px-1.5"
              )}
            >
              {o.icon}
              <span className={cn("truncate", compact && "font-mono text-[10.5px]")}>{o.label}</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/* ───────────────────────── Anteprima predefinita ───────────────────────── */

function DefaultPreview() {
  const [on, setOn] = React.useState(true)
  const bars = [38, 62, 48, 80, 56, 92, 70]
  return (
    <div className="mx-auto grid w-full max-w-md gap-3 font-sans">
      <div
        className="grid gap-4 bg-card p-5 text-card-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
        style={{ borderRadius: "calc(var(--radius) + 6px)" }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="grid gap-0.5">
            <p className="font-display text-base font-semibold tracking-[-0.02em]">Piano Studio</p>
            <p className="text-[13px] text-muted-foreground">Per team creativi fino a 10 persone</p>
          </div>
          <span className="inline-flex h-6 items-center rounded-full bg-brand/10 px-2.5 text-xs font-semibold text-brand ring-1 ring-brand/20 ring-inset">Consigliato</span>
        </div>
        <p className="font-display text-3xl font-bold tracking-[-0.03em]">
          29 €<span className="text-sm font-medium text-muted-foreground"> / mese</span>
        </p>
        <div className="flex h-16 items-end gap-1.5" aria-hidden="true">
          {bars.map((h, i) => (
            <span
              key={i}
              className="flex-1 transition-[height] duration-300"
              style={{ height: `${h}%`, background: `var(--chart-${(i % 5) + 1})`, borderRadius: "calc(var(--radius) * 0.4)" }}
            />
          ))}
        </div>
        <label className="grid gap-1.5 text-[13px] font-medium">
          Email di lavoro
          <input
            readOnly
            value="giulia@studiolumen.it"
            className="h-9 bg-muted/55 px-3 text-sm font-normal outline-none shadow-[inset_0_0_0_1px_var(--border)] focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25"
            style={{ borderRadius: "calc(var(--radius) - 2px)" }}
          />
        </label>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => setOn((v) => !v)}
          className="flex cursor-pointer items-center justify-between gap-3 text-left text-[13px] outline-none focus-visible:ring-4 focus-visible:ring-brand/25"
          style={{ borderRadius: "calc(var(--radius) - 2px)" }}
        >
          <span>Fatturazione annuale (−20%)</span>
          <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5 transition-colors duration-200", on ? "bg-brand" : "bg-muted shadow-[inset_0_0_0_1px_var(--border)]")}>
            <span className={cn("size-4 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-transform duration-200", on && "translate-x-4")} />
          </span>
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center bg-brand outline-none focus-visible:ring-4 focus-visible:ring-brand/30 motion-safe:active:scale-[0.97] transition-transform text-sm font-semibold text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_8px_24px_-8px_var(--brand)]"
            style={{ borderRadius: "calc(var(--radius) - 2px)" }}
          >
            Attiva la prova
          </button>
          <button
            type="button"
            className="inline-flex h-9 cursor-pointer items-center justify-center outline-none focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] transition-transform bg-card px-3.5 text-sm font-semibold shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/20"
            style={{ borderRadius: "calc(var(--radius) - 2px)" }}
          >
            Confronta
          </button>
        </div>
      </div>
    </div>
  )
}
