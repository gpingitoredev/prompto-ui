import * as React from "react"
import { Check, Download } from "lucide-react"
import { cn } from "@/lib/utils"

/* ═══════════════════════ Encoder QR (byte mode, da zero) ═══════════════════════
   Implementazione dello standard ISO/IEC 18004: modalità byte (UTF-8),
   correzione d'errore Reed–Solomon L/M/Q/H, versioni 1–40, scelta della maschera
   con le quattro penalità. Nessuna dipendenza. */

export type QrErrorLevel = "L" | "M" | "Q" | "H"

export interface QrMatrix {
  version: number
  size: number
  level: QrErrorLevel
  mask: number
  /** modules[y][x] = true se il modulo è scuro */
  modules: boolean[][]
  /** true per i moduli che fanno parte dei pattern fissi */
  isFunction: boolean[][]
}

const ECL_INDEX: Record<QrErrorLevel, number> = { L: 0, M: 1, Q: 2, H: 3 }
const ECL_FORMAT: Record<QrErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

// prettier-ignore
const ECC_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
]
// prettier-ignore
const NUM_BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
]

function rawDataModules(ver: number) {
  let result = (16 * ver + 128) * ver + 64
  if (ver >= 2) {
    const numAlign = Math.floor(ver / 7) + 2
    result -= (25 * numAlign - 10) * numAlign - 55
    if (ver >= 7) result -= 36
  }
  return result
}

function dataCodewords(ver: number, level: QrErrorLevel) {
  const e = ECL_INDEX[level]
  return Math.floor(rawDataModules(ver) / 8) - ECC_PER_BLOCK[e][ver] * NUM_BLOCKS[e][ver]
}

/* ── Aritmetica su GF(2^8) e Reed–Solomon ── */
function gfMul(x: number, y: number) {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}

function rsDivisor(degree: number) {
  const result = new Array<number>(degree).fill(0)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMul(result[j], root)
      if (j + 1 < result.length) result[j] ^= result[j + 1]
    }
    root = gfMul(root, 0x02)
  }
  return result
}

function rsRemainder(data: number[], divisor: number[]) {
  const result = divisor.map(() => 0)
  for (const b of data) {
    const factor = b ^ (result.shift() as number)
    result.push(0)
    divisor.forEach((coef, i) => (result[i] ^= gfMul(coef, factor)))
  }
  return result
}

const bit = (x: number, i: number) => ((x >>> i) & 1) !== 0

function alignmentPositions(ver: number, size: number) {
  if (ver === 1) return []
  const numAlign = Math.floor(ver / 7) + 2
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (numAlign * 2 - 2)) * 2
  const result = [6]
  for (let pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos)
  return result
}

