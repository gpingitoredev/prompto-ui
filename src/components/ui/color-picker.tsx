import * as React from "react"
import { Check, Copy, Pipette } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/* ═══════════════════════ Conversioni colore ═══════════════════════ */

export type Rgba = { r: number; g: number; b: number; a: number }
export type Hsva = { h: number; s: number; v: number; a: number }
export type Oklch = { l: number; c: number; h: number }

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d

export function hsvToRgb({ h, s, v, a }: Hsva): Rgba {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255, a }
}

export function rgbToHsv({ r, g, b, a }: Rgba, fallbackHue = 0): Hsva {
  const R = r / 255, G = g / 255, B = b / 255
  const max = Math.max(R, G, B)
  const d = max - Math.min(R, G, B)
  let h = fallbackHue
  if (d !== 0) {
    if (max === R) h = 60 * (((G - B) / d) % 6)
    else if (max === G) h = 60 * ((B - R) / d + 2)
    else h = 60 * ((R - G) / d + 4)
    if (h < 0) h += 360
  }
  return { h, s: max === 0 ? 0 : d / max, v: max, a }
}

const toHex2 = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, "0")

export function rgbToHex({ r, g, b, a }: Rgba, withAlpha = a < 1) {
  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}${withAlpha ? toHex2(a * 255) : ""}`
}

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

export function rgbToOklch({ r, g, b }: Rgba): Oklch {
  const R = toLinear(r / 255), G = toLinear(g / 255), B = toLinear(b / 255)
  const l_ = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m_ = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s_ = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const Bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_
  const c = Math.sqrt(A * A + Bb * Bb)
  let h = (Math.atan2(Bb, A) * 180) / Math.PI
  if (h < 0) h += 360
  return { l: L, c, h: c < 0.0002 ? 0 : h }
}

export function oklchToRgb({ l, c, h }: Oklch, a = 1): Rgba {
  const hr = (h * Math.PI) / 180
  const A = c * Math.cos(hr), B = c * Math.sin(hr)
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3
  const R = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_
  const G = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_
  const Bl = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_
  return { r: clamp(toGamma(R)) * 255, g: clamp(toGamma(G)) * 255, b: clamp(toGamma(Bl)) * 255, a }
}

/** Interpreta #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba() e oklch() */
export function parseColor(input: string): Rgba | null {
  const s = input.trim().toLowerCase()
  const hex = s.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/)
  if (hex) {
    let h = hex[1]
    if (h.length <= 4) h = h.split("").map((c) => c + c).join("")
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? round(parseInt(h.slice(6, 8), 16) / 255, 3) : 1,
    }
  }
  const nums = (str: string) => str.split(/[\s,/]+/).filter(Boolean)
  const alpha = (str?: string) => (str === undefined ? 1 : clamp(str.endsWith("%") ? parseFloat(str) / 100 : parseFloat(str)))
  const rgb = s.match(/^rgba?\((.+)\)$/)
  if (rgb) {
    const p = nums(rgb[1])
    if (p.length < 3) return null
    const ch = (x: string) => clamp(x.endsWith("%") ? (parseFloat(x) / 100) * 255 : parseFloat(x), 0, 255)
    const out = { r: ch(p[0]), g: ch(p[1]), b: ch(p[2]), a: alpha(p[3]) }
    return [out.r, out.g, out.b, out.a].some(Number.isNaN) ? null : out
  }
  const ok = s.match(/^oklch\((.+)\)$/)
  if (ok) {
    const p = nums(ok[1])
    if (p.length < 3) return null
    const l = p[0].endsWith("%") ? parseFloat(p[0]) / 100 : parseFloat(p[0])
    const c = p[1].endsWith("%") ? (parseFloat(p[1]) / 100) * 0.4 : parseFloat(p[1])
    const h = parseFloat(p[2]) || 0
    if ([l, c].some(Number.isNaN)) return null
    return oklchToRgb({ l: clamp(l), c: Math.max(0, c), h }, alpha(p[3]))
  }
  return null
}

export function formatColor(rgba: Rgba, format: ColorFormat) {
  if (format === "hex") return rgbToHex(rgba).toUpperCase()
  if (format === "rgb") {
    const base = `${Math.round(rgba.r)} ${Math.round(rgba.g)} ${Math.round(rgba.b)}`
    return rgba.a < 1 ? `rgb(${base} / ${round(rgba.a * 100)}%)` : `rgb(${base})`
  }
  const o = rgbToOklch(rgba)
  const base = `${round(o.l * 100, 1)}% ${round(o.c, 3)} ${round(o.h, 1)}`
  return rgba.a < 1 ? `oklch(${base} / ${round(rgba.a * 100)}%)` : `oklch(${base})`
}

/* ═══════════════════════ Testi ═══════════════════════ */

export type ColorFormat = "hex" | "rgb" | "oklch"

export interface ColorPickerLabels {
  /** Nome accessibile dell'area saturazione/luminosità */
  area: string
  areaValue: (saturation: number, brightness: number) => string
  hue: string
  alpha: string
  eyedropper: string
  copy: string
  copied: string
  swatches: string
  swatch: (color: string) => string
  format: string
  formats: Record<ColorFormat, string>
  channels: { r: string; g: string; b: string; a: string; l: string; c: string; h: string }
  invalid: string
  /** Annuncio quando il colore viene scelto */
  selected: (color: string) => string
  /** Testo del trigger quando il picker è in un popover */
  trigger: (color: string) => string
}

export const colorPickerLabelsIt: ColorPickerLabels = {
  area: "Saturazione e luminosità",
  areaValue: (s, v) => `Saturazione ${s}%, luminosità ${v}%`,
  hue: "Tonalità",
  alpha: "Opacità",
  eyedropper: "Preleva un colore dallo schermo",
  copy: "Copia il valore",
  copied: "Copiato",
  swatches: "Colori predefiniti",
  swatch: (c) => `Colore ${c}`,
  format: "Formato",
  formats: { hex: "HEX", rgb: "RGB", oklch: "OKLCH" },
  channels: { r: "Rosso", g: "Verde", b: "Blu", a: "Opacità", l: "Luminosità", c: "Croma", h: "Tonalità" },
  invalid: "Valore non valido",
  selected: (c) => `Colore selezionato ${c}`,
  trigger: (c) => `Scegli colore, attuale ${c}`,
}

export const colorPickerSwatches = [
  "#7B61FF", "#4F46E5", "#0EA5E9", "#14B8A6", "#22C55E", "#EAB308",
  "#F97316", "#EF4444", "#EC4899", "#A855F7", "#64748B", "#17161D",
]

/* ═══════════════════════ Pezzi interni ═══════════════════════ */

const CHECKER =
  "bg-[conic-gradient(rgb(0_0_0/0.09)_25%,transparent_0_50%,rgb(0_0_0/0.09)_0_75%,transparent_0)] bg-[length:10px_10px] bg-white dark:bg-[conic-gradient(rgb(255_255_255/0.12)_25%,transparent_0_50%,rgb(255_255_255/0.12)_0_75%,transparent_0)] dark:bg-neutral-800"

const thumbCls =
  "pointer-events-none absolute size-[18px] -translate-1/2 rounded-full shadow-[0_0_0_2.5px_#fff,0_0_0_3.5px_rgb(0_0_0/0.12),0_2px_8px_rgb(0_0_0/0.35)] transition-[width,height,box-shadow] duration-150 ease-out"

const focusThumb =
  "group-focus-visible/track:shadow-[0_0_0_2.5px_#fff,0_0_0_5.5px_var(--brand),0_0_0_9px_color-mix(in_oklch,var(--brand)_25%,transparent)] group-data-[dragging]/track:size-[22px] motion-reduce:group-data-[dragging]/track:size-[18px]"

function usePointerDrag(onMove: (x: number, y: number) => void, onEnd: () => void) {
  const [dragging, setDragging] = React.useState(false)
  const read = (el: HTMLElement, e: React.PointerEvent) => {
    const r = el.getBoundingClientRect()
    onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height))
  }
  return {
    dragging,
    handlers: {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        e.currentTarget.focus({ preventScroll: true })
        setDragging(true)
        read(e.currentTarget, e)
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (dragging) read(e.currentTarget, e)
      },
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
        if (!dragging) return
        e.currentTarget.releasePointerCapture(e.pointerId)
        setDragging(false)
        onEnd()
      },
      onPointerCancel: () => setDragging(false),
    },
  }
}

function SliderTrack({
  label,
  value,
  max,
  step,
  valueText,
  onChange,
  onCommit,
  background,
  checker,
  thumbColor,
}: {
  label: string
  value: number
  max: number
  step: number
  valueText: string
  onChange: (v: number) => void
  onCommit: () => void
  background: string
  checker?: boolean
  thumbColor: string
}) {
  const { dragging, handlers } = usePointerDrag((x) => onChange(x * max), onCommit)
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      aria-valuetext={valueText}
      data-dragging={dragging || undefined}
      onKeyDown={(e) => {
        const big = e.shiftKey ? step * 10 : step
        const map: Record<string, number> = { ArrowRight: big, ArrowUp: big, ArrowLeft: -big, ArrowDown: -big, PageUp: step * 10, PageDown: -step * 10 }
        let next: number | null = null
        if (e.key in map) next = value + map[e.key]
        else if (e.key === "Home") next = 0
        else if (e.key === "End") next = max
        if (next === null) return
        e.preventDefault()
        onChange(clamp(next, 0, max))
        onCommit()
      }}
      {...handlers}
      className={cn("group/track relative h-3 w-full cursor-pointer touch-none rounded-full outline-none", checker && CHECKER)}
    >
      <div className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08),inset_0_1px_2px_rgb(0_0_0/0.12)]" style={{ background }} />
      <div className="absolute inset-y-0 right-[9px] left-[9px]">
        <span className={cn(thumbCls, focusThumb, "top-1/2")} style={{ left: `${(value / max) * 100}%`, background: thumbColor }} />
      </div>
    </div>
  )
}

function ChannelInput({
  label,
  value,
  onCommit,
  suffix,
  className,
  invalidLabel,
}: {
  label: string
  value: string
  onCommit: (raw: string) => boolean
  suffix?: string
  className?: string
  invalidLabel: string
}) {
  const [draft, setDraft] = React.useState(value)
  const [focused, setFocused] = React.useState(false)
  const [invalid, setInvalid] = React.useState(false)
  React.useEffect(() => {
    if (!focused) setDraft(value)
  }, [value, focused])
  const commit = () => {
    const ok = onCommit(draft)
    setInvalid(!ok)
    if (!ok) setDraft(value)
  }
  return (
    <label className={cn("relative grid min-w-0 gap-1", className)}>
      <span className="sr-only">{label}</span>
      <input
        value={draft}
        spellCheck={false}
        aria-invalid={invalid || undefined}
        title={invalid ? invalidLabel : undefined}
        onFocus={(e) => {
          setFocused(true)
          e.currentTarget.select()
        }}
        onBlur={() => {
          setFocused(false)
          commit()
        }}
        onChange={(e) => {
          setDraft(e.target.value)
          setInvalid(false)
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            commit()
          } else if (e.key === "Escape") {
            setDraft(value)
          }
        }}
        className={cn(
          "h-8 w-full min-w-0 rounded-[8px] border-0 bg-muted/55 px-2 font-mono text-[12px] tabular-nums outline-none",
          suffix && "pr-5",
          "shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]",
          "focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_3px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_3px_color-mix(in_oklch,var(--brand)_25%,transparent)]",
          "aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_3px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)]"
        )}
      />
      {suffix && <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[11px] text-muted-foreground">{suffix}</span>}
    </label>
  )
}

/* ═══════════════════════ ColorPicker ═══════════════════════ */

export interface ColorPickerProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Colore in qualsiasi formato supportato (hex, rgb(), oklch()) */
  value?: string
  defaultValue?: string
  /** Riceve l'esadecimale (#RRGGBB o #RRGGBBAA) e i dettagli del colore */
  onValueChange?: (hex: string, color: { rgba: Rgba; hsva: Hsva; oklch: Oklch }) => void
  /** Chiamato al rilascio del trascinamento o alla conferma di un campo */
  onValueCommit?: (hex: string) => void
  /** Mostra il cursore dell'opacità */
  alpha?: boolean
  /** Colori rapidi; [] per nasconderli */
  swatches?: string[]
  /** Formati disponibili nei campi */
  formats?: ColorFormat[]
  defaultFormat?: ColorFormat
  /** Mostra il contagocce (solo nei browser che supportano EyeDropper) */
  eyeDropper?: boolean
  labels?: Partial<ColorPickerLabels>
}

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> }

export function ColorPicker({
  value,
  defaultValue = "#7B61FF",
  onValueChange,
  onValueCommit,
  alpha = true,
  swatches = colorPickerSwatches,
  formats = ["hex", "rgb", "oklch"],
  defaultFormat,
  eyeDropper = true,
  labels,
  className,
  ...props
}: ColorPickerProps) {
  const l = { ...colorPickerLabelsIt, ...labels }
  const [hsva, setHsva] = React.useState<Hsva>(() => rgbToHsv(parseColor(value ?? defaultValue) ?? { r: 123, g: 97, b: 255, a: 1 }))
  const [format, setFormat] = React.useState<ColorFormat>(defaultFormat ?? formats[0] ?? "hex")
  const [copied, setCopied] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const [hasEyeDropper, setHasEyeDropper] = React.useState(false)
  const lastEmitted = React.useRef<string | null>(null)
  const latest = React.useRef(hsva)
  latest.current = hsva

  React.useEffect(() => setHasEyeDropper(typeof window !== "undefined" && "EyeDropper" in window), [])

  // Sincronizza il valore controllato (senza perdere la tonalità sui grigi)
  React.useEffect(() => {
    if (value === undefined || value === lastEmitted.current) return
    const rgba = parseColor(value)
    if (rgba) setHsva((prev) => rgbToHsv(rgba, prev.h))
  }, [value])

  const rgba = hsvToRgb(hsva)
  const hex = rgbToHex(rgba).toUpperCase()
  const opaque = rgbToHex({ ...rgba, a: 1 }, false)

  const update = (patch: Partial<Hsva>) => {
    const next = { ...latest.current, ...patch }
    if (!alpha) next.a = 1
    latest.current = next
    setHsva(next)
    const nextRgba = hsvToRgb(next)
    const h = rgbToHex(nextRgba).toUpperCase()
    lastEmitted.current = h
    onValueChange?.(h, { rgba: nextRgba, hsva: next, oklch: rgbToOklch(nextRgba) })
  }
  const commit = () => {
    const h = rgbToHex(hsvToRgb(latest.current)).toUpperCase()
    onValueCommit?.(h)
    setAnnouncement(l.selected(h))
  }
  const setFromRgba = (c: Rgba) => {
    update(rgbToHsv({ ...c, a: alpha ? c.a : 1 }, latest.current.h))
    commit()
  }

  const area = usePointerDrag((x, y) => update({ s: x, v: 1 - y }), commit)

  const pickFromScreen = async () => {
    const Ctor = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper
    if (!Ctor) return
    try {
      const res = await new Ctor().open()
      const c = parseColor(res.sRGBHex)
      if (c) setFromRgba({ ...c, a: latest.current.a })
    } catch {
      /* annullato dall'utente */
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatColor(rgba, format))
      setCopied(true)
      setAnnouncement(l.copied)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      /* appunti non disponibili */
    }
  }

  const ok = rgbToOklch(rgba)
  const iconBtn =
    "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.94] focus-visible:ring-4 focus-visible:ring-brand/25 [&_svg]:size-4"

  return (
    <div data-slot="color-picker" className={cn("grid w-full max-w-[17rem] gap-3", className)} {...props}>
      {/* Area saturazione / luminosità */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={l.area}
        aria-roledescription="area 2D"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsva.s * 100)}
        aria-valuetext={l.areaValue(Math.round(hsva.s * 100), Math.round(hsva.v * 100))}
        data-dragging={area.dragging || undefined}
        onKeyDown={(e) => {
          const d = e.shiftKey ? 0.1 : 0.01
          const moves: Record<string, Partial<Hsva>> = {
            ArrowLeft: { s: clamp(hsva.s - d) },
            ArrowRight: { s: clamp(hsva.s + d) },
            ArrowUp: { v: clamp(hsva.v + d) },
            ArrowDown: { v: clamp(hsva.v - d) },
          }
          if (!(e.key in moves)) return
          e.preventDefault()
          update(moves[e.key])
          commit()
        }}
        {...area.handlers}
        className="group/track relative aspect-[4/3] w-full cursor-crosshair touch-none rounded-xl outline-none"
        style={{ backgroundColor: `hsl(${hsva.h} 100% 50%)` }}
      >
        <div className="absolute inset-0 rounded-xl bg-[linear-gradient(to_right,#fff,transparent)]" />
        <div className="absolute inset-0 rounded-xl bg-[linear-gradient(to_top,#000,transparent)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" />
        <span className={cn(thumbCls, focusThumb)} style={{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, background: opaque }} />
      </div>

      {/* Anteprima + cursori */}
      <div className="flex items-center gap-2.5">
        {eyeDropper && hasEyeDropper && (
          <button type="button" aria-label={l.eyedropper} title={l.eyedropper} className={iconBtn} onClick={() => void pickFromScreen()}>
            <Pipette />
          </button>
        )}
        <div className="grid flex-1 gap-2.5">
          <SliderTrack
            label={l.hue}
            value={hsva.h}
            max={360}
            step={1}
            valueText={`${Math.round(hsva.h)}°`}
            onChange={(h) => update({ h })}
            onCommit={commit}
            background="linear-gradient(to right,#f00,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00)"
            thumbColor={`hsl(${hsva.h} 100% 50%)`}
          />
          {alpha && (
            <SliderTrack
              label={l.alpha}
              value={hsva.a * 100}
              max={100}
              step={1}
              valueText={`${Math.round(hsva.a * 100)}%`}
              onChange={(a) => update({ a: round(a / 100, 3) })}
              onCommit={commit}
              checker
              background={`linear-gradient(to right,transparent,${opaque})`}
              thumbColor={hex}
            />
          )}
        </div>
        <div className={cn("relative size-9 shrink-0 overflow-hidden rounded-[10px]", CHECKER)} aria-hidden="true">
          <div className="absolute inset-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_0_rgb(255_255_255/0.25)]" style={{ background: hex }} />
        </div>
      </div>

      {/* Formato + campi */}
      <div className="grid gap-2">
        <div className="flex items-center gap-1">
          {formats.length > 1 && (
            <div role="radiogroup" aria-label={l.format} className="inline-flex rounded-[9px] bg-muted/60 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
              {formats.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={format === f}
                  onClick={() => setFormat(f)}
                  className={cn(
                    "h-6 cursor-pointer rounded-[7px] px-2 text-[11px] font-semibold tracking-wide outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25",
                    format === f ? "bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/60" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {l.formats[f]}
                </button>
              ))}
            </div>
          )}
          <button type="button" aria-label={l.copy} title={l.copy} className={cn(iconBtn, "ml-auto size-7")} onClick={() => void copy()}>
            {copied ? <Check className="text-success" /> : <Copy />}
          </button>
        </div>

        <div className="flex gap-1.5">
          {format === "hex" && (
            <ChannelInput
              label="HEX"
              className="flex-1"
              invalidLabel={l.invalid}
              value={rgbToHex({ ...rgba, a: 1 }, false).toUpperCase()}
              onCommit={(raw) => {
                const c = parseColor(raw)
                if (!c) return false
                setFromRgba({ ...c, a: raw.replace("#", "").length === 8 || raw.replace("#", "").length === 4 ? c.a : hsva.a })
                return true
              }}
            />
          )}
          {format === "rgb" &&
            (["r", "g", "b"] as const).map((k) => (
              <ChannelInput
                key={k}
                label={l.channels[k]}
                className="flex-1"
                invalidLabel={l.invalid}
                value={String(Math.round(rgba[k]))}
                onCommit={(raw) => {
                  const n = Number(raw)
                  if (raw.trim() === "" || !Number.isFinite(n)) return false
                  setFromRgba({ ...rgba, [k]: clamp(n, 0, 255) })
                  return true
                }}
              />
            ))}
          {format === "oklch" && (
            <>
              <ChannelInput
                label={l.channels.l}
                suffix="%"
                className="flex-[1.2]"
                invalidLabel={l.invalid}
                value={String(round(ok.l * 100, 1)).replace(".", ",")}
                onCommit={(raw) => {
                  const n = parseFloat(raw.replace(",", "."))
                  if (!Number.isFinite(n)) return false
                  setFromRgba(oklchToRgb({ ...ok, l: clamp(n / 100) }, hsva.a))
                  return true
                }}
              />
              <ChannelInput
                label={l.channels.c}
                className="flex-1"
                invalidLabel={l.invalid}
                value={String(round(ok.c, 3)).replace(".", ",")}
                onCommit={(raw) => {
                  const n = parseFloat(raw.replace(",", "."))
                  if (!Number.isFinite(n)) return false
                  setFromRgba(oklchToRgb({ ...ok, c: clamp(n, 0, 0.4) }, hsva.a))
                  return true
                }}
              />
              <ChannelInput
                label={l.channels.h}
                suffix="°"
                className="flex-1"
                invalidLabel={l.invalid}
                value={String(Math.round(ok.h))}
                onCommit={(raw) => {
                  const n = parseFloat(raw.replace(",", "."))
                  if (!Number.isFinite(n)) return false
                  setFromRgba(oklchToRgb({ ...ok, h: ((n % 360) + 360) % 360 }, hsva.a))
                  return true
                }}
              />
            </>
          )}
          {alpha && (
            <ChannelInput
              label={l.channels.a}
              suffix="%"
              className="w-[3.75rem] shrink-0"
              invalidLabel={l.invalid}
              value={String(Math.round(hsva.a * 100))}
              onCommit={(raw) => {
                const n = parseFloat(raw.replace(",", "."))
                if (!Number.isFinite(n)) return false
                update({ a: clamp(n / 100) })
                commit()
                return true
              }}
            />
          )}
        </div>
      </div>

      {/* Campioni */}
      {swatches.length > 0 && (
        <div role="radiogroup" aria-label={l.swatches} className="grid grid-cols-[repeat(auto-fill,minmax(1.5rem,1fr))] gap-1.5 border-t border-border/70 pt-3">
          {swatches.map((s) => {
            const c = parseColor(s)
            const on = !!c && rgbToHex({ ...c, a: 1 }, false).toUpperCase() === rgbToHex({ ...rgba, a: 1 }, false).toUpperCase()
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={l.swatch(s.toUpperCase())}
                title={s.toUpperCase()}
                onClick={() => c && setFromRgba({ ...c, a: c.a < 1 ? c.a : hsva.a })}
                className={cn(
                  "relative aspect-square cursor-pointer rounded-full outline-none transition-transform duration-150 ease-[cubic-bezier(0.3,1.4,0.6,1)] motion-safe:hover:scale-110 motion-safe:active:scale-95",
                  "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_0_rgb(255_255_255/0.25)] focus-visible:ring-4 focus-visible:ring-brand/25",
                  on && "ring-2 ring-foreground/80 ring-offset-2 ring-offset-background focus-visible:ring-4 focus-visible:ring-brand/40"
                )}
                style={{ background: s }}
              >
                {on && <Check aria-hidden="true" className="absolute inset-0 m-auto size-3 text-white drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]" strokeWidth={3} />}
              </button>
            )
          })}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  )
}

/* ═══════════════════════ ColorPickerPopover ═══════════════════════ */

export interface ColorPickerPopoverProps extends ColorPickerProps {
  /** Testo opzionale accanto al campione nel trigger */
  triggerLabel?: React.ReactNode
  /** Mostra il valore esadecimale nel trigger */
  showValue?: boolean
  side?: React.ComponentProps<typeof PopoverContent>["side"]
  align?: React.ComponentProps<typeof PopoverContent>["align"]
  triggerClassName?: string
  disabled?: boolean
}

/** Trigger a forma di campo con anteprima del colore che apre il ColorPicker in un popover */
export function ColorPickerPopover({
  value,
  defaultValue = "#7B61FF",
  onValueChange,
  triggerLabel,
  showValue = true,
  side = "bottom",
  align = "start",
  triggerClassName,
  disabled,
  labels,
  ...props
}: ColorPickerPopoverProps) {
  const l = { ...colorPickerLabelsIt, ...labels }
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value ?? internal
  const rgba = parseColor(current) ?? { r: 0, g: 0, b: 0, a: 1 }
  const hex = rgbToHex(rgba).toUpperCase()
  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        aria-label={l.trigger(hex)}
        className={cn(
          "inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-[10px] bg-muted/55 pr-3.5 pl-1.5 text-sm outline-none",
          "shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
          "focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          "aria-expanded:bg-background aria-expanded:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:aria-expanded:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          "disabled:pointer-events-none disabled:opacity-50",
          triggerClassName
        )}
      >
        <span className={cn("relative size-7 overflow-hidden rounded-[7px]", CHECKER)} aria-hidden="true">
          <span className="absolute inset-0 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_0_rgb(255_255_255/0.25)]" style={{ background: hex }} />
        </span>
        {triggerLabel && <span className="font-medium">{triggerLabel}</span>}
        {showValue && <span className="font-mono text-[12.5px] text-muted-foreground tabular-nums">{hex}</span>}
      </PopoverTrigger>
      <PopoverContent side={side} align={align} className="w-auto p-3">
        <ColorPicker
          value={current}
          onValueChange={(h, c) => {
            if (value === undefined) setInternal(h)
            onValueChange?.(h, c)
          }}
          labels={labels}
          {...props}
        />
      </PopoverContent>
    </Popover>
  )
}
