import { useEffect, useRef, useState } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"
import { Waveform, formatAudioTime, renderSyntheticTrack } from "@/components/ui/waveform"
import { Button } from "@/components/ui/button"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

/** Player minimale con Web Audio: posizione da AudioContext.currentTime. */
function usePlayer(buffer: AudioBuffer | null) {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const ref = useRef<{ ctx: AudioContext; src: AudioBufferSourceNode | null; t0: number; offset: number }>(null)
  const timeRef = useRef(0)
  timeRef.current = time

  const stop = () => {
    const r = ref.current
    if (!r?.src) return
    r.src.onended = null
    try {
      r.src.stop()
    } catch {
      /* già fermo */
    }
    r.src = null
  }

  const play = (from = timeRef.current) => {
    if (!buffer) return
    ref.current ??= { ctx: new AudioContext(), src: null, t0: 0, offset: 0 }
    const r = ref.current
    stop()
    r.ctx.resume()
    const src = r.ctx.createBufferSource()
    src.buffer = buffer
    src.connect(r.ctx.destination)
    const off = from >= buffer.duration - 0.05 ? 0 : from
    src.start(0, off)
    src.onended = () => {
      setPlaying(false)
      setTime(buffer.duration)
    }
    r.src = src
    r.t0 = r.ctx.currentTime
    r.offset = off
    setPlaying(true)
  }

  const pause = () => {
    stop()
    setPlaying(false)
  }

  const seek = (t: number) => {
    setTime(t)
    if (playing) play(t)
  }

  useEffect(() => {
    if (!playing || !buffer) return
    let raf = 0
    const tick = () => {
      const r = ref.current
      if (r) setTime(Math.min(buffer.duration, r.offset + r.ctx.currentTime - r.t0))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, buffer])

  useEffect(
    () => () => {
      stop()
      ref.current?.ctx.close().catch(() => {})
    },
    []
  )

  return { time, playing, play: () => play(), pause, seek }
}

export default function WaveformDemo() {
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null)
  useEffect(() => {
    let alive = true
    renderSyntheticTrack({ duration: 32 }).then((b) => alive && setBuffer(b))
    return () => {
      alive = false
    }
  }, [])
  const p = usePlayer(buffer)
  const durata = buffer?.duration ?? 32

  return (
    <div className="grid w-full max-w-2xl gap-5">
      <div className={`${card} grid gap-4 p-5`}>
        <div className="flex items-center gap-3">
          <Button variant="brand" size="icon" onClick={p.playing ? p.pause : p.play} disabled={!buffer} aria-label={p.playing ? "Pausa" : "Riproduci"} className="rounded-full">
            {p.playing ? <Pause className="fill-current" /> : <Play className="translate-x-px fill-current" />}
          </Button>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-display text-[15px] font-semibold tracking-[-0.02em]">Notturno sintetico</span>
            <span className="text-xs text-muted-foreground">Prompto Audio Lab · generato con Web Audio</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            <span className="text-foreground">{formatAudioTime(p.time)}</span> / {formatAudioTime(durata)}
          </span>
        </div>
        <Waveform buffer={buffer} duration={durata} currentTime={p.time} onSeek={p.seek} height={80} barWidth={3} barGap={1.5} />
      </div>

      <div className={`${card} grid gap-3 p-5`}>
        <div className="flex items-center justify-between">
          <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">Compatta (lettura continua dei min/max)</span>
          <Button variant="ghost" size="icon-sm" aria-label="Torna all'inizio" onClick={() => p.seek(0)}>
            <RotateCcw />
          </Button>
        </div>
        <Waveform buffer={buffer} duration={durata} currentTime={p.time} onSeek={p.seek} height={40} barWidth={1} barGap={1} normalize={false} />
        <span className="text-xs text-muted-foreground">Clic, trascinamento o frecce (±5 s), Pag su/giù (±10%), Home/Fine.</span>
      </div>
    </div>
  )
}
