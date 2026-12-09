import * as React from "react"
import { Eraser, PenLine, Redo2, Type, Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Tipi ───────────────────────── */

type Point = { x: number; y: number; w: number }
export type SignatureStroke = { color: string; points: Point[] }

export interface SignaturePadLabels {
  /** Testo sulla linea di firma quando l'area è vuota */
  placeholder: string
  /** Nome accessibile dell'area di disegno */
  pad: string
  /** Istruzioni lette dagli screen reader */
  instructions: string
  undo: string
  redo: string
  clear: string
  draw: string
  type: string
  typePlaceholder: string
  /** Nome accessibile del gruppo dei colori */
  colors: string
  color: (name: string) => string
  cleared: string
  undone: string
  redone: string
  /** Annuncio alla fine di un tratto */
  strokes: (count: number) => string
}

export const signaturePadLabelsIt: SignaturePadLabels = {
  placeholder: "Firma qui",
  pad: "Area della firma",
  instructions: "Disegna la firma con il mouse, il dito o la penna. Ctrl+Z annulla, Ctrl+Maiusc+Z ripete. In alternativa scegli Digita per scrivere il nome.",
  undo: "Annulla tratto",
  redo: "Ripeti tratto",
  clear: "Cancella",
  draw: "Disegna",
  type: "Digita",
  typePlaceholder: "Scrivi nome e cognome",
  colors: "Colore dell'inchiostro",
  color: (name) => `Inchiostro ${name}`,
  cleared: "Firma cancellata",
  undone: "Ultimo tratto annullato",
  redone: "Tratto ripristinato",
  strokes: (n) => (n === 1 ? "Firma: 1 tratto" : `Firma: ${n} tratti`),
}

export interface SignaturePenColor {
  name: string
  value: string
}

export const signaturePenColors: SignaturePenColor[] = [
  { name: "nero", value: "#17161d" },
  { name: "blu", value: "#1d3fae" },
  { name: "viola", value: "#6a4ff0" },
]

/** Metodi esposti tramite ref */
export interface SignaturePadHandle {
  clear: () => void
  undo: () => void
  redo: () => void
  isEmpty: () => boolean
  /** PNG (o altro formato) come data URL, ritagliato sulla firma; background opzionale */
  toDataURL: (options?: { type?: string; quality?: number; background?: string; trim?: boolean }) => string
  /** SVG vettoriale come data URL */
  toSVG: (options?: { background?: string }) => string
  getStrokes: () => SignatureStroke[]
  setStrokes: (strokes: SignatureStroke[]) => void
}

export interface SignaturePadProps extends Omit<React.ComponentProps<"div">, "ref" | "onChange"> {
  ref?: React.Ref<SignaturePadHandle>
  /** Colore dell'inchiostro (controllato) */
  penColor?: string
  defaultPenColor?: string
  onPenColorChange?: (color: string) => void
  /** Colori proposti; [] per nascondere il selettore */
  penColors?: SignaturePenColor[]
  /** Spessore minimo e massimo del tratto in px (varia con la velocità o la pressione della penna) */
  minWidth?: number
  maxWidth?: number
  /** Chiamato dopo ogni modifica */
  onChange?: (state: { isEmpty: boolean; strokes: SignatureStroke[]; typed: string }) => void
  /** Consente la firma digitata come alternativa accessibile */
  allowTyped?: boolean
  /** Font per la firma digitata */
  typedFont?: string
  disabled?: boolean
  labels?: Partial<SignaturePadLabels>
}

const DEFAULT_FONT = "'Segoe Script', 'Snell Roundhand', 'Brush Script MT', 'Apple Chancery', cursive"

/* ───────────────────────── Disegno ───────────────────────── */

function drawStroke(ctx: CanvasRenderingContext2D, stroke: SignatureStroke) {
  const pts = stroke.points
  ctx.strokeStyle = stroke.color
  ctx.fillStyle = stroke.color
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  if (pts.length === 1) {
    ctx.beginPath()
    ctx.arc(pts[0].x, pts[0].y, pts[0].w / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  for (let i = 1; i < pts.length; i++) drawSegment(ctx, pts, i)
}

/** Segmento i: curva quadratica dal punto medio precedente al punto medio corrente */
function drawSegment(ctx: CanvasRenderingContext2D, pts: Point[], i: number) {
  const p0 = pts[i - 2] ?? pts[i - 1]
  const p1 = pts[i - 1]
  const p2 = pts[i]
  const m0 = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 }
  const m1 = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
  ctx.beginPath()
  ctx.lineWidth = (p1.w + p2.w) / 2
  ctx.moveTo(i === 1 ? p1.x : m0.x, i === 1 ? p1.y : m0.y)
  ctx.quadraticCurveTo(p1.x, p1.y, m1.x, m1.y)
  ctx.stroke()
}

function strokesBounds(strokes: SignatureStroke[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const s of strokes)
    for (const p of s.points) {
      minX = Math.min(minX, p.x - p.w)
      minY = Math.min(minY, p.y - p.w)
      maxX = Math.max(maxX, p.x + p.w)
      maxY = Math.max(maxY, p.y + p.w)
    }
  return { minX, minY, maxX, maxY }
}

function strokesToSvgPaths(strokes: SignatureStroke[], dx = 0, dy = 0) {
  const r = (n: number) => Math.round(n * 100) / 100
  const out: string[] = []
  for (const s of strokes) {
    const pts = s.points.map((p) => ({ ...p, x: p.x - dx, y: p.y - dy }))
    if (pts.length === 1) {
      out.push(`<circle cx="${r(pts[0].x)}" cy="${r(pts[0].y)}" r="${r(pts[0].w / 2)}" fill="${s.color}"/>`)
      continue
    }
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 2] ?? pts[i - 1]
      const p1 = pts[i - 1]
      const p2 = pts[i]
      const sx = i === 1 ? p1.x : (p0.x + p1.x) / 2
      const sy = i === 1 ? p1.y : (p0.y + p1.y) / 2
      out.push(
        `<path d="M${r(sx)} ${r(sy)}Q${r(p1.x)} ${r(p1.y)} ${r((p1.x + p2.x) / 2)} ${r((p1.y + p2.y) / 2)}" stroke="${s.color}" stroke-width="${r((p1.w + p2.w) / 2)}" stroke-linecap="round" fill="none"/>`
      )
    }
  }
  return out.join("")
}