/** Codifica un testo (UTF-8, modalità byte) in una matrice QR */
export function encodeQr(text: string, level: QrErrorLevel = "M", options: { minVersion?: number; boostLevel?: boolean } = {}): QrMatrix {
  const bytes = Array.from(new TextEncoder().encode(text))
  // Versione minima che contiene i dati
  let version = Math.max(1, options.minVersion ?? 1)
  for (; ; version++) {
    if (version > 40) throw new RangeError("Testo troppo lungo per un codice QR")
    const bitsNeeded = 4 + (version < 10 ? 8 : 16) + bytes.length * 8
    if (bitsNeeded <= dataCodewords(version, level) * 8) break
  }
  // Alza il livello di correzione se c'è spazio senza cambiare versione
  if (options.boostLevel) {
    const order: QrErrorLevel[] = ["L", "M", "Q", "H"]
    for (const l of order.slice(order.indexOf(level) + 1)) {
      const bitsNeeded = 4 + (version < 10 ? 8 : 16) + bytes.length * 8
      if (bitsNeeded <= dataCodewords(version, l) * 8) level = l
    }
  }

  /* ── Flusso di bit ── */
  const bb: number[] = []
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1)
  }
  push(0b0100, 4)
  push(bytes.length, version < 10 ? 8 : 16)
  for (const b of bytes) push(b, 8)
  const capacity = dataCodewords(version, level) * 8
  push(0, Math.min(4, capacity - bb.length))
  push(0, (8 - (bb.length % 8)) % 8)
  for (let pad = 0xec; bb.length < capacity; pad ^= 0xec ^ 0x11) push(pad, 8)
  const data: number[] = []
  for (let i = 0; i < bb.length; i += 8) data.push(parseInt(bb.slice(i, i + 8).join(""), 2))

  /* ── Blocchi, correzione d'errore e interleaving ── */
  const e = ECL_INDEX[level]
  const numBlocks = NUM_BLOCKS[e][version]
  const blockEcc = ECC_PER_BLOCK[e][version]
  const rawCodewords = Math.floor(rawDataModules(version) / 8)
  const numShort = numBlocks - (rawCodewords % numBlocks)
  const shortLen = Math.floor(rawCodewords / numBlocks)
  const divisor = rsDivisor(blockEcc)
  const blocks: number[][] = []
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortLen - blockEcc + (i < numShort ? 0 : 1))
    k += dat.length
    const ecc = rsRemainder(dat, divisor)
    if (i < numShort) dat.push(0)
    blocks.push(dat.concat(ecc))
  }
  const codewords: number[] = []
  for (let i = 0; i < blocks[0].length; i++)
    blocks.forEach((block, j) => {
      if (i !== shortLen - blockEcc || j >= numShort) codewords.push(block[i])
    })

  /* ── Matrice e pattern fissi ── */
  const size = version * 4 + 17
  const modules = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const isFunction = Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
  const setF = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark
    isFunction[y][x] = true
  }

  for (let i = 0; i < size; i++) {
    setF(6, i, i % 2 === 0)
    setF(i, 6, i % 2 === 0)
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy))
        const x = cx + dx
        const y = cy + dy
        if (x >= 0 && x < size && y >= 0 && y < size) setF(x, y, d !== 2 && d !== 4)
      }
  }
  finder(3, 3)
  finder(size - 4, 3)
  finder(3, size - 4)
  const align = alignmentPositions(version, size)
  const last = align.length - 1
  align.forEach((ay, i) =>
    align.forEach((ax, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    })
  )

  const drawFormat = (mask: number) => {
    const d = (ECL_FORMAT[level] << 3) | mask
    let rem = d
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((d << 10) | rem) ^ 0x5412
    for (let i = 0; i <= 5; i++) setF(8, i, bit(bits, i))
    setF(8, 7, bit(bits, 6))
    setF(8, 8, bit(bits, 7))
    setF(7, 8, bit(bits, 8))
    for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(bits, i))
    for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(bits, i))
    for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(bits, i))
    setF(8, size - 8, true)
  }
  drawFormat(0)

  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const b = bit(bits, i)
      const a = size - 11 + (i % 3)
      const c = Math.floor(i / 3)
      setF(a, c, b)
      setF(c, a, b)
    }
  }

  /* ── Posizionamento a zig-zag ── */
  let idx = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++)
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vert : vert
        if (!isFunction[y][x] && idx < codewords.length * 8) {
          modules[y][x] = bit(codewords[idx >>> 3], 7 - (idx & 7))
          idx++
        }
      }
  }

  /* ── Maschere ── */
  const maskFn = [
    (x: number, y: number) => (x + y) % 2 === 0,
    (_x: number, y: number) => y % 2 === 0,
    (x: number) => x % 3 === 0,
    (x: number, y: number) => (x + y) % 3 === 0,
    (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ]
  const applyMask = (m: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!isFunction[y][x] && maskFn[m](x, y)) modules[y][x] = !modules[y][x]
  }

  const penalty = () => {
    let score = 0
    const lines: string[] = []
    for (let y = 0; y < size; y++) lines.push(modules[y].map((v) => (v ? "1" : "0")).join(""))
    for (let x = 0; x < size; x++) lines.push(modules.map((row) => (row[x] ? "1" : "0")).join(""))
    for (const line of lines) {
      // N1: sequenze di 5+ moduli uguali
      for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += 3 + (run.length - 5)
      // N3: pattern simili ai finder
      const padded = `0000${line}0000`
      for (let i = padded.indexOf("1011101"); i !== -1; i = padded.indexOf("1011101", i + 1)) {
        if (padded.slice(i - 4, i) === "0000" || padded.slice(i + 7, i + 11) === "0000") score += 40
      }
    }
    // N2: blocchi 2×2 dello stesso colore
    for (let y = 0; y < size - 1; y++)
      for (let x = 0; x < size - 1; x++) {
        const c = modules[y][x]
        if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) score += 3
      }
    // N4: equilibrio tra chiari e scuri
    let dark = 0
    for (const row of modules) for (const v of row) if (v) dark++
    const total = size * size
    score += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10
    return score
  }

  let bestMask = 0
  let best = Infinity
  for (let m = 0; m < 8; m++) {
    applyMask(m)
    drawFormat(m)
    const p = penalty()
    if (p < best) {
      best = p
      bestMask = m
    }
    applyMask(m)
  }
  applyMask(bestMask)
  drawFormat(bestMask)

  return { version, size, level, mask: bestMask, modules, isFunction }
}

