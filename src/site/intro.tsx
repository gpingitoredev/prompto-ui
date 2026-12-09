import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowRight, Check, Heart, Star, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { useI18n } from "./i18n"
import { BrandIcon, STACK_LOGOS } from "./brand-logos"
import { AiToolIcon } from "./ai-tool-icon"

/* ─────────────────────────────────────────────────────────────
   Intro a schermo intero in motion graphics (stile della tavola Illustrator):
   fondo inchiostro, bagliore viola dall'angolo, il simbolo che si piega,
   testo cinetico e componenti veri che entrano in scena. Poi si apre verso
   l'alto e lascia il posto alla hero.
   - Parte a ogni apertura del sito sulla home (non quando ci torni navigando dentro il sito).
   - "Salta" con clic, tasto o rotellina.
   - Con "riduci movimento" parte in versione calma: solo dissolvenze, niente movimenti.
   - ?intro=1 la forza, ?intro=0 la disattiva, ?intro=2600 la ferma su quel millisecondo.
───────────────────────────────────────────────────────────── */

export const INTRO_DONE = "prompto:intro-done"
// Pagina con cui il sito è stato aperto (letta al caricamento, prima di qualsiasi navigazione interna).
const BOOT_ON_HOME = location.hash.replace(/^#\/?/, "") === ""
let played = false
// Linea del tempo (ms): logo 0–2800 · parole 2650–5250 · integrazioni 5100–8900 · open source 8800 → uscita
const INTEGRATE = 5100 // "si integra con il tuo agente" + loghi a raffica
const BURST = 8800 // componenti veri + "open source, gratis"
const EXIT = 9950 // inizio dell'uscita
const END = 11000 // fine dell'uscita

const TXT = {
  en: {
    welcome: "Welcome to",
    words: ["Components.", "Ready.", "For you.", "And your AI."],
    oss1: "Open source code.",
    oss2: "Free. Forever.",
    integrate: "Plugs into your stack and your AI agent.",
    skip: "Skip intro",
    copy: "Copy prompt",
    os: "Open source",
    mit: "MIT license",
    dark: "Dark mode",
    a11y: "Accessible",
  },
  it: {
    welcome: "Benvenuto in",
    words: ["Componenti.", "Pronti.", "Per te.", "E per la tua AI."],
    oss1: "Codice open source.",
    oss2: "Gratis. Per sempre.",
    integrate: "Si integra con il tuo stack e il tuo agente AI.",
    skip: "Salta intro",
    copy: "Copia prompt",
    os: "Open source",
    mit: "Licenza MIT",
    dark: "Tema scuro",
    a11y: "Accessibile",
  },
}

/* ─────────────── curve e utilità ─────────────── */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const outCubic = (x: number) => 1 - Math.pow(1 - x, 3)
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x))
const inOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const outBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2)

/** Quale stato iniziale: null = non mostrare l'intro. */
function initialIntro(): { t: number; paused: boolean } | null {
  if (played) return null
  const q = new URLSearchParams(location.search).get("intro")
  if (q === "0") return null
  if (q && /^\d+$/.test(q) && Number(q) > 1) return { t: Number(q), paused: true }
  if (q === "1") return { t: 0, paused: false }
  if (!BOOT_ON_HOME) return null // aperto su un'altra pagina: niente intro
  return { t: 0, paused: false }
}

const calmMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** true finché l'intro copre la pagina (la hero aspetta per animarsi). */
export function useIntroActive() {
  const [active, setActive] = useState(() => initialIntro() !== null)
  useEffect(() => {
    const on = () => setActive(false)
    addEventListener(INTRO_DONE, on)
    return () => removeEventListener(INTRO_DONE, on)
  }, [])
  return active
}

