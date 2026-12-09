import * as React from "react"
import { ListMusic, Music2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { AudioPlayer, audioPlayerLabelsIt, formatTime, type AudioPlayerLabels } from "@/components/ui/audio-player"
import type { WaveformPeaks } from "@/components/ui/waveform"

/* ───────────────── Tipi e testi ───────────────── */

export interface PlaylistTrack {
  id: string
  title: string
  artist?: string
  /** Durata in secondi (mostrata nell'elenco) */
  duration?: number
  src?: string
  buffer?: AudioBuffer | null
  peaks?: WaveformPeaks
}

export interface PlaylistLabels {
  list: string
  heading: string
  count: (n: number) => string
  playing: string
  paused: string
  empty: string
  emptyHint: string
  play: (title: string) => string
}

export const playlistLabelsIt: PlaylistLabels = {
  list: "Elenco tracce",
  heading: "Playlist",
  count: (n) => (n === 1 ? "1 traccia" : `${n} tracce`),
  playing: "In riproduzione",
  paused: "In pausa",
  empty: "Nessuna traccia selezionata",
  emptyHint: "Scegli un brano dall'elenco per ascoltarlo.",
  play: (t) => `Riproduci ${t}`,
}

const CSS = `
@keyframes prompto-eq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}
@media (prefers-reduced-motion: reduce){[data-eq-bar]{animation:none!important;transform:scaleY(.6)!important}}
`

/** Equalizzatore animato al posto del numero della traccia attiva. */
export function PlaylistEqualizer({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-flex h-3.5 items-end gap-[2px] text-brand", className)}>
      <style href="prompto-playlist" precedence="prompto">{CSS}</style>
      {[0.9, 0.65, 1.1].map((d, i) => (
        <span
          key={i}
          data-eq-bar
          className="h-full w-[3px] origin-bottom rounded-full bg-current"
          style={{
            animation: `prompto-eq ${d}s ease-in-out ${i * 0.15}s infinite`,
            animationPlayState: playing ? "running" : "paused",
            transform: playing ? undefined : `scaleY(${[0.45, 0.8, 0.3][i]})`,
          }}
        />
      ))}
    </span>
  )
}

/* ───────────────── Elenco ───────────────── */

export interface PlaylistProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  tracks: PlaylistTrack[]
  activeId?: string | null
  playing?: boolean
  onSelect?: (id: string) => void
  labels?: Partial<PlaylistLabels>
}

export function Playlist({ tracks, activeId, playing = false, onSelect, labels: labelsProp, className, ...props }: PlaylistProps) {
  const l = { ...playlistLabelsIt, ...labelsProp }
  return (
    <div className={cn("flex min-w-0 flex-col", className)} {...props}>
      <ol aria-label={l.list} className="flex flex-col gap-0.5">
        {tracks.map((t, i) => {
          const active = t.id === activeId
          return (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onSelect?.(t.id)}
                aria-current={active ? "true" : undefined}
                aria-label={`${l.play(t.title)}${t.artist ? `, ${t.artist}` : ""}${t.duration ? `, ${formatTime(t.duration)}` : ""}${active ? `, ${playing ? l.playing : l.paused}` : ""}`}
                className={cn(
                  "group grid w-full cursor-pointer grid-cols-[1.75rem_1fr_auto] items-center gap-3 rounded-xl px-2.5 py-2 text-left outline-none",
                  "transition-[background-color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25",
                  active ? "bg-brand/10 shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_20%,transparent)]" : "hover:bg-accent"
                )}
              >
                <span className="flex justify-center font-mono text-xs text-muted-foreground tabular-nums">
                  {active ? <PlaylistEqualizer playing={playing} /> : String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className={cn("block truncate text-sm font-semibold tracking-[-0.01em]", active && "text-brand")}>{t.title}</span>
                  {t.artist && <span className="block truncate text-xs text-muted-foreground">{t.artist}</span>}
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">{t.duration ? formatTime(t.duration) : ""}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ───────────────── Lettore con playlist ───────────────── */

export interface PlaylistPlayerProps extends Omit<React.ComponentProps<"div">, "onSelect" | "title"> {
  tracks: PlaylistTrack[]
  /** Traccia selezionata all'inizio (nessuna se assente) */
  defaultActiveId?: string | null
  /** Passa automaticamente alla traccia successiva (default true) */
  autoAdvance?: boolean
  title?: React.ReactNode
  labels?: Partial<PlaylistLabels>
  playerLabels?: Partial<AudioPlayerLabels>
}

export function PlaylistPlayer({
  tracks,
  defaultActiveId = null,
  autoAdvance = true,
  title,
  labels: labelsProp,
  playerLabels,
  className,
  ...props
}: PlaylistPlayerProps) {
  const l = { ...playlistLabelsIt, ...labelsProp }
  const [activeId, setActiveId] = React.useState<string | null>(defaultActiveId)
  const [playing, setPlaying] = React.useState(false)
  const [started, setStarted] = React.useState(false)
  const index = tracks.findIndex((t) => t.id === activeId)
  const track = index >= 0 ? tracks[index] : null

  const go = (i: number) => {
    const t = tracks[(i + tracks.length) % tracks.length]
    if (!t) return
    setStarted(true)
    setActiveId(t.id)
  }

  return (
    <div
      className={cn(
        "grid w-full overflow-hidden rounded-2xl bg-card text-card-foreground md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col justify-center border-b border-border/70 p-5 md:border-r md:border-b-0 sm:p-6">
        {track ? (
          <AudioPlayer
            key="player"
            src={track.src}
            buffer={track.buffer}
            peaks={track.peaks}
            title={track.title}
            artist={track.artist}
            autoPlay={started}
            cover={
              <span className="flex size-12 items-center justify-center rounded-xl bg-[radial-gradient(circle_at_30%_25%,oklch(0.9_0.07_300),var(--brand)_60%,oklch(0.32_0.13_285))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_6px_16px_-8px_var(--brand)]">
                <Music2 aria-hidden="true" className="size-5" />
              </span>
            }
            onPlayingChange={setPlaying}
            onPrevious={tracks.length > 1 ? () => go(index - 1) : undefined}
            onNext={tracks.length > 1 ? () => go(index + 1) : undefined}
            onEnded={() => autoAdvance && index < tracks.length - 1 && go(index + 1)}
            labels={{ ...audioPlayerLabelsIt, ...playerLabels }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
              <ListMusic aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">{l.empty}</p>
              <p className="mt-1 text-sm text-muted-foreground">{l.emptyHint}</p>
            </div>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3 p-3 sm:p-4">
        <div className="flex items-baseline justify-between px-2.5 pt-1">
          <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">{title ?? l.heading}</p>
          <p className="text-xs text-muted-foreground">{l.count(tracks.length)}</p>
        </div>
        <Playlist
          tracks={tracks}
          activeId={activeId}
          playing={playing}
          labels={labelsProp}
          onSelect={(id) => {
            setStarted(true)
            setActiveId(id)
          }}
        />
      </div>
    </div>
  )
}