/* ═══════════════════════ Rendering SVG ═══════════════════════ */

export type QrModuleStyle = "rounded" | "dots" | "square"

function isFinderArea(x: number, y: number, size: number) {
  return (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7)
}

/** Path di un modulo con angoli arrotondati solo dove non tocca altri moduli scuri */
function roundedModulePath(x: number, y: number, r: number, dark: (x: number, y: number) => boolean) {
  const t = dark(x, y - 1)
  const b = dark(x, y + 1)
  const le = dark(x - 1, y)
  const ri = dark(x + 1, y)
  const tl = !t && !le ? r : 0
  const tr = !t && !ri ? r : 0
  const br = !b && !ri ? r : 0
  const bl = !b && !le ? r : 0
  const f = (n: number) => +n.toFixed(3)
  return (
    `M${f(x + tl)} ${y}H${f(x + 1 - tr)}` +
    (tr ? `A${r} ${r} 0 0 1 ${x + 1} ${f(y + tr)}` : "") +
    `V${f(y + 1 - br)}` +
    (br ? `A${r} ${r} 0 0 1 ${f(x + 1 - br)} ${y + 1}` : "") +
    `H${f(x + bl)}` +
    (bl ? `A${r} ${r} 0 0 1 ${x} ${f(y + 1 - bl)}` : "") +
    `V${f(y + tl)}` +
    (tl ? `A${r} ${r} 0 0 1 ${f(x + tl)} ${y}` : "") +
    "Z"
  )
}

export interface QrCodeLabels {
  /** Nome accessibile dell'immagine */
  label: (value: string) => string
  downloadSvg: string
  downloadPng: string
  downloaded: (format: string) => string
  /** Testo mostrato quando il contenuto è troppo lungo */
  tooLong: string
}

export const qrCodeLabelsIt: QrCodeLabels = {
  label: (value) => `Codice QR: ${value}`,
  downloadSvg: "SVG",
  downloadPng: "PNG",
  downloaded: (format) => `Codice QR scaricato in ${format}`,
  tooLong: "Contenuto troppo lungo per un codice QR",
}

export interface QrCodeProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Testo o URL da codificare */
  value: string
  /** Livello di correzione d'errore; predefinito M, H con un logo */
  level?: QrErrorLevel
  /** Lato del codice in px */
  size?: number
  /** Zona di rispetto in moduli (lo standard ne richiede 4) */
  quietZone?: number
  moduleStyle?: QrModuleStyle
  /** Colore dei moduli */
  color?: string
  /** Colore dei tre "occhi" (predefinito: color) */
  eyeColor?: string
  background?: string
  /** Logo al centro: URL (incluso nelle esportazioni) o nodo React */
  logo?: string | React.ReactNode
  /** Lato del logo come frazione del codice (max 0,3) */
  logoSize?: number
  /** Mostra i pulsanti di download SVG e PNG */
  download?: boolean
  /** Nome del file scaricato, senza estensione */
  filename?: string
  /** Lato del PNG esportato in px */
  exportSize?: number
  labels?: Partial<QrCodeLabels>
}

