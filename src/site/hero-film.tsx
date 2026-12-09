import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowRight, Check, Pause, Play, RotateCcw, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useI18n } from "./i18n"

/* ─────────────────────────────────────────────────────────────
   Hero "video" in motion design, animato in codice.
   - Tela fissa 960×540 (16:9) scalata alla larghezza: impaginazione identica ovunque.
   - Un orologio (requestAnimationFrame) guida 6 scene; ogni scena calcola il suo
     stato dal tempo t (ms) → animazione deterministica, pausabile e saltabile.
   - Si ferma fuori schermo e rispetta "riduci movimento".
───────────────────────────────────────────────────────────── */

const W = 960
const H = 540

const SCENES = [
  { id: "intro", dur: 4600 },
  { id: "pick", dur: 5200 },
  { id: "code", dur: 5600 },
  { id: "prompt", dur: 6800 },
  { id: "cli", dur: 5200 },
  { id: "outro", dur: 4800 },
] as const

const TXT = {
  en: {
    welcome: "Welcome to",
    tagline: "Ready-made components, for you and your AI.",
    steps: ["Intro", "Pick", "Copy code", "Copy prompt", "CLI", "Free"],
    s1: "Pick a component",
    s2: "Copy the code",
    s3: "Or copy the AI prompt",
    s4: "Or use the CLI",
    copyCode: "Copy code",
    copied: "Copied",
    saved: "Saved to components/ui/button.tsx",
    promptCard: "AI prompt · Button",
    promptLines: ["Create an accessible Button.", "Variants: default · outline · ghost", "Sizes: sm · md · lg · icon"],
    ask: "Rebuild this Button in Vue 3",
    answer: "Here's your Button.vue, same API and accessibility:",
    preview: ["Continue", "Outline", "Ghost"],
    works: "Works with",
    cli: ["Checking the registry", "Installing dependencies", "Created components/ui/button.tsx"],
    done: "Done. Your component is ready.",
    outro1: "Free.",
    outro2: "Open source.",
    outro3: "Forever.",
    outroCta: "Explore components",
    play: "Play", pause: "Pause", replay: "Replay", scene: (n: number, s: string) => `Scene ${n}: ${s}`,
  },
  it: {
    welcome: "Benvenuto in",
    tagline: "Componenti pronti, per te e per la tua AI.",
    steps: ["Intro", "Scegli", "Copia codice", "Copia prompt", "CLI", "Gratis"],
    s1: "Scegli un componente",
    s2: "Copia il codice",
    s3: "Oppure copia il prompt AI",
    s4: "Oppure usa la CLI",
    copyCode: "Copia codice",
    copied: "Copiato",
    saved: "Salvato in components/ui/button.tsx",
    promptCard: "Prompt AI · Button",
    promptLines: ["Crea un Button accessibile.", "Varianti: default · outline · ghost", "Dimensioni: sm · md · lg · icon"],
    ask: "Ricrea questo Button in Vue 3",
    answer: "Ecco il tuo Button.vue, stessa API e accessibilità:",
    preview: ["Continua", "Contorno", "Ghost"],
    works: "Funziona con",
    cli: ["Controllo il registry", "Installo le dipendenze", "Creato components/ui/button.tsx"],
    done: "Fatto. Il tuo componente è pronto.",
    outro1: "Gratis.",
    outro2: "Open source.",
    outro3: "Per sempre.",
    outroCta: "Esplora i componenti",
    play: "Riproduci", pause: "Pausa", replay: "Ricomincia", scene: (n: number, s: string) => `Scena ${n}: ${s}`,
  },
}
type Txt = (typeof TXT)["en"]