export function Intro() {
  const { lang } = useI18n()
  const x = TXT[lang]
  const [state] = useState(initialIntro)
  const [calm] = useState(calmMotion)
  // Vista appena parte: tornando alla home dentro il sito non si ripete.
  useEffect(() => {
    if (state && !state.paused) played = true
  }, [state])
  const [t, setT] = useState(state?.t ?? END)
  const [done, setDone] = useState(state === null)
  const paused = state?.paused ?? false
  const doneRef = useRef(false)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    played = true
    document.documentElement.style.overflow = ""
    setDone(true)
    dispatchEvent(new Event(INTRO_DONE))
  }, [])

  // La hero inizia ad animarsi quando il sipario comincia a salire, così si rivelano insieme.
  const revealed = useRef(false)
  useEffect(() => {
    if (!paused && !revealed.current && t >= EXIT) {
      revealed.current = true
      dispatchEvent(new Event(INTRO_DONE))
    }
  }, [t, paused])

  // Blocca lo scorrimento mentre l'intro è a schermo.
  useEffect(() => {
    if (done) return
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = ""
    }
  }, [done])

  // Orologio.
  useEffect(() => {
    if (done || paused) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(250, now - last)
      last = now
      setT((v) => v + dt)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done, paused])

  useEffect(() => {
    if (!paused && t >= END) finish()
  }, [t, paused, finish])

  // Salta: va direttamente all'uscita (che resta fluida).
  const skip = useCallback(() => setT((v) => Math.max(v, EXIT)), [])
  useEffect(() => {
    if (done || paused) return
    const onKey = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey) skip()
    }
    addEventListener("keydown", onKey)
    addEventListener("wheel", skip, { passive: true })
    addEventListener("touchmove", skip, { passive: true })
    return () => {
      removeEventListener("keydown", onKey)
      removeEventListener("wheel", skip)
      removeEventListener("touchmove", skip)
    }
  }, [done, paused, skip])

  if (done) return null

  /* ── uscita: il sipario sale con il bordo inferiore arrotondato ── */
  const exit = inOutCubic(prog(t, EXIT, END))
  const curtain: React.CSSProperties = calm
    ? { opacity: 1 - exit }
    : {
        transform: `translateY(${-exit * 100}%)`,
        borderBottomLeftRadius: `${exit * 48}px`,
        borderBottomRightRadius: `${exit * 48}px`,
      }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${x.welcome} Prompto UI`}
      onClick={skip}
      data-calm={calm || undefined}
      className="prompto-intro dark fixed inset-0 z-[100] overflow-hidden bg-[#07070b] text-white will-change-transform"
      style={curtain}
    >
      {/* Riduci movimento: stesse scene, ma solo dissolvenze (niente spostamenti, zoom o sfocature). */}
      {calm && <style>{`.prompto-intro[data-calm] * { transform: none !important; filter: none !important; }`}</style>}
      <Backdrop t={t} />
      <Logo t={t} x={x} />
      <Words t={t} words={x.words} />
      <Integrate t={t} label={x.integrate} />
      <Burst t={t} x={x} />

      <button
        onClick={(e) => {
          e.stopPropagation()
          skip()
        }}
        className="absolute right-5 bottom-5 z-10 flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/70 backdrop-blur transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none sm:right-8 sm:bottom-8"
        style={{ opacity: prog(t, 600, 1000) * (1 - prog(t, EXIT - 200, EXIT)) }}
      >
        {x.skip} <ArrowRight className="size-3.5" />
      </button>
    </div>
  )
}

/* ─────────────── fondo: bagliore che sboccia dall'angolo + griglia ─────────────── */
function Backdrop({ t }: { t: number }) {
  const bloom = outExpo(prog(t, 0, 1400))
  const pulse = 0.5 + 0.5 * Math.sin(t / 900)
  return (
    <>
      <div
        className="pointer-events-none absolute -top-[48vmax] -right-[42vmax] size-[110vmax] rounded-full"
        style={{
          background: "radial-gradient(circle, rgb(123 97 255 / 0.75), rgb(123 97 255 / 0.18) 40%, transparent 70%)",
          opacity: bloom,
          transform: `scale(${0.4 + bloom * 0.6 + pulse * 0.03})`,
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-[35vmax] -left-[35vmax] size-[80vmax] rounded-full"
        style={{
          background: "radial-gradient(circle, rgb(123 97 255 / 0.35), transparent 65%)",
          opacity: outCubic(prog(t, 400, 1800)),
        }}
      />
      <div className="prompto-grid pointer-events-none absolute inset-0" style={{ opacity: 0.8 * prog(t, 200, 1200) }} />
    </>
  )
}

/* ─────────────── 1. il simbolo si piega + logotipo ─────────────── */
function Logo({ t, x }: { t: number; x: (typeof TXT)["en"] }) {
  const a = outExpo(prog(t, 250, 900)) // braccio superiore
  const b = outExpo(prog(t, 650, 1250)) // faccia in ombra (piega)
  const c = prog(t, 1100, 1250) // cursore
  const blink = t > 1300 ? (Math.floor(t / 380) % 2 ? 1 : 0.3) : c
  const word = outExpo(prog(t, 1250, 1950)) // il logotipo si apre
  const slide = outExpo(prog(t, 1250, 1950)) // il simbolo scivola a sinistra
  const out = inOutCubic(prog(t, 2350, 2800)) // il gruppo esce

  return (
    <div
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
      style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.12})`, filter: `blur(${out * 12}px)` }}
    >
      <p
        className="mb-[3vmin] text-[clamp(11px,1.4vmin,15px)] font-medium tracking-[0.4em] text-white/55 uppercase"
        style={{ opacity: outCubic(prog(t, 1500, 2000)), transform: `translateY(${(1 - outCubic(prog(t, 1500, 2000))) * 10}px)` }}
      >
        {x.welcome}
      </p>
      <div className="flex items-center" style={{ gap: `${slide * 3}vmin` }}>
        <svg viewBox="12 12 80 76" className="h-[clamp(64px,13vmin,150px)] w-auto overflow-visible" aria-hidden="true">
          <path d="M14 14H34L64 50H44Z" fill="white" style={{ opacity: a, transform: `translateX(${(1 - a) * -40}px)` }} />
          <path d="M44 50H64L34 86H14Z" fill="white" fillOpacity="0.45" style={{ opacity: clamp(b * 1.5), transformBox: "fill-box", transformOrigin: "top", transform: `scaleY(${b})` }} />
          <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" fill="#7B61FF" style={{ opacity: blink }} />
        </svg>
        {/* logotipo rivelato da una maschera che si allarga */}
        <div className="overflow-hidden" style={{ maxWidth: `${word * 70}vmin` }}>
          <p className="font-display text-[clamp(48px,11vmin,140px)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap">
            <span className="text-silver">Prompto</span> <span className="text-brand">UI</span>
          </p>
        </div>
      </div>
    </div>
  )
}

