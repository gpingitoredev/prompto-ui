import * as React from "react"
import { Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"
import { Slider } from "@/components/ui/slider"
import { Waveform, type WaveformPeaks } from "@/components/ui/waveform"

/* ───────────────── Tipi e testi ───────────────── */

export interface AudioPlayerLabels {
  region: string
  play: string
  pause: string
  previous: string
  next: string
  mute: string
  unmute: string
  volume: string
  speed: (rate: string) => string
  seek: string
  /** "1:23 di 3:45" */
  position: (current: string, total: string) => string
  loading: string
  error: string
  shortcuts: string
  untitled: string
}

export const audioPlayerLabelsIt: AudioPlayerLabels = {
  region: "Lettore audio",
  play: "Riproduci",
  pause: "Pausa",
  previous: "Traccia precedente",
  next: "Traccia successiva",
  mute: "Disattiva audio",
  unmute: "Riattiva audio",
  volume: "Volume",
  speed: (r) => `Velocità ${r}`,
  seek: "Posizione nella traccia",
  position: (c, t) => `${c} di ${t}`,
  loading: "Caricamento…",
  error: "Impossibile riprodurre questa traccia",
  shortcuts: "Scorciatoie: Spazio riproduce o mette in pausa, frecce ±5 secondi, M disattiva l'audio",
  untitled: "Senza titolo",
}

export const formatTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(Math.floor(s % 60)).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]
const rateText = (r: number) => `${String(r).replace(".", ",")}×`

/* ───────────────── WAV in memoria ───────────────── */

/** Codifica un AudioBuffer in WAV PCM 16 bit (per riprodurlo con <audio>, con velocità e ricerca native). */
export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const ch = buffer.numberOfChannels
  const len = buffer.length * ch * 2
  const view = new DataView(new ArrayBuffer(44 + len))
  const str = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)))
  str(0, "RIFF")
  view.setUint32(4, 36 + len, true)
  str(8, "WAVE")
  str(12, "fmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, ch, true)
  view.setUint32(24, buffer.sampleRate, true)
  view.setUint32(28, buffer.sampleRate * ch * 2, true)
  view.setUint16(32, ch * 2, true)
  view.setUint16(34, 16, true)
  str(36, "data")
  view.setUint32(40, len, true)
  const data = Array.from({ length: ch }, (_, c) => buffer.getChannelData(c))
  let o = 44
  for (let i = 0; i < buffer.length; i++)
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, data[c][i]))
      view.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      o += 2
    }
  return new Blob([view], { type: "audio/wav" })
}

/* ───────────────── Scrubber (Waveform) ───────────────── */

/**
 * Collega l'elemento <audio> alla Waveform: il tempo è aggiornato con requestAnimationFrame
 * solo durante la riproduzione e solo qui, così il resto del lettore non si ridisegna a ogni fotogramma.
 */
function Scrubber({
  audio,
  buffer,
  peaks,
  duration,
  onSeek,
  labels: l,
  disabled,
}: {
  audio: HTMLAudioElement | null
  buffer: AudioBuffer | null
  peaks?: WaveformPeaks
  duration: number
  onSeek: (t: number) => void
  labels: AudioPlayerLabels
  disabled?: boolean
}) {
  const [time, setTime] = React.useState(0)
  React.useEffect(() => {
    if (!audio) return
    let raf = 0
    const tick = () => {
      setTime(audio.currentTime)
      if (!audio.paused && document.visibilityState === "visible") raf = requestAnimationFrame(tick)
    }
    const kick = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }
    const events = ["play", "pause", "seeked", "timeupdate", "loadedmetadata", "emptied"] as const
    events.forEach((e) => audio.addEventListener(e, kick))
    document.addEventListener("visibilitychange", kick)
    kick()
    return () => {
      cancelAnimationFrame(raf)
      events.forEach((e) => audio.removeEventListener(e, kick))
      document.removeEventListener("visibilitychange", kick)
    }
  }, [audio])
  const current = Math.min(time, duration || 0)
  return (
    <div className="flex flex-col gap-1.5">
      <Waveform
        buffer={peaks ? undefined : buffer}
        peaks={peaks}
        duration={duration}
        currentTime={current}
        onSeek={(t) => {
          setTime(t)
          onSeek(t)
        }}
        barWidth={3}
        barGap={2}
        height={52}
        disabled={disabled}
        labels={{ seek: l.seek, valueText: l.position, loading: l.loading }}
      />
      <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-muted-foreground tabular-nums">
        <span>{formatTime(current)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  )
}

/* ───────────────── Lettore ───────────────── */