/* ─────────────── utilità di animazione ─────────────── */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** Avanzamento 0→1 tra i millisecondi a e b. */
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const mix = (a: number, b: number, x: number) => a + (b - a) * x
/** Testo "digitato": quanti caratteri mostrare. */
const typed = (text: string, t: number, start: number, cps = 45) => text.slice(0, Math.max(0, Math.floor(((t - start) / 1000) * cps)))
/** Entrata: opacità + salita. */
const rise = (t: number, at: number, dur = 500, dist = 14): React.CSSProperties => {
  const k = easeOut(prog(t, at, at + dur))
  return { opacity: k, transform: `translateY(${(1 - k) * dist}px)` }
}

function usePrefersReducedMotion() {
  const [r, setR] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setR(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [])
  return r
}

/* ─────────────── il "video" ─────────────── */
export function HeroFilm() {
  const { lang } = useI18n()
  const x = TXT[lang]
  const reduced = usePrefersReducedMotion()
  const [scene, setScene] = useState(0)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // Fotogramma fisso da URL (?film=scena:ms), utile per screenshot e copertine. Es. ?film=4:3000
  useEffect(() => {
    const m = new URLSearchParams(location.search).get("film")?.match(/^(\d+):(\d+)$/)
    if (!m) return
    setScene(Math.min(SCENES.length - 1, Math.max(0, Number(m[1]) - 1)))
    setT(Number(m[2]))
    setPlaying(false)
  }, [])

  // Riduci movimento: parte in pausa con il logo già composto.
  useEffect(() => {
    if (reduced) {
      setPlaying(false)
      setScene(0)
      setT(3800)
    }
  }, [reduced])

  // Tela 960×540 scalata alla larghezza disponibile.
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // In pausa quando non è visibile (risparmia batteria).
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Orologio.
  useEffect(() => {
    if (!playing || !visible) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(250, now - last)
      last = now
      setT((prev) => {
        const next = prev + dt
        if (next >= SCENES[sceneRef.current].dur) {
          setScene((s) => (s + 1) % SCENES.length)
          return 0
        }
        return next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, visible])
  const sceneRef = useRef(scene)
  sceneRef.current = scene

  const jump = useCallback((i: number) => {
    setScene(i)
    setT(0)
    setPlaying(true)
  }, [])

  const dur = SCENES[scene].dur
  // Dissolvenza in entrata/uscita di ogni scena.
  const fade = Math.min(prog(t, 0, 280), 1 - prog(t, dur - 320, dur))

  return (
    <div className="relative mx-auto w-full max-w-5xl px-4">
      {/* alone */}
      <div className="pointer-events-none absolute inset-x-[12%] -top-6 -z-10 h-[70%] rounded-full bg-brand/30 blur-[110px]" />

      <div className="group relative rounded-[28px] border bg-card/60 p-1.5 shadow-[0_50px_140px_-50px] shadow-brand/60 backdrop-blur-xl dark:bg-white/[0.04] dark:shadow-black">
        <div
          ref={root}
          role="region"
          aria-roledescription={lang === "it" ? "animazione" : "animation"}
          aria-label={x.scene(scene + 1, x.steps[scene])}
          className="dark prompto-night relative aspect-video w-full overflow-hidden rounded-[22px] text-white"
        >
          <div className="prompto-grid pointer-events-none absolute inset-0 opacity-70" />
          <div ref={canvas} className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
            <div className="absolute inset-0" style={{ opacity: fade }}>
              {scene === 0 && <Intro t={t} x={x} />}
              {scene === 1 && <Pick t={t} x={x} />}
              {scene === 2 && <Code t={t} x={x} />}
              {scene === 3 && <Prompt t={t} x={x} />}
              {scene === 4 && <Cli t={t} x={x} />}
              {scene === 5 && <Outro t={t} x={x} />}
            </div>
          </div>

          {/* controlli */}
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/60 to-transparent px-4 pt-10 pb-3 sm:px-5">
            <button
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? x.pause : x.play}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
            >
              {playing ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 translate-x-px fill-current" />}
            </button>
            <div className="flex flex-1 items-center gap-1.5">
              {SCENES.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => jump(i)}
                  aria-label={x.scene(i + 1, x.steps[i])}
                  aria-current={i === scene ? "step" : undefined}
                  className="group/seg flex flex-1 cursor-pointer flex-col gap-1.5 py-1 text-left focus-visible:outline-none"
                >
                  <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/20 group-focus-visible/seg:ring-2 group-focus-visible/seg:ring-brand">
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-white"
                      style={{ width: `${i < scene ? 100 : i === scene ? (t / s.dur) * 100 : 0}%` }}
                    />
                  </span>
                  <span className={cn("hidden truncate text-[11px] transition-colors sm:block", i === scene ? "text-white" : "text-white/45 group-hover/seg:text-white/80")}>
                    {x.steps[i]}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={() => jump(0)}
              aria-label={x.replay}
              className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:flex"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────── elementi comuni ─────────────── */
function Chip({ n, label, t }: { n: number; label: string; t: number }) {
  return (
    <div className="absolute top-10 left-12 flex items-center gap-3" style={rise(t, 150, 500)}>
      <span className="flex size-8 items-center justify-center rounded-full bg-brand font-display text-sm font-semibold">{n}</span>
      <span className="font-display text-[26px] font-medium tracking-[-0.02em]">{label}</span>
    </div>
  )
}

/** Cursore del mouse finto; `down` lo fa "cliccare". */
function Cursor({ x, y, down = false, show = 1 }: { x: number; y: number; down?: boolean; show?: number }) {
  return (
    <div className="absolute z-30" style={{ left: x, top: y, opacity: show, transform: `scale(${down ? 0.86 : 1})`, transition: "transform 120ms" }}>
      {down && <span className="absolute -top-3 -left-3 size-8 animate-ping rounded-full bg-brand/60" />}
      <svg width="26" height="26" viewBox="0 0 24 24" className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]">
        <path d="M4 2l15 8.5-6.6 1.7L9.6 19z" fill="white" stroke="#07070B" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

/** Il simbolo Prompto che si "piega" in scena. */
function FoldingMark({ t, start = 0, size = 120 }: { t: number; start?: number; size?: number }) {
  const a = easeOut(prog(t, start + 100, start + 650))
  const b = easeOut(prog(t, start + 500, start + 1050))
  const c = prog(t, start + 950, start + 1250)
  const blink = t > start + 1250 ? (Math.floor((t - start) / 420) % 2 ? 1 : 0.25) : c
  return (
    <svg viewBox="12 12 80 76" width={size} height={size * 0.95} aria-hidden="true" className="overflow-visible">
      <path d="M14 14H34L64 50H44Z" fill="white" style={{ opacity: a, transform: `translateX(${(1 - a) * -30}px)` }} />
      <path d="M44 50H64L34 86H14Z" fill="white" fillOpacity="0.45" style={{ transformBox: "fill-box", transformOrigin: "top", transform: `scaleY(${b})` }} />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" fill="var(--brand)" style={{ opacity: blink }} />
    </svg>
  )
}

/* ─────────────── scena 1: logo + benvenuto ─────────────── */
function Intro({ t, x }: { t: number; x: Txt }) {
  const word = "Prompto"
  const glow = easeOut(prog(t, 300, 2200))
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <div className="absolute size-[420px] rounded-full bg-brand/40 blur-[120px]" style={{ opacity: glow * 0.8, transform: `scale(${0.6 + glow * 0.4})` }} />
      <p className="relative mb-6 text-sm font-medium tracking-[0.35em] text-white/60 uppercase" style={rise(t, 1500, 600)}>{x.welcome}</p>
      <div className="relative flex items-center gap-6">
        <FoldingMark t={t} size={104} />
        <p className="font-display text-[84px] leading-none font-medium tracking-[-0.035em]">
          {word.split("").map((ch, i) => (
            <span key={i} className="inline-block" style={rise(t, 1100 + i * 55, 450, 24)}>{ch}</span>
          ))}
          <span className="inline-block text-brand" style={rise(t, 1550, 450, 24)}>&nbsp;UI</span>
        </p>
      </div>
      <p className="relative mt-8 text-xl text-white/70" style={rise(t, 2300, 600)}>{x.tagline}</p>
    </div>
  )
}

/* ─────────────── scena 2: scegli un componente ─────────────── */
const TILES = ["Accordion", "Badge", "Button", "Calendar", "Chat Message", "Dialog", "Input OTP", "Kanban", "Prompt Input", "Slider", "Stat Card", "Tabs"]

function Pick({ t, x }: { t: number; x: Txt }) {
  const target = 2 // Button
  const move = easeInOut(prog(t, 1300, 2300))
  // griglia: 4 colonne da ~138px + 12px di spazio, a partire da x=48, y=130
  const cx = mix(760, 48 + (target % 4) * 150.5 + 62, move)
  const cy = mix(480, 130 + Math.floor(target / 4) * 96 + 50, move)
  const clicked = t > 2450
  const down = t > 2400 && t < 2600
  const panel = easeOut(prog(t, 2700, 3300))
  return (
    <div className="absolute inset-0">
      <Chip n={1} label={x.s1} t={t} />
      <div className="absolute top-[130px] left-12 grid grid-cols-4 gap-3" style={{ width: 590 }}>
        {TILES.map((name, i) => {
          const on = i === target && clicked
          return (
            <div
              key={name}
              className={cn(
                "flex h-[84px] flex-col justify-between rounded-2xl border p-3 transition-colors duration-300",
                on ? "border-brand bg-brand text-white" : "border-white/10 bg-white/[0.04]"
              )}
              style={{ ...rise(t, 250 + i * 55, 450), ...(on ? { transform: `scale(${1 + 0.04 * Math.sin(prog(t, 2450, 2800) * Math.PI)})` } : {}) }}
            >
              <span className={cn("size-5 rounded-md", on ? "bg-white/25" : "bg-white/10")} />
              <span className="text-[13px] font-medium">{name}</span>
            </div>
          )
        })}
      </div>
      {/* pannello del componente scelto: componenti veri */}
      <div
        className="absolute top-[130px] right-12 flex w-[250px] flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur"
        style={{ opacity: panel, transform: `translateX(${(1 - panel) * 40}px)` }}
      >
        <p className="font-display text-xl font-medium">Button</p>
        <p className="text-xs text-white/55">6 variants · 4 sizes · a11y</p>
        <div className="flex flex-col gap-2.5">
          <Button tabIndex={-1} className="bg-brand text-white hover:bg-brand/90">{x.preview[0]} <ArrowRight /></Button>
          <Button tabIndex={-1} variant="outline">{x.preview[1]}</Button>
          <Button tabIndex={-1} variant="ghost">{x.preview[2]}</Button>
        </div>
      </div>
      <Cursor x={cx} y={cy} down={down} show={prog(t, 900, 1200)} />
    </div>
  )
}

/* ─────────────── scena 3: copia il codice ─────────────── */
const CODE = `export function Button({ variant = "default", size = "md", ...props }) {
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size }))}
      {...props}
    />
  )
}`

function Code({ t, x }: { t: number; x: Txt }) {
  const shown = typed(CODE, t, 500, 90)
  const move = easeInOut(prog(t, 3100, 3900))
  const cx = mix(470, 772, move)
  const cy = mix(470, 150, move)
  const down = t > 4000 && t < 4200
  const copied = t > 4100
  const toast = easeOut(prog(t, 4250, 4650))
  return (
    <div className="absolute inset-0">
      <Chip n={2} label={x.s2} t={t} />
      <div className="absolute top-[118px] left-12 w-[864px] overflow-hidden rounded-2xl border border-white/10 bg-black/50 backdrop-blur" style={rise(t, 200, 500)}>
        <div className="flex h-11 items-center gap-2 border-b border-white/10 px-4">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="ml-3 font-mono text-xs text-white/55">components/ui/button.tsx</span>
          <span
            className={cn(
              "ml-auto flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors",
              copied ? "bg-success/20 text-success" : "bg-white text-black"
            )}
          >
            {copied ? <><Check className="size-3.5" /> {x.copied}</> : x.copyCode}
          </span>
        </div>
        <pre className="h-[236px] p-5 font-mono text-[14px] leading-6 whitespace-pre-wrap text-white/80">
          <Highlight code={shown} />
          <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-brand" style={{ opacity: Math.floor(t / 400) % 2 ? 1 : 0.2 }} />
        </pre>
      </div>
      <div
        className="absolute bottom-[78px] left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-white px-4 py-2 text-sm font-medium text-black shadow-2xl"
        style={{ opacity: toast, transform: `translate(-50%, ${(1 - toast) * 16}px)` }}
      >
        <span className="flex size-5 items-center justify-center rounded-full bg-success text-white"><Check className="size-3" /></span>
        {x.saved}
      </div>
      <Cursor x={cx} y={cy} down={down} show={prog(t, 2900, 3150)} />
    </div>
  )
}

/** Evidenziazione minima per la scena del codice. */
function Highlight({ code }: { code: string }) {
  const parts = code.split(/(\bexport\b|\bfunction\b|\breturn\b|"[^"]*"?|<\/?button|\{\.\.\.props\}|cn|buttonVariants)/g)
  return (
    <>
      {parts.map((p, i) =>
        /^(export|function|return)$/.test(p) ? <span key={i} className="text-brand">{p}</span>
        : /^"/.test(p) ? <span key={i} className="text-[#9ee6b8]">{p}</span>
        : /^<\/?button$/.test(p) ? <span key={i} className="text-white">{p}</span>
        : /^(cn|buttonVariants)$/.test(p) ? <span key={i} className="text-[#c4b8ff]">{p}</span>
        : <span key={i}>{p}</span>
      )}
    </>
  )
}

/* ─────────────── scena 4: copia il prompt AI ─────────────── */
function Prompt({ t, x }: { t: number; x: Txt }) {
  const fly = easeInOut(prog(t, 1000, 1800))
  const card = rise(t, 200, 500)
  const bubble = easeOut(prog(t, 1750, 2150))
  const typing = t > 2300 && t < 3500
  const answer = easeOut(prog(t, 3500, 3900))
  const works = ["Claude", "ChatGPT", "Cursor", "v0", "Lovable"]
  return (
    <div className="absolute inset-0">
      <Chip n={3} label={x.s3} t={t} />

      {/* il prompt copiato vola nella chat */}
      <div
        className="absolute top-[150px] left-12 w-[330px] rounded-2xl border border-brand/50 bg-brand/15 p-5 backdrop-blur"
        style={{
          opacity: Number(card.opacity) * (1 - easeOut(fly)),
          transform: `translate(${fly * 250}px, ${fly * 40}px) scale(${1 - fly * 0.35}) rotate(${fly * -4}deg)`,
        }}
      >
        <p className="mb-3 flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-brand" /> {x.promptCard}</p>
        {x.promptLines.map((l) => <p key={l} className="font-mono text-[13px] leading-6 text-white/75">{l}</p>)}
      </div>

      {/* chat */}
      <div className="absolute top-[118px] right-12 flex h-[340px] w-[470px] flex-col gap-3 rounded-2xl border border-white/10 bg-black/45 p-5 backdrop-blur" style={rise(t, 350, 500)}>
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-[15px] text-black" style={{ opacity: bubble, transform: `translateY(${(1 - bubble) * 10}px)` }}>
          <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-black/50"><Sparkles className="size-3" /> {x.promptCard}</span>
          {x.ask}
        </div>
        {typing && (
          <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white/10 px-4 py-3">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2 rounded-full bg-white/70" style={{ opacity: 0.35 + 0.65 * Math.abs(Math.sin((t / 260) + d)) }} />
            ))}
          </div>
        )}
        <div className="flex flex-col gap-3" style={{ opacity: answer, transform: `translateY(${(1 - answer) * 10}px)` }}>
          <p className="max-w-[92%] rounded-2xl rounded-bl-md bg-white/10 px-4 py-2.5 text-[15px] text-white/85">{x.answer}</p>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <span className="mr-1 font-mono text-[11px] text-white/45">Button.vue</span>
            {x.preview.map((p, i) => (
              <span key={p} style={rise(t, 3800 + i * 140, 400, 8)}>
                <Button tabIndex={-1} size="sm" variant={i === 0 ? "default" : i === 1 ? "outline" : "ghost"} className={i === 0 ? "bg-brand text-white hover:bg-brand/90" : ""}>
                  {p}
                </Button>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-[78px] left-12 flex items-center gap-3" style={rise(t, 4600, 500)}>
        <span className="text-xs tracking-[0.2em] text-white/45 uppercase">{x.works}</span>
        {works.map((w) => <span key={w} className="rounded-full border border-white/10 px-3 py-1 font-display text-sm text-white/80">{w}</span>)}
      </div>
    </div>
  )
}

/* ─────────────── scena 5: CLI ─────────────── */
function Cli({ t, x }: { t: number; x: Txt }) {
  const cmd = "npx shadcn@latest add prompto-ui/button"
  const typedCmd = typed(cmd, t, 500, 32)
  const doneTyping = typedCmd.length === cmd.length
  const base = 500 + (cmd.length / 32) * 1000 + 250
  return (
    <div className="absolute inset-0">
      <Chip n={4} label={x.s4} t={t} />
      <div className="absolute top-[130px] left-1/2 w-[700px] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/10 bg-black/60 backdrop-blur" style={rise(t, 200, 500)}>
        <div className="flex h-10 items-center gap-2 border-b border-white/10 px-4">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="mx-auto font-mono text-xs text-white/45">zsh — my-app</span>
        </div>
        <div className="flex h-[250px] flex-col gap-2 p-5 font-mono text-[16px]">
          <p>
            <span className="text-brand">❯ </span>
            <span className="text-white">{typedCmd}</span>
            {!doneTyping && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-white/80" />}
          </p>
          {x.cli.map((line, i) => (
            <p key={line} className="flex items-center gap-2 text-white/70" style={rise(t, base + i * 480, 300, 6)}>
              <span className="text-success">✔</span> {line}
            </p>
          ))}
          <p className="mt-2 font-medium text-brand" style={rise(t, base + 3 * 480 + 200, 400, 6)}>{x.done}</p>
        </div>
      </div>
    </div>
  )
}

/* ─────────────── scena 6: chiusura ─────────────── */
function Outro({ t, x }: { t: number; x: Txt }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
      <div className="absolute size-[460px] rounded-full bg-brand/35 blur-[130px]" style={{ opacity: easeOut(prog(t, 0, 1400)) }} />
      <div className="relative" style={rise(t, 0, 500)}>
        <FoldingMark t={t + 1300} size={64} />
      </div>
      <p className="relative mt-8 font-display text-[64px] leading-[1.05] font-medium tracking-[-0.035em]">
        <span className="inline-block" style={rise(t, 400, 500, 20)}>{x.outro1}</span>{" "}
        <span className="inline-block" style={rise(t, 750, 500, 20)}>{x.outro2}</span>
        <br />
        <span className="inline-block text-brand" style={rise(t, 1100, 500, 20)}>{x.outro3}</span>
      </p>
      <div className="relative mt-9 flex items-center gap-3" style={rise(t, 1700, 500)}>
        <span className="flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-medium shadow-[0_10px_40px_-8px] shadow-brand">
          {x.outroCta} <ArrowRight className="size-4" />
        </span>
        <span className="font-mono text-sm text-white/50">MIT · 0 €</span>
      </div>
    </div>
  )
}