/* ─────────────── 2. testo cinetico ─────────────── */
function Words({ t, words }: { t: number; words: string[] }) {
  const start = 2650
  const step = 520
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {words.map((w, i) => {
        const a = start + i * step
        const last = i === words.length - 1
        const inn = outExpo(prog(t, a, a + 380))
        const out = last ? inOutCubic(prog(t, 4900, 5250)) : outCubic(prog(t, a + step - 60, a + step + 260))
        if (t < a || out >= 1) return null
        const isAI = last
        return (
          <p
            key={w}
            className="absolute px-6 text-center font-display text-[clamp(44px,12vmin,168px)] leading-[0.95] font-medium tracking-[-0.045em]"
            style={{
              opacity: inn * (1 - out),
              transform: `translateY(${(1 - inn) * 6 - out * 6}vmin) scale(${0.94 + inn * 0.06 + out * 0.04})`,
              filter: `blur(${(1 - inn) * 14 + out * 14}px)`,
            }}
          >
            {isAI ? (
              <>
                <span className="text-silver">{w.replace(/AI\.$/, "")}</span>
                <span className="text-brand">AI</span>
                <span className="text-silver">.</span>
              </>
            ) : (
              <span className="text-silver">{w}</span>
            )}
          </p>
        )
      })}
    </div>
  )
}