const escapeXml = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`)

/* ───────────────────────── Componente ───────────────────────── */

export function SignaturePad({
  ref,
  penColor: penColorProp,
  defaultPenColor,
  onPenColorChange,
  penColors = signaturePenColors,
  minWidth = 0.9,
  maxWidth = 3.4,
  onChange,
  allowTyped = false,
  typedFont = DEFAULT_FONT,
  disabled = false,
  labels,
  className,
  ...props
}: SignaturePadProps) {
  const l = { ...signaturePadLabelsIt, ...labels }
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const strokes = React.useRef<SignatureStroke[]>([])
  const redoStack = React.useRef<SignatureStroke[]>([])
  const current = React.useRef<{ stroke: SignatureStroke; last: { x: number; y: number; t: number }; v: number; w: number } | null>(null)
  const size = React.useRef({ w: 0, h: 0 })
  const [count, setCount] = React.useState(0)
  const [canRedo, setCanRedo] = React.useState(false)
  const [drawing, setDrawing] = React.useState(false)
  const [mode, setMode] = React.useState<"draw" | "type">("draw")
  const [typed, setTyped] = React.useState("")
  const [announcement, setAnnouncement] = React.useState("")
  const [internalColor, setInternalColor] = React.useState(defaultPenColor ?? penColors[0]?.value ?? "#17161d")
  const penColor = penColorProp ?? internalColor
  const descId = React.useId()

  const redraw = React.useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size.current.w, size.current.h)
    for (const s of strokes.current) drawStroke(ctx, s)
  }, [])

  // Canvas ad alta densità che segue le dimensioni del contenitore
  React.useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      size.current = { w: rect.width, h: rect.height }
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      redraw()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [redraw])

  const emit = React.useCallback(
    (typedValue = typed, m = mode) => {
      setCount(strokes.current.length)
      setCanRedo(redoStack.current.length > 0)
      const isEmpty = m === "type" ? !typedValue.trim() : strokes.current.length === 0
      onChange?.({ isEmpty, strokes: [...strokes.current], typed: typedValue })
    },
    [onChange, typed, mode]
  )

  const clear = React.useCallback(() => {
    strokes.current = []
    redoStack.current = []
    setTyped("")
    redraw()
    emit("")
    setAnnouncement(l.cleared)
  }, [redraw, emit, l.cleared])

  const undo = React.useCallback(() => {
    const s = strokes.current.pop()
    if (!s) return
    redoStack.current.push(s)
    redraw()
    emit()
    setAnnouncement(l.undone)
  }, [redraw, emit, l.undone])

  const redo = React.useCallback(() => {
    const s = redoStack.current.pop()
    if (!s) return
    strokes.current.push(s)
    redraw()
    emit()
    setAnnouncement(l.redone)
  }, [redraw, emit, l.redone])

  const typedFontSize = () => Math.min(size.current.h * 0.42, (size.current.w * 1.6) / Math.max(6, typed.length))

  React.useImperativeHandle(
    ref,
    (): SignaturePadHandle => ({
      clear,
      undo,
      redo,
      isEmpty: () => (mode === "type" ? !typed.trim() : strokes.current.length === 0),
      getStrokes: () => strokes.current.map((s) => ({ ...s, points: [...s.points] })),
      setStrokes: (next) => {
        strokes.current = next.map((s) => ({ ...s, points: [...s.points] }))
        redoStack.current = []
        redraw()
        emit()
      },
      toDataURL: ({ type = "image/png", quality, background, trim = true } = {}) => {
        const dpr = Math.max(2, window.devicePixelRatio || 1)
        const out = document.createElement("canvas")
        const ctx = out.getContext("2d")!
        if (mode === "type") {
          const fs = typedFontSize()
          ctx.font = `${fs}px ${typedFont}`
          const tw = ctx.measureText(typed).width
          const w = trim ? tw + fs * 0.6 : size.current.w
          const h = trim ? fs * 1.6 : size.current.h
          out.width = Math.ceil(w * dpr)
          out.height = Math.ceil(h * dpr)
          ctx.scale(dpr, dpr)
          if (background) {
            ctx.fillStyle = background
            ctx.fillRect(0, 0, w, h)
          }
          ctx.font = `${fs}px ${typedFont}`
          ctx.fillStyle = penColor
          ctx.textBaseline = "middle"
          ctx.textAlign = "center"
          ctx.fillText(typed, w / 2, h / 2)
          return out.toDataURL(type, quality)
        }
        const b = strokes.current.length && trim ? strokesBounds(strokes.current) : { minX: 0, minY: 0, maxX: size.current.w, maxY: size.current.h }
        const pad = trim ? 8 : 0
        const w = b.maxX - b.minX + pad * 2
        const h = b.maxY - b.minY + pad * 2
        out.width = Math.max(1, Math.ceil(w * dpr))
        out.height = Math.max(1, Math.ceil(h * dpr))
        ctx.scale(dpr, dpr)
        if (background) {
          ctx.fillStyle = background
          ctx.fillRect(0, 0, w, h)
        }
        ctx.translate(pad - b.minX, pad - b.minY)
        for (const s of strokes.current) drawStroke(ctx, s)
        return out.toDataURL(type, quality)
      },
      toSVG: ({ background } = {}) => {
        let body: string
        let w: number
        let h: number
        if (mode === "type") {
          const fs = typedFontSize()
          w = size.current.w
          h = size.current.h
          body = `<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="${escapeXml(typedFont)}" font-size="${Math.round(fs)}" fill="${penColor}">${escapeXml(typed)}</text>`
        } else {
          const b = strokes.current.length ? strokesBounds(strokes.current) : { minX: 0, minY: 0, maxX: 1, maxY: 1 }
          w = b.maxX - b.minX + 16
          h = b.maxY - b.minY + 16
          body = strokesToSvgPaths(strokes.current, b.minX - 8, b.minY - 8)
        }
        const bg = background ? `<rect width="100%" height="100%" fill="${background}"/>` : ""
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}">${bg}${body}</svg>`
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
      },
    }),
    [clear, undo, redo, mode, typed, penColor, typedFont, redraw, emit]
  )

  /* ── Puntatore ── */
  const pointFrom = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }
  }

  const widthFor = (e: React.PointerEvent, velocity: number, prevW: number) => {
    // Penna con pressione reale: la usa direttamente
    if (e.pointerType === "pen" && e.pressure > 0) return minWidth + (maxWidth - minWidth) * Math.min(1, e.pressure * 1.2)
    // Altrimenti simula la pressione: più veloce = più sottile, con smorzamento
    const target = Math.max(minWidth, maxWidth / (velocity * 0.9 + 1))
    return prevW * 0.7 + target * 0.3
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || mode !== "draw" || e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = pointFrom(e)
    const w = e.pointerType === "pen" && e.pressure > 0 ? widthFor(e, 0, maxWidth) : (minWidth + maxWidth) / 2
    const stroke: SignatureStroke = { color: penColor, points: [{ x: p.x, y: p.y, w }] }
    current.current = { stroke, last: p, v: 0, w }
    strokes.current.push(stroke)
    redoStack.current = []
    setDrawing(true)
    const ctx = canvasRef.current?.getContext("2d")
    if (ctx) drawStroke(ctx, stroke)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = current.current
    if (!c) return
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]
    const ctx = canvasRef.current?.getContext("2d")
    const r = canvasRef.current!.getBoundingClientRect()
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const p = { x: ev.clientX - r.left, y: ev.clientY - r.top, t: ev.timeStamp }
      const dist = Math.hypot(p.x - c.last.x, p.y - c.last.y)
      if (dist < 1.2) continue
      const dt = Math.max(1, p.t - c.last.t)
      c.v = 0.6 * (dist / dt) + 0.4 * c.v
      c.w = widthFor({ pointerType: ev.pointerType, pressure: ev.pressure } as React.PointerEvent, c.v, c.w)
      c.stroke.points.push({ x: p.x, y: p.y, w: c.w })
      c.last = p
      if (ctx) {
        ctx.strokeStyle = c.stroke.color
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        drawSegment(ctx, c.stroke.points, c.stroke.points.length - 1)
      }
    }
  }

  const endStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!current.current) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    current.current = null
    setDrawing(false)
    emit()
    setAnnouncement(l.strokes(strokes.current.length))
  }

  const isEmpty = mode === "type" ? !typed.trim() : count === 0
  const iconBtn =
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform,opacity] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.94] focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4"

  return (
    <div
      data-slot="signature-pad"
      data-empty={isEmpty || undefined}
      data-disabled={disabled || undefined}
      className={cn("grid w-full gap-2", disabled && "pointer-events-none opacity-60", className)}
      {...props}
    >
      {/* Barra strumenti */}
      <div className="flex flex-wrap items-center gap-1.5">
        {allowTyped && (
          <div role="radiogroup" aria-label={`${l.draw} / ${l.type}`} className="inline-flex h-8 items-center rounded-[10px] bg-muted/60 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
            {(["draw", "type"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m)
                  emit(typed, m)
                }}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-xs font-semibold outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25 [&_svg]:size-3.5",
                  mode === m
                    ? "bg-background text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/60"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m === "draw" ? <PenLine /> : <Type />}
                {m === "draw" ? l.draw : l.type}
              </button>
            ))}
          </div>
        )}
        {penColors.length > 1 && (
          <div role="radiogroup" aria-label={l.colors} className="flex items-center gap-1 px-1">
            {penColors.map((c) => {
              const on = c.value === penColor
              return (
                <button
                  key={c.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={l.color(c.name)}
                  title={l.color(c.name)}
                  onClick={() => {
                    if (penColorProp === undefined) setInternalColor(c.value)
                    onPenColorChange?.(c.value)
                  }}
                  className={cn(
                    "relative size-6 cursor-pointer rounded-full outline-none transition-transform duration-150 ease-[cubic-bezier(0.3,1.4,0.6,1)] motion-safe:hover:scale-110 motion-safe:active:scale-95",
                    "focus-visible:ring-4 focus-visible:ring-brand/25",
                    "after:absolute after:inset-[5px] after:rounded-full after:bg-[var(--ink)] after:shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.3)] after:transition-[inset] after:duration-150",
                    on ? "shadow-[0_0_0_1.5px_var(--ink)] after:inset-[3.5px] dark:shadow-[0_0_0_1.5px_color-mix(in_oklch,var(--ink)_55%,white)]" : "shadow-[0_0_0_1px_var(--border)] dark:shadow-[0_0_0_1px_var(--input)]"
                  )}
                  style={{ "--ink": c.value } as React.CSSProperties}
                />
              )
            })}
          </div>
        )}
        <div className="ml-auto flex items-center gap-0.5">
          {mode === "draw" && (
            <>
              <button type="button" aria-label={l.undo} title={l.undo} className={iconBtn} disabled={count === 0} onClick={undo}>
                <Undo2 />
              </button>
              <button type="button" aria-label={l.redo} title={l.redo} className={iconBtn} disabled={!canRedo} onClick={redo}>
                <Redo2 />
              </button>
            </>
          )}
          <button type="button" className={cn(iconBtn, "w-auto gap-1.5 px-2.5 text-xs font-semibold")} disabled={isEmpty} onClick={clear}>
            <Eraser />
            {l.clear}
          </button>
        </div>
      </div>

      {/* Foglio */}
      <div
        ref={wrapRef}
        data-slot="signature-pad-surface"
        className={cn(
          "group/pad relative h-48 w-full overflow-hidden rounded-2xl bg-white text-neutral-900 sm:h-52 dark:bg-[oklch(0.95_0.004_285)]",
          "bg-[radial-gradient(circle_at_1px_1px,rgb(20_18_40/0.07)_1px,transparent_0)] [background-size:16px_16px]",
          "shadow-[0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-18px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12),0_12px_32px_-12px_rgb(0_0_0/0.6)]",
          "has-[:focus-visible]:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:has-[:focus-visible]:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_28%,transparent)]",
          "transition-shadow duration-150"
        )}
      >
        {/* Linea di firma */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-11 flex items-end gap-2 sm:inset-x-8">
          <span className="font-display text-lg leading-none font-semibold text-neutral-400">×</span>
          <span className="h-px flex-1 bg-[linear-gradient(to_right,rgb(20_18_40/0.25)_60%,transparent_0)] [background-size:8px_1px]" />
        </div>
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs font-medium tracking-wide text-neutral-400 transition-opacity duration-200",
            (!isEmpty || drawing) && "opacity-0"
          )}
        >
          {l.placeholder}
        </span>

        <canvas
          ref={canvasRef}
          role="img"
          tabIndex={mode === "draw" && !disabled ? 0 : -1}
          aria-label={`${l.pad}. ${l.strokes(count)}`}
          aria-describedby={descId}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onKeyDown={(e) => {
            if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return
            e.preventDefault()
            if (e.shiftKey) redo()
            else undo()
          }}
          className={cn(
            "absolute inset-0 size-full touch-none outline-none",
            mode === "draw" ? "cursor-crosshair" : "pointer-events-none opacity-0"
          )}
        />

        {mode === "type" && (
          <input
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value)
              emit(e.target.value, "type")
            }}
            placeholder={l.typePlaceholder}
            aria-label={l.typePlaceholder}
            disabled={disabled}
            autoComplete="name"
            className="absolute inset-x-6 bottom-12 bg-transparent text-center text-neutral-900 outline-none placeholder:font-sans placeholder:text-sm placeholder:text-neutral-400 sm:inset-x-8"
            style={{ fontFamily: typedFont, fontSize: "clamp(28px, 6vw, 44px)", color: penColor, lineHeight: 1.2 }}
          />
        )}

        <span id={descId} className="sr-only">
          {l.instructions}
        </span>
      </div>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  )
}