export function QrCode({
  value,
  level,
  size = 200,
  quietZone = 2,
  moduleStyle = "rounded",
  color = "#17161d",
  eyeColor,
  background = "#ffffff",
  logo,
  logoSize = 0.22,
  download = false,
  filename = "codice-qr",
  exportSize = 1024,
  labels,
  className,
  style,
  ...props
}: QrCodeProps) {
  const l = { ...qrCodeLabelsIt, ...labels }
  const svgRef = React.useRef<SVGSVGElement>(null)
  const ecl: QrErrorLevel = level ?? (logo ? "H" : "M")
  const [announce, setAnnounce] = React.useState("")
  const [done, setDone] = React.useState<string | null>(null)
  const clipId = React.useId().replace(/:/g, "")

  const qr = React.useMemo(() => {
    try {
      return encodeQr(value, ecl)
    } catch {
      return null
    }
  }, [value, ecl])

  const content = React.useMemo(() => {
    if (!qr) return null
    const n = qr.size
    const ls = Math.min(0.3, Math.max(0.1, logoSize))
    // Area del logo: tolta dai moduli (dimensione dispari per restare centrata)
    let logoModules = 0
    if (logo) {
      logoModules = Math.ceil(n * ls)
      if (logoModules % 2 !== n % 2) logoModules++
    }
    const lStart = (n - logoModules) / 2
    const inLogo = (x: number, y: number) => logoModules > 0 && x >= lStart && x < lStart + logoModules && y >= lStart && y < lStart + logoModules
    const dark = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < n && y < n && qr.modules[y][x] && !isFinderArea(x, y, n) && !inLogo(x, y)

    let d = ""
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        if (!dark(x, y)) continue
        if (moduleStyle === "square") d += `M${x} ${y}h1v1h-1Z`
        else if (moduleStyle === "dots") d += `M${x + 0.5} ${y + 0.08}a0.42 0.42 0 1 1 0 0.84a0.42 0.42 0 1 1 0-0.84Z`
        else d += roundedModulePath(x, y, 0.5, dark)
      }

    const eyes = [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]
    const rOuter = moduleStyle === "square" ? 0 : 2.2
    const rInner = moduleStyle === "square" ? 0 : moduleStyle === "dots" ? 1.5 : 1.1
    return { n, d, eyes, rOuter, rInner, logoModules, lStart }
  }, [qr, moduleStyle, logo, logoSize])

  const total = (content?.n ?? 21) + quietZone * 2

  const serialize = async () => {
    const svg = svgRef.current
    if (!svg) return ""
    const clone = svg.cloneNode(true) as SVGSVGElement
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg")
    clone.setAttribute("width", String(exportSize))
    clone.setAttribute("height", String(exportSize))
    clone.removeAttribute("class")
    clone.removeAttribute("style")
    // Incorpora il logo come data URL, così resta nell'esportazione
    for (const img of Array.from(clone.querySelectorAll("image"))) {
      const href = img.getAttribute("href")
      if (!href || href.startsWith("data:")) continue
      try {
        const blob = await (await fetch(href)).blob()
        const dataUrl = await new Promise<string>((res) => {
          const reader = new FileReader()
          reader.onload = () => res(String(reader.result))
          reader.readAsDataURL(blob)
        })
        img.setAttribute("href", dataUrl)
      } catch {
        img.remove()
      }
    }
    return new XMLSerializer().serializeToString(clone)
  }

  const save = (href: string, ext: string) => {
    const a = document.createElement("a")
    a.href = href
    a.download = `${filename}.${ext}`
    a.click()
    setAnnounce(l.downloaded(ext.toUpperCase()))
    setDone(ext)
    window.setTimeout(() => setDone(null), 1600)
  }

  const downloadSvg = async () => {
    const xml = await serialize()
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }))
    save(url, "svg")
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const downloadPng = async () => {
    const xml = await serialize()
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = exportSize
      canvas.height = exportSize
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(img, 0, 0, exportSize, exportSize)
      save(canvas.toDataURL("image/png"), "png")
    }
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`
  }

  const btn =
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-xs font-semibold text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.96] focus-visible:ring-4 focus-visible:ring-brand/25 [&_svg]:size-3.5"

  return (
    <div data-slot="qr-code" className={cn("inline-grid justify-items-center gap-2", className)} style={style} {...props}>
      <style href="prompto-qr-code" precedence="prompto">
        {`@keyframes prompto-qr-in{from{opacity:0;transform:scale(.96);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}`}
      </style>
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl p-1",
          "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_12px_32px_-12px_rgb(0_0_0/0.6)]"
        )}
        style={{ background }}
      >
        {content ? (
          <svg
            key={`${value}-${ecl}-${moduleStyle}`}
            ref={svgRef}
            role="img"
            aria-label={l.label(value)}
            viewBox={`${-quietZone} ${-quietZone} ${total} ${total}`}
            width={size}
            height={size}
            shapeRendering={moduleStyle === "square" ? "crispEdges" : "geometricPrecision"}
            className="block motion-safe:animate-[prompto-qr-in_320ms_cubic-bezier(0.2,0.8,0.2,1)]"
          >
            <rect x={-quietZone} y={-quietZone} width={total} height={total} fill={background} />
            <path d={content.d} fill={color} />
            {content.eyes.map(([ex, ey]) => (
              <g key={`${ex}-${ey}`} fill={eyeColor ?? color}>
                <path
                  fillRule="evenodd"
                  d={
                    `M${ex + content.rOuter} ${ey}h${7 - content.rOuter * 2}a${content.rOuter} ${content.rOuter} 0 0 1 ${content.rOuter} ${content.rOuter}v${7 - content.rOuter * 2}a${content.rOuter} ${content.rOuter} 0 0 1 -${content.rOuter} ${content.rOuter}h-${7 - content.rOuter * 2}a${content.rOuter} ${content.rOuter} 0 0 1 -${content.rOuter} -${content.rOuter}v-${7 - content.rOuter * 2}a${content.rOuter} ${content.rOuter} 0 0 1 ${content.rOuter} -${content.rOuter}Z` +
                    (() => {
                      const r = Math.max(0, content.rOuter - 0.9)
                      const x = ex + 1
                      const y = ey + 1
                      return `M${x + r} ${y}h${5 - r * 2}a${r} ${r} 0 0 1 ${r} ${r}v${5 - r * 2}a${r} ${r} 0 0 1 -${r} ${r}h-${5 - r * 2}a${r} ${r} 0 0 1 -${r} -${r}v-${5 - r * 2}a${r} ${r} 0 0 1 ${r} -${r}Z`
                    })()
                  }
                />
                <rect x={ex + 2} y={ey + 2} width={3} height={3} rx={content.rInner} />
              </g>
            ))}
            {typeof logo === "string" && content.logoModules > 0 && (
              <>
                <clipPath id={`qr-logo-${clipId}`}>
                  <rect x={content.lStart + 0.6} y={content.lStart + 0.6} width={content.logoModules - 1.2} height={content.logoModules - 1.2} rx={(content.logoModules - 1.2) * 0.22} />
                </clipPath>
                <image
                  href={logo}
                  x={content.lStart + 0.6}
                  y={content.lStart + 0.6}
                  width={content.logoModules - 1.2}
                  height={content.logoModules - 1.2}
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#qr-logo-${clipId})`}
                />
              </>
            )}
          </svg>
        ) : (
          <div role="img" aria-label={l.tooLong} className="flex items-center justify-center p-6 text-center text-xs text-neutral-500" style={{ width: size, height: size }}>
            {l.tooLong}
          </div>
        )}
        {logo && typeof logo !== "string" && content && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 flex -translate-1/2 items-center justify-center overflow-hidden [&>svg]:size-[60%]"
            style={{
              width: (size * (content.logoModules - 1.2)) / total,
              height: (size * (content.logoModules - 1.2)) / total,
            }}
          >
            {logo}
          </div>
        )}
      </div>
      {download && content && (
        <div className="flex items-center gap-1">
          {(
            [
              ["svg", l.downloadSvg, downloadSvg],
              ["png", l.downloadPng, downloadPng],
            ] as const
          ).map(([ext, label, fn]) => (
            <button key={ext} type="button" className={btn} onClick={() => void fn()}>
              {done === ext ? <Check className="text-success" /> : <Download />}
              {label}
            </button>
          ))}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  )
}