/* ─────────────── 3. componenti veri che esplodono in scena + "open source, gratis" ─────────────── */
function Burst({ t, x }: { t: number; x: (typeof TXT)["en"] }) {
  const start = BURST
  const out = inOutCubic(prog(t, EXIT - 150, EXIT + 450))
  if (t < start) return null

  // posizione finale (in % dello schermo), da dove arriva, rotazione
  const pieces: { node: React.ReactNode; to: [number, number]; from: [number, number]; rot: number; d: number }[] = [
    {
      node: <Button variant="brand" size="lg" tabIndex={-1} className="pointer-events-none"><AiToolIcon /> {x.copy}</Button>,
      to: [22, 26], from: [-20, 10], rot: -6, d: 0,
    },
    {
      node: (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 backdrop-blur">
          <span className="text-sm">{x.dark}</span>
          <Switch checked tabIndex={-1} aria-label={x.dark} className="pointer-events-none" />
        </div>
      ),
      to: [79, 24], from: [120, 0], rot: 5, d: 60,
    },
    {
      node: <Badge className="pointer-events-none px-3 py-1 text-sm" dot>{x.os}</Badge>,
      to: [14, 62], from: [-20, 80], rot: 4, d: 120,
    },
    {
      node: (
        <div className="w-[220px] rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
          <div className="mb-3 flex justify-between text-xs text-white/60"><span>Budget</span><span className="font-mono">640 €</span></div>
          <Slider value={[64]} max={100} tabIndex={-1} className="pointer-events-none" />
        </div>
      ),
      to: [83, 64], from: [120, 100], rot: -4, d: 180,
    },
    {
      node: (
        <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 backdrop-blur">
          {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-4 fill-brand text-brand" />)}
        </div>
      ),
      to: [32, 82], from: [10, 130], rot: -3, d: 240,
    },
    {
      node: (
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm backdrop-blur">
          <span className="flex size-5 items-center justify-center rounded-full bg-success text-white"><Check className="size-3" /></span>
          {x.a11y}
        </div>
      ),
      to: [68, 84], from: [90, 130], rot: 3, d: 300,
    },
    {
      node: (
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black shadow-2xl">
          <Zap className="size-4 text-brand" /> {x.mit}
        </div>
      ),
      to: [50, 15], from: [50, -30], rot: 0, d: 360,
    },
  ]

  const t1 = outExpo(prog(t, start + 250, start + 750))
  const t2 = outExpo(prog(t, start + 550, start + 1050))

  return (
    <div className="pointer-events-none absolute inset-0" style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.06})` }}>
      {/* i componenti, ognuno con molla e leggera deriva */}
      {pieces.map((p, i) => {
        const k = prog(t, start + p.d, start + p.d + 700)
        const e = outBack(k)
        const drift = Math.sin((t + i * 700) / 1100) * 0.6
        const left = p.from[0] + (p.to[0] - p.from[0]) * e
        const top = p.from[1] + (p.to[1] - p.from[1]) * e + drift
        return (
          <div
            key={i}
            className={cn("absolute", i > 3 && "hidden sm:block")}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              opacity: clamp(k * 3),
              translate: "-50% -50%", // separato da transform: resta anche in "riduci movimento"
              transform: `rotate(${p.rot * (1.6 - e * 0.6)}deg) scale(${0.7 + clamp(e) * 0.3})`,
            }}
          >
            {p.node}
          </div>
        )
      })}

      {/* messaggio centrale */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <p
          className="font-display text-[clamp(34px,7.5vmin,96px)] leading-[1] font-medium tracking-[-0.04em]"
          style={{ opacity: t1, transform: `translateY(${(1 - t1) * 4}vmin)`, filter: `blur(${(1 - t1) * 10}px)` }}
        >
          <span className="text-silver">{x.oss1}</span>
        </p>
        <p
          className="mt-[1.5vmin] font-display text-[clamp(34px,7.5vmin,96px)] leading-[1] font-medium tracking-[-0.04em] text-brand"
          style={{ opacity: t2, transform: `translateY(${(1 - t2) * 4}vmin)`, filter: `blur(${(1 - t2) * 10}px)` }}
        >
          {x.oss2}
        </p>
        <p
          className="mt-[3vmin] flex items-center gap-2 text-[clamp(12px,1.6vmin,16px)] text-white/55"
          style={{ opacity: outCubic(prog(t, start + 900, start + 1300)) }}
        >
          <Heart className="size-4 fill-brand text-brand" /> React · Tailwind · MIT
        </p>
      </div>
    </div>
  )
}

/* ─────────────── 3. "si integra con il tuo agente": loghi a raffica, poi tutti insieme ─────────────── */
function Integrate({ t, label }: { t: number; label: string }) {
  const start = INTEGRATE
  const flashAt = start + 350 // inizio raffica
  const step = 220 // ms per logo: abbastanza per riconoscerlo
  const n = STACK_LOGOS.length
  const flashEnd = flashAt + n * step
  const gather = flashEnd + 60 // tutti insieme
  const out = inOutCubic(prog(t, BURST - 150, BURST + 250))
  if (t < start || out >= 1) return null

  const title = outExpo(prog(t, start, start + 500))
  const current = Math.floor((t - flashAt) / step)
  const flashing = t >= flashAt && t < flashEnd

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6" style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.05})`, filter: `blur(${out * 10}px)` }}>
      <p
        className="mb-[7vmin] text-center font-display text-[clamp(22px,4.4vmin,56px)] leading-tight font-medium tracking-[-0.03em]"
        style={{ opacity: title, transform: `translateY(${(1 - title) * 3}vmin)`, filter: `blur(${(1 - title) * 8}px)` }}
      >
        <span className="text-silver">{label}</span>
      </p>

      {/* raffica: un logo alla volta, grande e colorato */}
      <div className="relative flex h-[22vmin] items-center justify-center">
        {flashing &&
          STACK_LOGOS.map((logo, i) => {
            if (i !== current) return null
            const k = prog(t, flashAt + i * step, flashAt + i * step + step)
            const inK = outExpo(clamp(k / 0.35)) // entra nel primo terzo
            const outK = clamp((k - 0.8) / 0.2) // esce nell'ultimo quinto
            return (
              <div
                key={logo.id}
                className="absolute flex flex-col items-center gap-[1.6vmin]"
                style={{ opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 2 - outK * 2}vmin) scale(${0.86 + inK * 0.14})`, filter: `blur(${(1 - inK) * 6 + outK * 6}px)` }}
              >
                <BrandIcon logo={logo} colored className={cn("size-[15vmin]", !logo.color && "text-white")} />
                <span className="font-display text-[clamp(14px,2.4vmin,26px)] font-medium tracking-[-0.02em] text-white/80">{logo.name}</span>
              </div>
            )
          })}

        {/* poi tutti insieme, in fila */}
        {t >= gather && (
          <ul className="flex max-w-[92vw] flex-wrap items-center justify-center gap-x-[3.2vmin] gap-y-[3vmin]">
            {STACK_LOGOS.map((logo, i) => {
              const k = outBack(prog(t, gather + i * 35, gather + i * 35 + 500))
              return (
                <li key={logo.id} className="flex flex-col items-center gap-[1.2vmin]" style={{ opacity: clamp(k * 2), transform: `translateY(${(1 - clamp(k)) * 2.5}vmin) scale(${0.8 + clamp(k) * 0.2})` }}>
                  <span className="flex size-[clamp(48px,9vmin,96px)] items-center justify-center rounded-[28%] border border-white/10 bg-white/[0.06] backdrop-blur">
                    <BrandIcon logo={logo} colored className={cn("size-1/2", !logo.color && "text-white")} />
                  </span>
                  <span className="text-[clamp(10px,1.3vmin,14px)] font-medium text-white/60">{logo.name}</span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