export interface AudioPlayerProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** URL del file audio */
  src?: string
  /** In alternativa a src: un AudioBuffer (viene codificato in WAV in memoria) */
  buffer?: AudioBuffer | null
  title?: React.ReactNode
  artist?: React.ReactNode
  /** Copertina o icona a sinistra del titolo */
  cover?: React.ReactNode
  /** Picchi min/max già calcolati (computePeaks di waveform); altrimenti dal buffer o decodificando src */
  peaks?: WaveformPeaks
  autoPlay?: boolean
  onPrevious?: () => void
  onNext?: () => void
  onEnded?: () => void
  onPlayingChange?: (playing: boolean) => void
  /** Volume iniziale 0–1 */
  defaultVolume?: number
  labels?: Partial<AudioPlayerLabels>
}

const iconBtn =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground/75 outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.94] focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[18px]"

export function AudioPlayer({
  src,
  buffer,
  title,
  artist,
  cover,
  peaks: peaksProp,
  autoPlay = false,
  onPrevious,
  onNext,
  onEnded,
  onPlayingChange,
  defaultVolume = 0.8,
  labels: labelsProp,
  className,
  onKeyDown,
  ...props
}: AudioPlayerProps) {
  const l = { ...audioPlayerLabelsIt, ...labelsProp }
  const [audio, setAudio] = React.useState<HTMLAudioElement | null>(null)
  const [url, setUrl] = React.useState<string | undefined>(src)
  const [waveBuffer, setWaveBuffer] = React.useState<AudioBuffer | null>(buffer ?? null)
  const [playing, setPlaying] = React.useState(false)
  const [duration, setDuration] = React.useState(buffer?.duration ?? 0)
  const [volume, setVolume] = React.useState(defaultVolume)
  const [muted, setMuted] = React.useState(false)
  const [rate, setRate] = React.useState(1)
  const [status, setStatus] = React.useState<"idle" | "loading" | "error">("idle")
  const cb = React.useRef({ onEnded, onPlayingChange, autoPlay })
  cb.current = { onEnded, onPlayingChange, autoPlay }

  // Sorgente: URL diretto o WAV generato dall'AudioBuffer
  React.useEffect(() => {
    if (buffer) {
      const u = URL.createObjectURL(audioBufferToWav(buffer))
      setUrl(u)
      setDuration(buffer.duration)
      return () => URL.revokeObjectURL(u)
    }
    setUrl(src)
  }, [src, buffer])

  // Forma d'onda: dal buffer o decodificando l'URL (se il server lo consente)
  React.useEffect(() => {
    if (peaksProp) return
    if (buffer) return setWaveBuffer(buffer)
    setWaveBuffer(null)
    if (!src) return
    let cancelled = false
    const ac = new AbortController()
    ;(async () => {
      try {
        const data = await (await fetch(src, { signal: ac.signal })).arrayBuffer()
        const decoded = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data)
        if (!cancelled) setWaveBuffer(decoded)
      } catch {
        /* forma d'onda non disponibile (es. CORS): la Waveform mostra lo stato di caricamento */
      }
    })()
    return () => {
      cancelled = true
      ac.abort()
    }
  }, [src, buffer, peaksProp])

  // Eventi dell'elemento audio
  React.useEffect(() => {
    if (!audio) return
    const sync = () => {
      setPlaying(!audio.paused)
      cb.current.onPlayingChange?.(!audio.paused)
    }
    const meta = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration)
      setStatus("idle")
    }
    const ended = () => {
      sync()
      cb.current.onEnded?.()
    }
    const err = () => audio.getAttribute("src") && setStatus("error")
    const wait = () => setStatus("loading")
    const ok = () => setStatus("idle")
    const map: [string, () => void][] = [
      ["play", sync], ["pause", sync], ["ended", ended], ["loadedmetadata", meta], ["durationchange", meta],
      ["error", err], ["waiting", wait], ["playing", ok], ["canplay", ok],
    ]
    map.forEach(([e, f]) => audio.addEventListener(e, f))
    return () => map.forEach(([e, f]) => audio.removeEventListener(e, f))
  }, [audio])

  // Nuova sorgente: riparte da zero (e suona se autoPlay)
  React.useEffect(() => {
    if (!audio || !url) return
    audio.playbackRate = rate
    if (cb.current.autoPlay) audio.play().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio, url])

  React.useEffect(() => {
    if (!audio) return
    audio.volume = volume
    audio.muted = muted
  }, [audio, volume, muted])

  React.useEffect(() => {
    if (audio) audio.playbackRate = rate
  }, [audio, rate])

  const toggle = () => {
    if (!audio || !url) return
    if (audio.paused) audio.play().catch(() => setStatus("error"))
    else audio.pause()
  }
  const seek = (t: number) => {
    if (!audio) return
    audio.currentTime = t
  }
  const nudge = (d: number) => audio && duration && seek(Math.min(duration, Math.max(0, audio.currentTime + d)))

  const handleKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
    const tag = (e.target as HTMLElement).tagName
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
    const onButton = tag === "BUTTON"
    if ((e.key === " " || e.key === "k") && !(onButton && e.key === " ")) toggle()
    else if (e.key === "ArrowRight") nudge(5)
    else if (e.key === "ArrowLeft") nudge(-5)
    else if (e.key === "m" || e.key === "M") setMuted((m) => !m)
    else return
    e.preventDefault()
  }

  const VolIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2
  const disabled = !url || status === "error"

  return (
    <div
      role="region"
      aria-label={l.region}
      aria-description={l.shortcuts}
      onKeyDown={handleKeys}
      className={cn("flex w-full flex-col gap-4", className)}
      {...props}
    >
      <audio ref={setAudio} src={url} preload="metadata" className="hidden" />

      <div className="flex min-w-0 items-center gap-3">
        {cover && <div className="shrink-0">{cover}</div>}
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">{title ?? l.untitled}</p>
          {artist && <p className="mt-0.5 truncate text-sm text-muted-foreground">{artist}</p>}
        </div>
        <span aria-live="polite" className="shrink-0 text-xs text-muted-foreground">
          {status === "loading" ? l.loading : status === "error" ? <span className="text-destructive">{l.error}</span> : null}
        </span>
      </div>

      <Scrubber audio={audio} buffer={waveBuffer} peaks={peaksProp} duration={duration} onSeek={seek} labels={l} disabled={disabled} />

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Volume */}
        <div className="flex min-w-0 items-center gap-1">
          <button
            type="button"
            className={iconBtn}
            aria-pressed={muted}
            aria-label={muted ? l.unmute : l.mute}
            title={`${muted ? l.unmute : l.mute} (M)`}
            onClick={() => setMuted((m) => !m)}
          >
            <VolIcon aria-hidden="true" />
          </button>
          <Slider
            className="hidden w-20 sm:flex"
            min={0}
            max={100}
            step={1}
            value={[muted ? 0 : Math.round(volume * 100)]}
            onValueChange={([v]) => {
              setVolume(v / 100)
              if (v > 0 && muted) setMuted(false)
            }}
            thumbLabels={[l.volume]}
            getValueText={(v) => `${v}%`}
          />
        </div>

        {/* Trasporto */}
        <div className="flex items-center gap-1.5">
          <button type="button" className={iconBtn} aria-label={l.previous} title={l.previous} disabled={!onPrevious} onClick={onPrevious}>
            <SkipBack aria-hidden="true" className="fill-current" />
          </button>
          <button
            type="button"
            onClick={toggle}
            disabled={disabled}
            aria-label={playing ? l.pause : l.play}
            title={`${playing ? l.pause : l.play} (Spazio)`}
            data-state={playing ? "playing" : "paused"}
            className={cn(
              "relative inline-flex size-14 cursor-pointer items-center justify-center rounded-full outline-none",
              "bg-brand text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)]",
              "shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.15),0_10px_26px_-10px_var(--brand)]",
              "transition-[transform,box-shadow,background-color] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:bg-brand/92 motion-safe:active:scale-[0.94]",
              "focus-visible:ring-4 focus-visible:ring-brand/30 disabled:pointer-events-none disabled:opacity-50",
              playing && "shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_6px_color-mix(in_oklch,var(--brand)_14%,transparent),0_10px_26px_-10px_var(--brand)]"
            )}
          >
            {status === "loading" && playing ? (
              <span aria-hidden="true" className="size-5 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" />
            ) : playing ? (
              <Pause aria-hidden="true" className="size-6 fill-current" />
            ) : (
              <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />
            )}
          </button>
          <button type="button" className={iconBtn} aria-label={l.next} title={l.next} disabled={!onNext} onClick={onNext}>
            <SkipForward aria-hidden="true" className="fill-current" />
          </button>
        </div>

        {/* Velocità */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setRate((r) => RATES[(RATES.indexOf(r) + 1) % RATES.length])}
            aria-label={l.speed(rateText(rate))}
            title={l.speed(rateText(rate))}
            className={cn(
              "inline-flex h-8 min-w-12 cursor-pointer items-center justify-center rounded-full px-2.5 font-mono text-xs font-semibold tabular-nums outline-none",
              "transition-colors duration-150 focus-visible:ring-4 focus-visible:ring-brand/25",
              rate === 1 ? "bg-muted text-foreground/75 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-accent dark:bg-input/30" : "bg-brand/10 text-brand ring-1 ring-inset ring-brand/20"
            )}
          >
            {rateText(rate)}
          </button>
        </div>
      </div>
    </div>
  )
}
