import * as React from "react"
import { Activity, AudioWaveform, Mic2, Radio, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { BarVisualizer, barVisualizerLabelsIt, type BarVisualizerState } from "@/components/ui/bar-visualizer"
import { ConversationBar, type ConversationStatus } from "@/components/ui/conversation-bar"
import { LiveWaveform } from "@/components/ui/live-waveform"
import { renderSyntheticTrack } from "@/components/ui/waveform"
import { PlaylistPlayer, type PlaylistTrack } from "@/components/ui/playlist"
import { Spectrogram } from "@/components/ui/spectrogram"
import { VoiceCall } from "@/components/ui/voice-call"
import { VoiceFill } from "@/components/ui/voice-fill"

/* ───────────────── Card del mosaico ───────────────── */

function Tile({
  icon: Icon,
  title,
  description,
  action,
  className,
  bodyClassName,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  bodyClassName?: string
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-2xl bg-card p-5 text-card-foreground sm:p-6",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
            <Icon className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 id={id} className="font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className={cn("min-w-0", bodyClassName)}>{children}</div>
    </section>
  )
}

/* ───────────────── Dati di prova ───────────────── */

const TRACKS: (Omit<PlaylistTrack, "buffer"> & { bpm: number; seconds: number })[] = [
  { id: "aurora", title: "Aurora sul Lago", artist: "Prompto Synth", bpm: 96, seconds: 30 },
  { id: "pulse", title: "Notturno a impulsi", artist: "Prompto Synth", bpm: 122, seconds: 24 },
  { id: "glass", title: "Campane di vetro", artist: "Prompto Synth", bpm: 108, seconds: 26 },
]

const AGENT_STATES: BarVisualizerState[] = ["connecting", "listening", "thinking", "speaking"]

function useDemoTracks() {
  const [tracks, setTracks] = React.useState<PlaylistTrack[]>(() =>
    TRACKS.map(({ bpm: _bpm, seconds, ...t }) => ({ ...t, duration: seconds }))
  )
  React.useEffect(() => {
    let alive = true
    TRACKS.forEach((t) =>
      renderSyntheticTrack({ bpm: t.bpm, duration: t.seconds })
        .then((buffer) => alive && setTracks((ts) => ts.map((x) => (x.id === t.id ? { ...x, buffer } : x))))
        .catch(() => {})
    )
    return () => {
      alive = false
    }
  }, [])
  return tracks
}

/* ───────────────── Pagina ───────────────── */

export default function VoiceAgent() {
  const tracks = useDemoTracks()
  const [agentState, setAgentState] = React.useState<BarVisualizerState>("speaking")
  const [barStatus, setBarStatus] = React.useState<ConversationStatus>("disconnected")
  const [agentSpeaking, setAgentSpeaking] = React.useState(false)
  const [messages, setMessages] = React.useState<string[]>([])

  // Conversation bar: connessione simulata e turni alternati dell'agente
  React.useEffect(() => {
    if (barStatus === "connecting") {
      const t = window.setTimeout(() => setBarStatus("connected"), 1000)
      return () => window.clearTimeout(t)
    }
    if (barStatus !== "connected") {
      setAgentSpeaking(false)
      return
    }
    let on = true
    setAgentSpeaking(true)
    const id = window.setInterval(() => {
      on = !on
      setAgentSpeaking(on)
    }, 3200)
    return () => window.clearInterval(id)
  }, [barStatus])

  return (
    <div className="min-h-svh bg-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Intestazione */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <Badge variant="default" dot pulse>
              Studio vocale
            </Badge>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
              Agenti che ascoltano, parlano e capiscono.
            </h1>
            <p className="mt-3 text-base text-balance text-muted-foreground">
              Chiamate vocali, trascrizioni live, moduli compilati a voce e analisi del segnale: tutto generato nel browser, senza file né microfono.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
              <Sparkles aria-hidden="true" className="size-3.5 text-brand" />
              Audio sintetico Web Audio
            </span>
          </div>
        </div>

        {/* Mosaico */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 md:grid-flow-dense md:grid-cols-2 lg:grid-cols-12">
          {/* Chiamata vocale */}
          <VoiceCall className="lg:col-span-4 lg:row-span-2" orbSize={200} />

          {/* Player + playlist */}
          <PlaylistPlayer tracks={tracks} defaultActiveId="aurora" title="Sintesi Prompto" className="md:col-span-2 lg:col-span-8" />

          {/* Segnale in tempo reale */}
          <Tile
            icon={Activity}
            title="Segnale in tempo reale"
            description="Forma d'onda live e bande dell'agente per ogni stato."
            className="lg:col-span-8"
            action={
              <div role="group" aria-label="Stato dell'agente" className="flex flex-wrap gap-1 rounded-full bg-muted/60 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
                {AGENT_STATES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={agentState === s}
                    onClick={() => setAgentState(s)}
                    className={cn(
                      "h-7 cursor-pointer rounded-full px-3 text-xs font-semibold outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25",
                      agentState === s
                        ? "bg-card text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/60"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {barVisualizerLabelsIt.states[s].replace("…", "")}
                  </button>
                ))}
              </div>
            }
            bodyClassName="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
          >
            <div className="flex min-w-0 flex-col justify-center gap-2 rounded-xl bg-muted/40 p-4 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
              <p className="text-xs font-semibold text-muted-foreground">Microfono (simulato)</p>
              <LiveWaveform state="recording" mode="scrolling" className="h-20" showLive showTime />
            </div>
            <div className="flex min-w-0 items-center justify-center rounded-xl bg-muted/40 p-4 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
              <BarVisualizer state={agentState} showLabel className="w-full" />
            </div>
          </Tile>

          {/* Compilazione a voce */}
          <Tile icon={Mic2} title="Modulo a voce" className="md:col-span-1 lg:col-span-7">
            <VoiceFill />
          </Tile>

          {/* Barra di conversazione */}
          <Tile
            icon={Radio}
            title="Barra di conversazione"
            description="Avvia la chiamata, silenzia il microfono o scrivi all'agente."
            className="lg:col-span-5"
            bodyClassName="flex flex-1 flex-col justify-end gap-3"
          >
            <div className="flex min-h-28 flex-1 flex-col justify-end gap-1.5 rounded-xl bg-muted/40 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
              {messages.length === 0 ? (
                <p className="m-auto text-center text-sm text-muted-foreground">I messaggi scritti compariranno qui.</p>
              ) : (
                <ul aria-label="Messaggi inviati" className="flex flex-col items-end gap-1.5">
                  {messages.slice(-3).map((m, i) => (
                    <li key={i} className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-3 py-1.5 text-sm text-brand-foreground">
                      {m}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <ConversationBar
              agentName="Sofia · Assistenza"
              status={barStatus}
              onStatusChange={setBarStatus}
              agentSpeaking={agentSpeaking}
              onSendMessage={(m) => setMessages((ms) => [...ms, m])}
            />
          </Tile>

          {/* Spettrogramma */}
          <Tile
            icon={AudioWaveform}
            title="Spettrogramma"
            description="Glissandi, accordi, chirp, rumore e voce sintetica in scala logaritmica."
            className="md:col-span-2 lg:col-span-12"
          >
            <Spectrogram source="demo" height={240} />
          </Tile>
        </div>
      </div>
    </div>
  )
}
